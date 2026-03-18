"""
Full autonomous iteration orchestrator.
From-scratch generation: transcript -> scenario JSON -> images -> TSX -> score.
With persistence, retry, meta-orchestrator, and image generation.
"""

import asyncio
import json
import os
import re
import tempfile
import time
from datetime import datetime
from hashlib import sha256
from pathlib import Path
from typing import Callable, Dict, List, Optional

from image_gen import generate_images, extract_image_assets
from meta import MetaOrchestrator


def _reload_scorer():
    """Reload scorer module to pick up changes made by self-improvement."""
    import importlib
    import scorer as _scorer
    try:
        importlib.reload(_scorer)
    except (SyntaxError, ImportError) as e:
        print(f"[warn] scorer reload failed ({e}), using cached version")
    return _scorer


def _reload_api_context():
    """Reload api_context module to pick up changes made by self-improvement."""
    import importlib
    import api_context as _ctx
    try:
        importlib.reload(_ctx)
    except (SyntaxError, ImportError) as e:
        print(f"[warn] api_context reload failed ({e}), using cached version")
    return _ctx
# motion_compare loaded lazily to avoid crash if ffmpeg not found
# from motion_compare import compare_motion

# ── Paths ───────────────────────────────────────────────────────────────
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Windows: .cmd scripts need full path for asyncio.subprocess_exec
import shutil
CLAUDE_CMD = shutil.which("claude") or "claude"
NPX_CMD = shutil.which("npx") or "npx"
SRC = PROJECT_ROOT / "src"
SCENARIOS = SRC / "scenarios"
VIDEOS = SRC / "videos"
DESIGNS = SRC / "designs"
BIBLE_PATH = SRC / "lib" / "BIBLE.md"
ROOT_TSX = SRC / "Root.tsx"
OUT = PROJECT_ROOT / "out"
STATE_DIR = Path(__file__).parent
TRANSCRIPTS_DIR = Path(__file__).parent / "transcripts"
ITERATION_PROMPTS = PROJECT_ROOT / "ITERATION-PROMPTS.md"
WORKFLOW_CONFIG = Path(__file__).parent / "workflow-config.json"


def _load_workflow_config() -> Dict:
    """Load workflow config — re-read each iteration so self-improvement takes effect."""
    if WORKFLOW_CONFIG.exists():
        try:
            return json.loads(WORKFLOW_CONFIG.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"thresholds": {}, "tsx_generation": {}, "scenario_generation": {}, "scoring": {}, "improvements_log": []}

# CLI model names (short form for claude CLI)
DEFAULT_MODEL = "opus"
MODEL_MAP = {
    "claude-sonnet-4-20250514": "sonnet",
    "claude-opus-4-0-20250115": "opus",
    "sonnet": "sonnet",
    "opus": "opus",
}


def _design_to_pascal(design: str) -> str:
    return "".join(w.capitalize() for w in design.split("-"))


def _find_iterations(design: str) -> List[int]:
    pascal = _design_to_pascal(design)
    iters = []
    for f in VIDEOS.glob(f"{pascal}Iter*.tsx"):
        m = re.search(r'Iter(\d+)', f.stem)
        if m:
            iters.append(int(m.group(1)))
    return sorted(iters)


def _read_if_exists(path: Path) -> str:
    return path.read_text(encoding="utf-8") if path.exists() else ""


# ── Retry wrapper ───────────────────────────────────────────────────────
async def retry_api(fn, max_retries=3, backoff_base=5, logger=None):
    for attempt in range(max_retries):
        try:
            return await fn()
        except Exception as e:
            if attempt == max_retries - 1:
                raise
            wait = backoff_base * (2 ** attempt)
            if logger:
                await logger("warn", f"API error (attempt {attempt+1}/{max_retries}): {e} — retrying in {wait}s")
            await asyncio.sleep(wait)


# ── Transcript Pool ────────────────────────────────────────────────────
class TranscriptPool:
    def __init__(self):
        self.priority: List[str] = []  # user-added, used FIRST
        self.pool: List[str] = []      # from ITERATION-PROMPTS.md
        self.used_hashes: set = set()
        self._load_from_prompts_file()
        self._load_from_directory()

    def _load_from_prompts_file(self):
        if not ITERATION_PROMPTS.exists():
            return
        content = ITERATION_PROMPTS.read_text(encoding="utf-8")
        for m in re.finditer(r'\d+\.\s*["\u00ab]\s*(.+?)\s*["\u00bb]', content):
            self.pool.append(m.group(1))

    def _load_from_directory(self):
        TRANSCRIPTS_DIR.mkdir(exist_ok=True)
        for f in sorted(TRANSCRIPTS_DIR.glob("*.txt")):
            text = f.read_text(encoding="utf-8").strip()
            if text:
                self.pool.append(text)

    def add(self, transcript: str):
        """Add a user-provided transcript. Goes to PRIORITY queue (used first)."""
        self.priority.append(transcript)
        h = sha256(transcript.encode()).hexdigest()[:8]
        (TRANSCRIPTS_DIR / f"user-{h}.txt").write_text(transcript, encoding="utf-8")

    def next(self) -> Optional[str]:
        """Get next unused transcript. Priority queue first, then pool."""
        # 1. Priority (user-added) first
        for t in self.priority:
            h = sha256(t.encode()).hexdigest()[:12]
            if h not in self.used_hashes:
                self.used_hashes.add(h)
                return t
        # 2. Then pool
        for t in self.pool:
            h = sha256(t.encode()).hexdigest()[:12]
            if h not in self.used_hashes:
                self.used_hashes.add(h)
                return t
        return None

    def mark_used(self, transcript: str):
        self.used_hashes.add(sha256(transcript.encode()).hexdigest()[:12])

    @property
    def transcripts(self) -> List[str]:
        """All transcripts for backward compat."""
        return self.priority + self.pool

    def available_count(self) -> int:
        return sum(1 for t in self.transcripts
                   if sha256(t.encode()).hexdigest()[:12] not in self.used_hashes)

    def priority_count(self) -> int:
        return sum(1 for t in self.priority
                   if sha256(t.encode()).hexdigest()[:12] not in self.used_hashes)


# ── Persistence ─────────────────────────────────────────────────────────
class Persistence:
    def __init__(self, design: str):
        self.path = STATE_DIR / f"state-{design}.json"

    def save(self, state: Dict):
        self.path.write_text(json.dumps(state, indent=2, default=str), encoding="utf-8")

    def load(self) -> Optional[Dict]:
        if self.path.exists():
            return json.loads(self.path.read_text(encoding="utf-8"))
        return None

    def clear(self):
        if self.path.exists():
            self.path.unlink()


# ── Main Orchestrator ───────────────────────────────────────────────────
class IterationOrchestrator:
    def __init__(self, design: str, on_update: Callable, model: str = DEFAULT_MODEL):
        self.design = design
        self.pascal = _design_to_pascal(design)
        self.on_update = on_update
        self.model = model
        self.running = False
        self.iteration = 0
        self.start_time = 0
        self.history: List[Dict] = []
        self.cli_model = MODEL_MAP.get(model, "opus")
        self.persistence = Persistence(design)
        self.transcript_pool = TranscriptPool()
        self.meta = MetaOrchestrator(design, on_update, model)
        self.fingerprints: Dict[int, Dict] = {}
        self.max_iterations = 0

        # Dynamic step handler registry — Claude's self-improvement can reference these
        self._step_handlers = {
            "pick_transcript": self._step_pick_transcript,
            "generate_scenario": self._step_generate_scenario,
            "generate_images": self._step_generate_images,
            "generate_tsx": self._step_generate_tsx,
            "tsc_check_and_fix": self._step_tsc_check_and_fix,
            "regex_score": self._step_regex_score,
            "deep_review": self._step_deep_review,
            "diversity_check": self._step_diversity_check,
            "commit": self._step_commit,
            "render_preview": self._step_render_preview,
            "aesthetic_critique": self._step_aesthetic_critique,
            "write_report": self._step_write_report,
        }
        self._active_procs: List[asyncio.subprocess.Process] = []
        self.iteration_times: List[float] = []  # duration of each completed iteration
        self.current_iter_start = 0.0
        self.current_step = ""  # what's happening right now
        self._recent_failures: List[Dict] = []  # last N failures for reports
        self._consecutive_failures = 0
        self._self_improve_count = 0  # total self-improves this session
        self._self_improve_max = 5    # max self-improves before giving up

    async def log(self, level: str, msg: str):
        await self.on_update("log", {"level": level, "message": msg, "ts": datetime.now().isoformat()})

    async def run(self, max_iterations: int = 50, target_score: int = 90):
        self.running = True
        self.start_time = time.time()
        self.max_iterations = max_iterations

        try:
            await self._run_inner(max_iterations, target_score)
        except Exception as e:
            await self.log("error", f"FATAL: {type(e).__name__}: {e}")
            import traceback
            await self.log("error", traceback.format_exc()[-500:])
        finally:
            self.running = False
            self._save_state()
            await self.on_update("status", self._status("done"))

    async def _run_inner(self, max_iterations: int, target_score: int):
        # Resume from saved state
        saved = self.persistence.load()
        if saved and saved.get("design") == self.design:
            self.iteration = saved.get("current_iteration", 0)
            self.history = saved.get("history", [])
            for h in saved.get("used_transcripts", []):
                self.transcript_pool.used_hashes.add(h)
            await self.log("info", f"Resumed from state: iter {self.iteration}, {len(self.history)} completed")
        else:
            existing = _find_iterations(self.design)
            self.iteration = max(existing) if existing else 0
            await self.log("info", f"Starting fresh from iter {self.iteration}")

        # Load design context
        bible = _read_if_exists(BIBLE_PATH)
        template = _read_if_exists(DESIGNS / f"{self.design}.md")
        if not template:
            await self.log("error", f"Design template not found: {self.design}.md")
            self.running = False
            return

        # Ensure reference analysis exists (deep motion analysis of Pinterest video)
        ref_analysis = self._get_reference_analysis()
        if not ref_analysis:
            ref_video = self._find_reference_video()
            if ref_video:
                await self.log("info", f"No reference analysis found — generating deep analysis of {Path(ref_video).name}...")
                self.current_step = "ref_analysis"
                ref_analysis = await self._generate_reference_analysis(ref_video, bible, template)
                if ref_analysis:
                    await self.log("info", "Reference analysis saved — will use for quality comparison")
                else:
                    await self.log("warn", "Reference analysis failed — continuing without visual comparison")
            else:
                await self.log("info", "No Pinterest reference video found for this design")

        # Score existing iterations for fingerprint reference
        await self.log("info", "Loading fingerprints...")
        try:
            for it in _find_iterations(self.design):
                tsx = VIDEOS / f"{self.pascal}Iter{it}.tsx"
                if tsx.exists():
                    self.fingerprints[it] = _reload_scorer().extract_fingerprint(str(tsx))
            await self.log("info", f"Loaded {len(self.fingerprints)} fingerprints")
        except Exception as e:
            await self.log("error", f"Fingerprint loading failed: {e}")

        await self.log("info", f"Pool: {self.transcript_pool.available_count()} transcripts available")
        await self.on_update("status", self._status("running"))

        iteration_count = 0
        while self.running and iteration_count < max_iterations:
            self.iteration += 1
            iteration_count += 1

            # ── Reload config each iteration (self-improvement may have updated it)
            wf_config = _load_workflow_config()
            pipeline = wf_config.get("pipeline", [])
            fail_threshold = wf_config.get("consecutive_failures_before_improve", 2)

            # ── SELF-IMPROVEMENT after N consecutive failures
            if self._consecutive_failures >= fail_threshold and self._self_improve_count < self._self_improve_max:
                await self.log("info", f"🔧 {self._consecutive_failures} failures — launching self-improvement ({self._self_improve_count + 1}/{self._self_improve_max})...")
                self.current_step = "self_improve"
                self._self_improve_count += 1
                improved = await self._self_improve_workflow()
                self._consecutive_failures = 0
                if improved:
                    wf_config = _load_workflow_config()
                    pipeline = wf_config.get("pipeline", [])
                # Backoff: increase threshold after each self-improve
                fail_threshold = min(fail_threshold + 2, 10)
            elif self._consecutive_failures >= fail_threshold:
                await self.log("error", f"Max self-improvements ({self._self_improve_max}) reached — stopping")
                break

            # ── META CHECK
            active_exp = self.meta.get_active_experiment()
            if not active_exp and await self.meta.should_experiment(self.history):
                experiment = await self.meta.analyze_and_propose(self.history)
                if experiment:
                    before = [h["pct"] for h in self.history[-3:]]
                    await self.meta.start_experiment(experiment, before)
                    active_exp = experiment

            current_bible = self.meta.get_sandbox_bible(active_exp)
            current_template = self.meta.get_sandbox_template(active_exp)

            # ── DYNAMIC PIPELINE EXECUTION
            self.current_iter_start = time.time()
            await self.log("info", f"=== Iteration {self.iteration} (#{iteration_count}/{max_iterations}) ===")
            await self.log("info", f"Pipeline: {len(pipeline)} steps — {', '.join(s['id'] for s in pipeline)}")
            await self.on_update("status", self._status("running"))

            # Shared context for this iteration — handlers read/write here
            ctx = {
                "bible": current_bible,
                "template": current_template,
                "transcript": None,
                "scenario": None,
                "scenario_path": None,
                "tsx_code": None,
                "tsx_path": None,
                "result": None,
                "deep_review": None,
                "aesthetic": None,
                "new_fp": None,
                "max_sim": 0,
            }

            should_continue = False  # flag to skip to next iteration
            should_break = False

            for step in pipeline:
                if not self.running:
                    break

                step_id = step.get("id", "unknown")
                handler_name = step.get("handler", step_id)
                params = step.get("params", {})
                on_fail = step.get("on_fail", "rollback")

                self.current_step = step_id
                await self.log("info", f"[{step_id}] {step.get('description', handler_name)}")

                handler = self._step_handlers.get(handler_name)
                if not handler:
                    await self.log("warn", f"[{step_id}] Unknown handler '{handler_name}' — skipping")
                    continue

                try:
                    ok = await handler(ctx, params)
                except Exception as e:
                    await self.log("error", f"[{step_id}] Exception: {e}")
                    ok = False

                if not ok:
                    await self.log("warn", f"[{step_id}] FAILED (on_fail={on_fail})")
                    if on_fail == "rollback":
                        await self._write_failure_report(step_id, ctx.get("_last_error", "unknown"), ctx.get("transcript", ""))
                        await self._rollback()
                        should_continue = True
                        break
                    elif on_fail == "break":
                        should_break = True
                        break
                    # on_fail == "continue" → just proceed to next step

            if should_break:
                break
            if should_continue:
                continue

            # ── Iteration completed all steps successfully
            self._consecutive_failures = 0
            result = ctx.get("result", {})

            # Meta experiment tracking
            if active_exp and active_exp.verdict == "testing":
                await self.meta.record_result(active_exp, result.get("pct", 0))
                if len(active_exp.after_scores) >= 3:
                    accepted = await self.meta.decide(active_exp)
                    if accepted:
                        await self.log("info", "Experiment applied to real files!")

            # Track iteration time + persist
            iter_duration = time.time() - self.current_iter_start
            self.iteration_times.append(iter_duration)
            self.current_step = "idle"
            self._save_state()

            if result.get("pct", 0) >= target_score:
                await self.log("info", f"Target {target_score}% reached!")
                break

            await self.on_update("status", self._status("running"))
            await asyncio.sleep(2)

        await self.log("info", f"Done. {len(self.history)} iterations completed.")

    def stop(self):
        self.running = False
        for proc in self._active_procs:
            try:
                proc.kill()
            except Exception:
                pass
        self._active_procs.clear()

    def _status(self, state: str) -> Dict:
        elapsed = time.time() - self.start_time if self.start_time else 0
        completed = len(self.history)
        remaining = max(0, self.max_iterations - completed)

        # ETA calculation based on rolling average of last 5 iterations
        avg_iter_s = 0
        eta_s = 0
        eta_time = ""
        if self.iteration_times:
            recent = self.iteration_times[-5:]
            avg_iter_s = sum(recent) / len(recent)
            eta_s = round(avg_iter_s * remaining)
            eta_dt = datetime.fromtimestamp(time.time() + eta_s)
            eta_time = eta_dt.strftime("%H:%M")

        # Current iteration progress
        current_iter_elapsed = time.time() - self.current_iter_start if self.current_iter_start else 0

        return {
            "state": state,
            "design": self.design,
            "iteration": self.iteration,
            "iteration_current": completed + 1 if state == "running" else completed,
            "iteration_total": self.max_iterations,
            "elapsed_s": round(elapsed),
            "history_count": completed,
            "transcripts_remaining": self.transcript_pool.available_count(),
            "avg_iter_s": round(avg_iter_s),
            "eta_s": eta_s,
            "eta_time": eta_time,
            "current_step": self.current_step,
            "current_iter_elapsed_s": round(current_iter_elapsed),
        }

    def _save_state(self):
        self.persistence.save({
            "design": self.design,
            "current_iteration": self.iteration,
            "history": self.history,
            "used_transcripts": list(self.transcript_pool.used_hashes),
            "config": {"model": self.model},
            "saved_at": datetime.now().isoformat(),
        })

    # ── Claude CLI wrapper ───────────────────────────────────────────────

    async def _call_claude(self, system: str, user: str, **kwargs) -> Optional[str]:
        """Call Claude via CLI (uses Claude Code subscription).
        Everything goes via stdin to avoid Windows argument length limits.
        """
        # Combine system + user into one stdin message
        full_prompt = f"""SYSTEM INSTRUCTIONS (follow these strictly):
{system}

---

USER REQUEST:
{user}"""

        env = {**os.environ, "CLAUDECODE": ""}
        cmd = [
            CLAUDE_CMD, "-p",
            "--model", self.cli_model,
            "--effort", "medium",
            "--output-format", "json",
            "--no-session-persistence",
            "--tools", "",
        ]

        try:
            proc = await asyncio.create_subprocess_exec(
                *cmd,
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=env,
            )
            self._active_procs.append(proc)
            try:
                stdout, stderr = await proc.communicate(input=full_prompt.encode("utf-8"))
            finally:
                if proc in self._active_procs:
                    self._active_procs.remove(proc)

            if proc.returncode == 0:
                raw = stdout.decode("utf-8").strip()
                # --output-format json wraps result in {"result": "..."}
                try:
                    parsed = json.loads(raw)
                    result = parsed.get("result", raw)
                except json.JSONDecodeError:
                    result = raw
                if result:
                    return result.strip()

            err = stderr.decode("utf-8")[:500] if stderr else ""
            out = stdout.decode("utf-8")[:500] if stdout else ""
            await self.log("warn", f"Claude CLI error (exit {proc.returncode}): stderr={err} stdout={out}")
            return None
        except FileNotFoundError:
            await self.log("error", "Claude CLI not found")
            return None
        except Exception as e:
            await self.log("error", f"Claude CLI error: {e}")
            return None

    async def _call_claude_with_images(self, system: str, image_paths: List[str], user_text: str, **kwargs) -> Optional[str]:
        """Call Claude CLI with image files. Uses Read tool to view images natively."""
        image_instructions = "\n".join(
            f"- Read and analyze this image: {p}" for p in image_paths if Path(p).exists()
        )
        full_prompt = f"""SYSTEM INSTRUCTIONS:
{system}

---

First, read these image files (they are rendered video frames):
{image_instructions}

Then: {user_text}"""

        env = {**os.environ, "CLAUDECODE": ""}
        try:
            proc = await asyncio.create_subprocess_exec(
                CLAUDE_CMD, "-p",
                "--model", self.cli_model,
                "--allowedTools", "Read",
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=env,
            )
            self._active_procs.append(proc)
            try:
                stdout, stderr = await proc.communicate(input=full_prompt.encode("utf-8"))
            finally:
                if proc in self._active_procs:
                    self._active_procs.remove(proc)
            if proc.returncode == 0 and stdout:
                return stdout.decode("utf-8").strip()
            err = stderr.decode("utf-8")[:300] if stderr else ""
            await self.log("warn", f"Vision CLI error: {err}")
            return None
        except Exception as e:
            await self.log("warn", f"Vision CLI failed: {e}")
            return None

    # ── Claude CLI: Scenario Generation ───────────────────────────────

    # ── STEP HANDLERS (thin wrappers — called by dynamic pipeline runner) ──

    async def _step_pick_transcript(self, ctx: Dict, params: Dict) -> bool:
        transcript = self.transcript_pool.next()
        if not transcript:
            ctx["_last_error"] = "No more transcripts"
            return False
        ctx["transcript"] = transcript
        await self.log("info", f"Transcript: {transcript[:80]}...")
        return True

    async def _step_generate_scenario(self, ctx: Dict, params: Dict) -> bool:
        scenario = await self._generate_scenario(ctx["transcript"], ctx["bible"], ctx["template"])
        if not scenario:
            ctx["_last_error"] = "Scenario generation returned None"
            return False
        ctx["scenario"] = scenario
        path = SCENARIOS / f"{self.design}-iter{self.iteration}.json"
        path.write_text(json.dumps(scenario, indent=2, ensure_ascii=False), encoding="utf-8")
        ctx["scenario_path"] = path
        await self.log("info", f"Wrote {path.name}")
        return True

    async def _step_generate_images(self, ctx: Dict, params: Dict) -> bool:
        assets = extract_image_assets(ctx["scenario"])
        if not assets:
            return True  # no images needed is fine
        backend = params.get("backend", "local")
        await self.log("info", f"Generating {len(assets)} images (backend={backend})...")
        img_result = await generate_images(str(ctx["scenario_path"]), backend=backend, proc_tracker=self._active_procs)
        await self.log("info", f"Image result: {json.dumps({k:v for k,v in img_result.items() if k != 'output'})[:300]}")
        if img_result.get("ok") and img_result.get("generated", 0) + img_result.get("cached", 0) > 0:
            await self.log("info", f"Images: {img_result['generated']} generated, {img_result['cached']} cached")
        elif not img_result.get("ok"):
            await self.log("warn", f"Image gen failed: {img_result.get('error', '?')[:200]}")
        return True  # images are optional, never block

    async def _step_generate_tsx(self, ctx: Dict, params: Dict) -> bool:
        tsx_code = await self._generate_tsx(ctx["scenario"], ctx["bible"], ctx["template"])
        if not tsx_code:
            ctx["_last_error"] = "TSX generation returned None"
            return False
        ctx["tsx_code"] = tsx_code
        tsx_path = VIDEOS / f"{self.pascal}Iter{self.iteration}.tsx"
        tsx_path.write_text(tsx_code, encoding="utf-8")
        ctx["tsx_path"] = tsx_path
        await self.log("info", f"Wrote {tsx_path.name} ({len(tsx_code)} chars)")
        await self._register_composition(self.iteration, tsx_code)
        return True

    async def _step_tsc_check_and_fix(self, ctx: Dict, params: Dict) -> bool:
        tsc_ok = await self._tsc_check()
        if tsc_ok:
            return True
        tsc_errors = await self._get_tsc_errors()
        await self.log("warn", f"tsc failed — {tsc_errors[:300]}")
        await self.log("info", "Attempting auto-fix...")
        fixed = await self._fix_tsc(ctx["tsx_code"], ctx["bible"], ctx["template"])
        if fixed:
            ctx["tsx_path"].write_text(fixed, encoding="utf-8")
            ctx["tsx_code"] = fixed
            if await self._tsc_check():
                await self.log("info", "TSC fix succeeded")
                return True
        ctx["_last_error"] = tsc_errors[:500]
        return False

    async def _step_regex_score(self, ctx: Dict, params: Dict) -> bool:
        result = _reload_scorer().score_file(str(ctx["tsx_path"]))
        ctx["result"] = result
        await self.log("info", f"Regex score: {result['total']}/{result['max']} ({result['pct']}%)")
        return True

    async def _step_deep_review(self, ctx: Dict, params: Dict) -> bool:
        deep_review = await self._deep_code_review(ctx["tsx_code"], ctx["bible"], ctx["template"])
        ctx["deep_review"] = deep_review
        if not deep_review:
            return True  # skip if review fails
        result = ctx.get("result", {})
        deep_score = deep_review.get("score", result.get("pct", 50))
        deep_issues = deep_review.get("critical_issues", [])
        result["deep_score"] = deep_score
        result["deep_issues"] = deep_issues
        result["pct"] = round((result.get("pct", 50) + deep_score) / 2)
        await self.log("info", f"Deep review: {deep_score}% — issues: {', '.join(deep_issues[:3])}")
        min_score = params.get("min_score", 30)
        if deep_score < min_score:
            ctx["_last_error"] = f"Score: {deep_score}%\nIssues: {chr(10).join(deep_issues)}"
            return False
        await self.on_update("scores", {"iteration": self.iteration, **result})
        return True

    async def _step_diversity_check(self, ctx: Dict, params: Dict) -> bool:
        new_fp = _reload_scorer().extract_fingerprint(str(ctx["tsx_path"]))
        ctx["new_fp"] = new_fp
        max_sim = 0
        for it, fp in self.fingerprints.items():
            sim = 1.0 - _reload_scorer().compute_diversity(new_fp, fp)
            max_sim = max(max_sim, sim)
        ctx["max_sim"] = max_sim
        await self.log("info", f"Diversity: {1-max_sim:.0%} unique (similarity: {max_sim:.0%})")
        max_allowed = params.get("max_similarity", 0.75)
        if max_sim > max_allowed:
            result = ctx.get("result", {})
            ctx["_last_error"] = f"Similarity: {max_sim:.0%} (max {max_allowed:.0%})"
            return False
        return True

    async def _step_commit(self, ctx: Dict, params: Dict) -> bool:
        # Compute fingerprint if diversity step was skipped
        if ctx.get("new_fp") is None:
            ctx["new_fp"] = _reload_scorer().extract_fingerprint(str(ctx["tsx_path"]))
        self.fingerprints[self.iteration] = ctx["new_fp"]
        await self._git("add", str(ctx["tsx_path"]), str(ctx["scenario_path"]), str(ROOT_TSX))
        result = ctx.get("result", {})
        await self._git("commit", "-m", f"auto-iterate: {self.design} iter{self.iteration} (score {result.get('pct', '?')}%)", "--no-verify")
        self._consecutive_failures = 0
        await self.log("info", f"ACCEPTED iter{self.iteration}")
        return True

    async def _step_render_preview(self, ctx: Dict, params: Dict) -> bool:
        ok = await self._render_preview(self.iteration)
        if not ok:
            ctx["_last_error"] = "Render produced no frames"
        return ok

    async def _step_aesthetic_critique(self, ctx: Dict, params: Dict) -> bool:
        aesthetic = await self._aesthetic_critique(self.iteration, ctx["template"])
        ctx["aesthetic"] = aesthetic
        score = aesthetic.get("score", 5) if aesthetic else 5
        await self.log("info", f"Aesthetic: {score}/10 — {aesthetic.get('summary', '')[:100] if aesthetic else ''}")
        await self.on_update("aesthetic", {"iteration": self.iteration, "score": score, "details": aesthetic})
        min_score = params.get("min_score", 3)
        if score < min_score:
            ctx["_last_error"] = f"Aesthetic {score}/10 < {min_score}"
            return False
        return True

    async def _step_write_report(self, ctx: Dict, params: Dict) -> bool:
        result = ctx.get("result", {})
        aesthetic = ctx.get("aesthetic")
        deep_review = ctx.get("deep_review")
        entry = {
            "iteration": self.iteration,
            "score": result.get("pct", 0),
            "total": result.get("total", 0),
            "scores": result.get("scores", {}),
            "diversity": round(1 - ctx.get("max_sim", 0), 2),
            "aesthetic": aesthetic.get("score", 0) if aesthetic else 0,
            "aesthetic_details": aesthetic.get("summary", "") if aesthetic else "",
            "deep_review": deep_review,
            "aesthetic_full": aesthetic,
            "transcript_hash": sha256(ctx.get("transcript", "").encode()).hexdigest()[:12],
            "transcript_preview": ctx.get("transcript", "")[:80],
            "pct": result.get("pct", 0),
            "ts": datetime.now().isoformat(),
        }
        self.history.append(entry)
        await self.on_update("iteration_done", entry)
        await self._write_report(entry, deep_review, aesthetic)
        return True

    # ── CORE GENERATION METHODS ──────────────────────────────────────────

    async def _generate_scenario(self, transcript: str, bible: str, template: str) -> Optional[Dict]:
        system = f"""You create motion design scenario JSON files for Remotion videos.
Format: 1080x1920 vertical, 24fps.

DESIGN TEMPLATE:
{template[:4000]}

EXAMPLE SCENARIO (follow this exact structure):
{_reload_api_context().EXAMPLE_SCENARIO}

RULES:
1. Return ONLY valid JSON. No markdown fences, no explanation.
2. Follow the design template for palette, typography, visual elements.
3. Each scene needs: id, label, startFrame, endFrame, layout, textReveal, visualElements[], text[]
4. Scenes MUST overlap 2-4 frames (scene N endFrame > scene N+1 startFrame by 2-4).
5. Every scene needs a DIFFERENT layout.
6. For complex visuals (humans, objects, detailed icons), add to top-level imageAssets[] with FLUX Schnell prompts.
   Format: {{"id": "name", "prompt": "detailed image generation prompt", "filename": "{self.design}-iter{self.iteration}-name.png", "width": 384, "height": 384, "removeBackground": true}}
   IMPORTANT: filename MUST be prefixed with "{self.design}-iter{self.iteration}-" to avoid cache collisions.
7. For simple geometric shapes, use SVG descriptions in visualElements.
8. Duration: ~10 seconds (240 frames at 24fps). 3 scenes.
9. Text: extract 2-3 keywords per scene from the transcript. Roles: accent (800 weight), secondary (300), connecting (400).
10. textReveal must reference REAL toolkit components: CharStagger, TextScramble, Typewriter, SplitReveal, KineticLine."""

        user = f"""Create a scenario JSON for this transcript:
"{transcript}"

Design: {self.design}
Name: {self.design}-iter{self.iteration}

Return valid JSON only."""

        try:
            text = await retry_api(lambda: self._call_claude(system, user), logger=self.log)
            if not text:
                return None
            # Strip markdown fences
            if text.startswith("```"):
                text = re.sub(r'^```\w*\n', '', text)
                text = re.sub(r'\n```\s*$', '', text)
            return json.loads(text)
        except Exception as e:
            await self.log("error", f"Scenario gen failed: {e}")
            return None

    # ── Claude CLI: TSX Generation ──────────────────────────────────────

    async def _generate_tsx(self, scenario: Dict, bible: str, template: str) -> Optional[str]:
        # Collect previous fingerprints summary
        prev_fps = ""
        for it, fp in list(self.fingerprints.items())[-5:]:
            prev_fps += f"\nIter {it}: animations={fp['animations']}, entries={fp['entries']}, layouts={fp['layouts']}"

        system = f"""You are an expert Remotion motion design engineer. You create 1080x1920 vertical videos at 24fps.

DESIGN TEMPLATE:
{template[:4000]}

BIBLE PRINCIPLES (follow ALL):
{bible[:6000]}

{_reload_api_context().TOOLKIT_REFERENCE}

RULES:
1. Return ONLY the complete TSX file. No markdown fences, no explanations.
2. Component must be named {self.pascal}Iter{self.iteration} and exported as named export.
3. Use ONLY the components listed in TOOLKIT REFERENCE above — do NOT invent props that don't exist.
4. Import noise2D from "@remotion/noise", Google Fonts from "@remotion/google-fonts/FontName".
5. ALL 5 Z-layers with parallax (Z0=0.15x, Z1=0.3x, Z2=0.55x, Z3=0x anchored, Z4=-0.3x).
6. Camera wander with noise2D on 4 axes (wX, wY, wR, wZ).
7. Camera open spring (blur + scale) resolving in 6-8 frames.
8. ALL 6 mandatory effects: <Grain opacity={{0.03}} />, <Vignette i={{0.15}} />, <EdgeBlur />, <Ghost t="text" f={{frame}} s="seed" />, <Dots f={{frame}} />, <Bokeh f={{frame}} />.
9. Spring/easing on EVERY interpolate() call — use {{ easing: Easing.out(Easing.cubic) }} or sp().
10. Scene overlap 2-4 frames between consecutive scenes.
11. Every exit animated — use interpolate with easing for opacity/translate, never instant 1→0.
12. Safe zones: left/right >= 240px, top >= 320px (camera wrapper uses inset=-120).
13. If scenario references images: <Img src={{staticFile("generated/filename.png")}} />.
14. Each scene component is a separate const: const S1_Name: React.FC<{{f:number; fps:number}}>.
15. Main component wraps everything in <AbsoluteFill> with camera wrapper div.

PREVIOUS ITERATIONS (do NOT repeat these structures):
{prev_fps}

{self._get_extra_rules()}"""

        # Build skeleton with camera wrapper already in place
        comp_name = f"{self.pascal}Iter{self.iteration}"
        scene_count = len(scenario.get("scenes", []))
        skeleton = f'''// SKELETON — Your code MUST follow this exact structure. Fill in the scene content.
import React from "react";
import {{ AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, Easing, Img, staticFile }} from "remotion";
import {{ noise2D }} from "@remotion/noise";
// ADD: Google Font import
// ADD: toolkit imports (sp, CharStagger, TextScramble, etc.)
import {{ Grain, Vignette, EdgeBlur, Ghost, Dots, Bokeh }} from "../lib/effects";

// ADD: Scene components here (S1_Name, S2_Name, S3_Name...)
// Each scene: const S1_Name: React.FC<{{f:number; fps:number}}> = ({{f, fps}}) => {{ ... }}

export const {comp_name}: React.FC = () => {{
  const frame = useCurrentFrame();
  const {{ fps }} = useVideoConfig();

  // Camera wander — 4 axes (MANDATORY — DO NOT REMOVE)
  const wX = noise2D("wX", frame / 250, 0) * 18;
  const wY = noise2D("wY", 0, frame / 280) * 14;
  const wR = noise2D("wR", frame / 300, 0.5) * 0.7;
  const wZ = 1 + noise2D("wZ", frame / 350, 1) * 0.012;

  // Camera open spring (MANDATORY — DO NOT REMOVE)
  const camOpen = interpolate(frame, [0, 7], [0, 1], {{ extrapolateRight: "clamp" }});
  const camBlur = interpolate(camOpen, [0, 1], [6, 0]);
  const camScale = interpolate(camOpen, [0, 1], [1.1, 1], {{ easing: Easing.out(Easing.cubic) }});

  // Z-layer parallax multipliers
  const Z = [0.15, 0.3, 0.55, 0, -0.3];

  return (
    <AbsoluteFill style={{{{ backgroundColor: "/* FILL */" }}}}>
      <div style={{{{
        transform: `translate(${{wX}}px, ${{wY}}px) rotate(${{wR}}deg) scale(${{wZ * camScale}})`,
        filter: `blur(${{camBlur}}px)`,
        position: "absolute", inset: -120, width: 1320, height: 2160,
      }}}}>
        {{/* Z0 — deep background */}}
        <div style={{{{ position: "absolute", inset: 0, transform: `translate(${{wX*Z[0]}}px, ${{wY*Z[0]}}px)` }}}}>
          {{/* ADD: background blobs, textures */}}
        </div>
        {{/* Z1 — mid background */}}
        <div style={{{{ position: "absolute", inset: 0, transform: `translate(${{wX*Z[1]}}px, ${{wY*Z[1]}}px)` }}}}>
          {{/* ADD: grid patterns, decorative elements */}}
        </div>
        {{/* Z2 — main content */}}
        <div style={{{{ position: "absolute", inset: 0, transform: `translate(${{wX*Z[2]}}px, ${{wY*Z[2]}}px)` }}}}>
          {{/* ADD: hero images, illustrations */}}
        </div>
        {{/* Z3 — text layer (anchored, no parallax) */}}
        <div style={{{{ position: "absolute", inset: 0 }}}}>
          {{/* ADD: Scene components with text — safe zone: left/right >= 240px, top >= 320px */}}
          {{/* <S1_Name f={{frame}} fps={{fps}} /> etc. */}}
        </div>
        {{/* Z4 — foreground */}}
        <div style={{{{ position: "absolute", inset: 0, transform: `translate(${{wX*Z[4]}}px, ${{wY*Z[4]}}px)` }}}}>
          {{/* ADD: foreground blobs, decorative */}}
        </div>
      </div>
      {{/* Effects layer (MANDATORY — DO NOT REMOVE) */}}
      <Grain opacity={{{{0.03}}}} />
      <Vignette i={{{{0.15}}}} />
      <EdgeBlur />
      <Ghost t="motion" f={{{{frame}}}} s="{comp_name}" />
      <Dots f={{{{frame}}}} />
      <Bokeh f={{{{frame}}}} />
    </AbsoluteFill>
  );
}};'''

        user = f"""Complete this SKELETON into a full TSX component. The skeleton has the camera wrapper, Z-layers, and effects already in place — DO NOT remove or modify them.

SCENARIO:
{json.dumps(scenario, indent=2, ensure_ascii=False)[:6000]}

SKELETON TO COMPLETE:
{skeleton}

Fill in:
1. Google Font import and toolkit imports
2. Scene components (S1, S2, S3) with animated text and visuals
3. Background color, blob shapes in Z0/Z4, patterns in Z1, hero visuals in Z2
4. Place scene components in the Z3 text layer
5. Return the COMPLETE file — keep ALL camera wrapper code, Z-layers, and effects exactly as shown."""

        try:
            await self.log("info", f"Calling Claude CLI for TSX ({len(system)+len(user)} chars prompt)...")
            text = await retry_api(lambda: self._call_claude(system, user), logger=self.log)
            if not text:
                await self.log("error", "Claude returned empty response for TSX")
                return None
            await self.log("info", f"Claude returned {len(text)} chars")
            # Strip any preamble text before code + markdown fences
            # Find first 'import' statement as the real start of code
            import_idx = text.find("import ")
            if import_idx > 0:
                text = text[import_idx:]
            # Strip markdown fences
            if text.startswith("```"):
                text = re.sub(r'^```\w*\n', '', text)
                text = re.sub(r'\n```\s*$', '', text)
            # Strip trailing markdown fence if code was inside fences
            text = re.sub(r'\n```\s*$', '', text)
            if "import" in text and "export" in text:
                return text
            await self.log("warn", f"TSX missing import/export. First 200 chars: {text[:200]}")
            return None
        except Exception as e:
            await self.log("error", f"TSX gen failed: {e}")
            return None

    # ── Claude CLI: Fix TSC errors ──────────────────────────────────────

    async def _fix_tsc(self, code: str, bible: str, template: str) -> Optional[str]:
        errors = await self._get_tsc_errors()
        await self.log("info", f"TSC errors to fix: {errors[:200]}")
        system = """You fix TypeScript errors in Remotion video components.
IMPORTANT: Return ONLY the complete fixed TSX file. No markdown fences, no explanations, no commentary.
The output must start with 'import' and contain 'export'."""
        user = f"Fix these errors:\n{errors[:3000]}\n\nCODE:\n{code}"

        try:
            text = await retry_api(lambda: self._call_claude(system, user), max_retries=2, logger=self.log)
            if not text:
                return None
            import_idx = text.find("import ")
            if import_idx > 0:
                text = text[import_idx:]
            if text.startswith("```"):
                text = re.sub(r'^```\w*\n', '', text)
            text = re.sub(r'\n```\s*$', '', text)
            return text if "import" in text else None
        except Exception:
            return None

    # ── Deep Code Review (Claude) ─────────────────────────────────────

    async def _deep_code_review(self, code: str, bible: str, template: str) -> Optional[Dict]:
        """Claude reviews the TSX code for BIBLE compliance — catches what regex misses."""
        system = f"""You are a strict Remotion code auditor. Review this TSX video component against the BIBLE rules.

KEY RULES TO CHECK (not exhaustive):
- noise2D actually used for camera position (not just imported or in a comment)
- spring()/sp() used for EVERY animation (search for bare interpolate without easing option)
- 5 distinct Z-layers with different parallax multipliers
- Scene components have exit animations (not just entry)
- Safe zone margins respected (left>=240, top>=320 with inset offset)
- Effects actually rendered in JSX (not just imported)
- Blobs positioned at edges with blur, not centered
- Text hierarchy uses weight 800/400/300, not just size changes
- No text-only scene without visual hero

BIBLE EXCERPT:
{bible[:3000]}

Return ONLY valid JSON:
{{
  "score": <0-100 percentage>,
  "critical_issues": ["issue1", "issue2"],
  "false_positives": ["things that LOOK wrong in regex but are actually fine"],
  "real_score_overrides": {{"criterion": adjusted_score}},
  "summary": "<1 sentence assessment>"
}}"""

        user = f"Review this code:\n\n{code[:12000]}"
        try:
            text = await retry_api(lambda: self._call_claude(system, user), max_retries=2, logger=self.log)
            if not text:
                return None
            if text.startswith("```"):
                text = re.sub(r'^```\w*\n', '', text)
                text = re.sub(r'\n```\s*$', '', text)
            return json.loads(text)
        except Exception as e:
            await self.log("warn", f"Deep review failed: {e}")
            return None

    # ── Aesthetic Critique (Claude Vision) ─────────────────────────────

    async def _aesthetic_critique(self, iteration: int, template: str) -> Optional[Dict]:
        """Compare rendered filmstrip against Pinterest reference video for visual fidelity."""
        out_dir = OUT / f"{self.design}-iter{iteration}"
        image_paths = []

        # 1. Reference filmstrip from Pinterest (FIRST image — the target)
        ref_filmstrip = self._get_reference_filmstrip()
        if ref_filmstrip:
            image_paths.append(ref_filmstrip)

        # 2. Our rendered filmstrip (SECOND image — what we produced)
        filmstrip = out_dir / "filmstrip.png"
        if filmstrip.exists() and filmstrip.stat().st_size > 1000:
            image_paths.append(str(filmstrip))

        # 3. Load reference motion analysis JSON (describes how each element is animated)
        ref_motion = self._get_reference_analysis()

        # 3. Key frames in full resolution
        for frame_idx in [1, 60, 180]:
            path = out_dir / f"frame_{frame_idx}.png"
            if path.exists() and path.stat().st_size > 1000:
                image_paths.append(str(path))

        if len(image_paths) < 2:
            await self.log("warn", "No preview frames to critique")
            return None

        has_ref = ref_filmstrip is not None
        # Build reference motion description from analysis JSON
        ref_motion_text = ""
        if ref_motion:
            scenes_desc = []
            for s in ref_motion.get("quoi", {}).get("scenes", [])[:6]:
                motion = s.get("motion", "")
                if motion:
                    scenes_desc.append(f"- Scene '{s.get('label', '?')}': {motion}")
            if scenes_desc:
                ref_motion_text = "\n\nREFERENCE MOTION STYLE (how the original animates elements):\n" + "\n".join(scenes_desc)
                ref_motion_text += f"\n\nOverall: {ref_motion.get('overview', '')[:300]}"

        system = f"""You are a senior motion design art director comparing a rendered video against its Pinterest reference.
Design template: {self.design}
Style: {template[:800]}
{ref_motion_text}

You receive:
{"1. REFERENCE FILMSTRIP — the Pinterest inspiration video. This is the GOLD STANDARD." if has_ref else ""}
{"2" if has_ref else "1"}. RENDERED FILMSTRIP — our generated video (12 frames temporal order).
{"3" if has_ref else "2"}. Key frames at full resolution.

CRITICAL — Judge how CLOSE our render is to the reference on ALL dimensions:
- COLOR PALETTE: Same colors, contrast, mood?
- COMPOSITION: Similar layout patterns, text placement, visual hierarchy?
- TYPOGRAPHY: Same weight, scale, spacing feel?
- MOTION STYLE: Does the render use the SAME animation techniques as the reference? (e.g. if ref uses word-by-word spring pop-in, does render do the same? If ref has slow blob drift, is that present?)
- VISUAL POLISH: Same level of grain, effects, organic textures?
- OVERALL VIBE: Would someone say these are from the same creator?

Score 1-10 (be HARSH — 5=recognizable style but poor execution, 7=professional match, 9+=indistinguishable):

Return ONLY valid JSON:
{{
  "score": <1-10 overall closeness to reference>,
  "color_match": <1-10>,
  "composition": <1-10>,
  "typography": <1-10>,
  "motion_match": <1-10 how well animations match reference techniques>,
  "polish": <1-10>,
  "cohesion": <1-10>,
  "summary": "<what matches and what diverges — 1-2 sentences>",
  "worst_gap": "<single biggest difference vs reference>",
  "motion_gaps": "<specific animation techniques from reference that are missing or wrong>",
  "fix_priority": "<what to change FIRST to get closer>"
}}"""

        user_text = f"""Compare our rendered video against the {"Pinterest reference" if has_ref else "design template"}.
{"Image 1 = REFERENCE (Pinterest). Image 2 = OUR RENDER." if has_ref else "Image 1 = OUR RENDER."}
{"Use the REFERENCE MOTION STYLE description above to judge if our animations match the original techniques." if ref_motion_text else ""}
Score how close our render is to the reference. Be harsh — only near-identical gets 7+.
Return ONLY the JSON object, no other text."""

        try:
            text = await self._call_claude_with_images(system, image_paths, user_text, 600)
            if not text:
                return None
            # Extract JSON from response (CLI might add extra text)
            json_match = re.search(r'\{[^{}]*"score"[^{}]*\}', text, re.S)
            if json_match:
                return json.loads(json_match.group())
            if text.startswith("```"):
                text = re.sub(r'^```\w*\n', '', text)
                text = re.sub(r'\n```\s*$', '', text)
            return json.loads(text)
        except Exception as e:
            await self.log("warn", f"Aesthetic critique failed: {e}")
            return None

    def _get_reference_filmstrip(self) -> Optional[str]:
        """Get or generate a filmstrip from the Pinterest reference video for this design."""
        ref_dir = PROJECT_ROOT / "references" / "pinterest"
        frames_dir = ref_dir / "frames"
        frames_dir.mkdir(exist_ok=True)

        # Map design name to video file (e.g. mono-blob → mono-blob-explainer.mp4)
        candidates = list(ref_dir.glob(f"{self.design}*.mp4"))
        if not candidates:
            return None

        ref_video = candidates[0]
        filmstrip_path = frames_dir / f"{ref_video.stem}-filmstrip.png"

        # Use cached filmstrip if it exists
        if filmstrip_path.exists() and filmstrip_path.stat().st_size > 1000:
            return str(filmstrip_path)

        # Generate filmstrip with ffmpeg
        import shutil
        ffmpeg = shutil.which("ffmpeg") or "E:/VIDEO/Montage/Projets/Converter/ffmpeg.exe"
        try:
            import subprocess
            subprocess.run([
                ffmpeg, "-i", str(ref_video),
                "-vf", "select=not(mod(n\\,30)),scale=384:-1,tile=4x3",
                "-frames:v", "1", "-update", "1",
                str(filmstrip_path), "-y"
            ], capture_output=True, timeout=30)
            if filmstrip_path.exists() and filmstrip_path.stat().st_size > 1000:
                return str(filmstrip_path)
        except Exception:
            pass
        return None

    def _get_reference_analysis(self) -> Optional[Dict]:
        """Load the Pinterest reference analysis JSON for this design."""
        analyses_dir = PROJECT_ROOT / "references" / "pinterest" / "analyses"
        candidates = list(analyses_dir.glob(f"{self.design}*.json"))
        if not candidates:
            return None
        try:
            return json.loads(candidates[0].read_text(encoding="utf-8"))
        except Exception:
            return None

    async def _write_report(self, entry: Dict, deep_review: Optional[Dict], aesthetic: Optional[Dict]):
        """Write a markdown report for this iteration to auto-iterate/reports/."""
        reports_dir = STATE_DIR / "reports"
        reports_dir.mkdir(exist_ok=True)

        it = entry["iteration"]
        prev = self.history[-2] if len(self.history) >= 2 else None

        # Score deltas
        score_delta = ""
        if prev:
            pct_diff = entry["pct"] - prev["pct"]
            aes_diff = entry.get("aesthetic", 0) - prev.get("aesthetic", 0)
            sign = "+" if pct_diff >= 0 else ""
            aes_sign = "+" if aes_diff >= 0 else ""
            score_delta = f"""
## vs Previous (iter {prev['iteration']})
| Metric | Previous | Current | Delta |
|--------|----------|---------|-------|
| BIBLE Score | {prev['pct']}% | {entry['pct']}% | {sign}{pct_diff}% |
| Aesthetic | {prev.get('aesthetic', '?')}/10 | {entry.get('aesthetic', '?')}/10 | {aes_sign}{aes_diff} |
| Diversity | {prev.get('diversity', '?')} | {entry.get('diversity', '?')} | |
"""

        # Deep review issues
        issues_text = ""
        if deep_review:
            issues = deep_review.get("critical_issues", [])
            if issues:
                issues_text = "\n## Issues Found\n" + "\n".join(f"- {i}" for i in issues)
            summary = deep_review.get("summary", "")
            if summary:
                issues_text += f"\n\n**Review:** {summary}"

        # Aesthetic details
        aesthetic_text = ""
        if aesthetic:
            aesthetic_text = f"""
## Aesthetic Critique
- **Score:** {aesthetic.get('score', '?')}/10
- **Summary:** {aesthetic.get('summary', 'N/A')}
- **Worst gap:** {aesthetic.get('worst_gap', aesthetic.get('worst_issue', 'N/A'))}
- **Fix priority:** {aesthetic.get('fix_priority', 'N/A')}
- **Motion match:** {aesthetic.get('motion_match', aesthetic.get('motion_feel', '?'))}/10
"""
            if aesthetic.get("motion_gaps"):
                aesthetic_text += f"- **Motion gaps:** {aesthetic['motion_gaps']}\n"

        # Score breakdown
        scores = entry.get("scores", {})
        breakdown = "\n## BIBLE Score Breakdown\n| Criterion | Score |\n|-----------|-------|\n"
        for k, v in sorted(scores.items()):
            breakdown += f"| {k} | {v} |\n"

        # Build report
        report = f"""# Iteration {it} — {self.design}
**Date:** {entry.get('ts', '')}
**Transcript:** {entry.get('transcript_preview', '?')}...

## Scores
- **BIBLE Rubric:** {entry['pct']}% ({entry['total']}/{entry.get('scores', {}).get('max', '?')})
- **Aesthetic:** {entry.get('aesthetic', '?')}/10
- **Diversity:** {entry.get('diversity', '?')}
{score_delta}{breakdown}{issues_text}{aesthetic_text}
---
*Auto-generated by iteration orchestrator*
"""

        # Write individual report
        report_path = reports_dir / f"{self.design}-iter{it}.md"
        report_path.write_text(report, encoding="utf-8")

        # Append to cumulative summary
        summary_path = reports_dir / f"{self.design}-summary.md"
        summary_line = f"| {it} | {entry['pct']}% | {entry.get('aesthetic', '?')}/10 | {entry.get('diversity', '?')} | {deep_review.get('summary', '')[:60] if deep_review else ''} |\n"

        if not summary_path.exists():
            header = f"""# {self.design} — Iteration Summary

| Iter | BIBLE | Aesthetic | Diversity | Notes |
|------|-------|----------|-----------|-------|
"""
            summary_path.write_text(header + summary_line, encoding="utf-8")
        else:
            with open(summary_path, "a", encoding="utf-8") as f:
                f.write(summary_line)

        await self.log("info", f"Report saved: {report_path.name}")

    async def _write_failure_report(self, reason: str, details: str, transcript: str):
        """Record a failure and feed it into the next iteration's prompt."""
        failure = {
            "iteration": self.iteration,
            "reason": reason,
            "details": details,
            "transcript_preview": transcript[:60],
            "ts": datetime.now().isoformat(),
        }
        self._recent_failures.append(failure)
        # Keep only last 3 failures to avoid prompt bloat
        if len(self._recent_failures) > 3:
            self._recent_failures = self._recent_failures[-3:]

        # Also write to reports for human review
        reports_dir = STATE_DIR / "reports"
        reports_dir.mkdir(exist_ok=True)
        report = f"""# FAILED — Iteration {self.iteration} — {self.design}
**Date:** {failure['ts']}
**Reason:** {reason}
**Transcript:** {transcript[:80]}...

## Details
{details}

---
"""
        report_path = reports_dir / f"{self.design}-iter{self.iteration}-FAILED.md"
        report_path.write_text(report, encoding="utf-8")

        # Append to summary
        summary_path = reports_dir / f"{self.design}-summary.md"
        summary_line = f"| {self.iteration} | FAILED | — | — | {reason}: {details[:60]} |\n"
        if not summary_path.exists():
            header = f"""# {self.design} — Iteration Summary

| Iter | BIBLE | Aesthetic | Diversity | Notes |
|------|-------|----------|-----------|-------|
"""
            summary_path.write_text(header + summary_line, encoding="utf-8")
        else:
            with open(summary_path, "a", encoding="utf-8") as f:
                f.write(summary_line)

        await self.log("info", f"Failure recorded: {reason}")

    async def _self_improve_workflow(self) -> bool:
        """After consecutive failures, launch Claude with FULL tools to analyze and fix anything needed."""

        # 1. Git checkpoint — safety net before Claude modifies files
        await self._git("add", "auto-iterate/", "src/lib/BIBLE.md", "src/designs/")
        await self._git("commit", "-m", f"checkpoint: before self-improve (iter {self.iteration}, {self._consecutive_failures} failures)", "--no-verify")
        await self.log("info", "Git checkpoint created — safe to modify files")

        # 2. Build failure context
        failures_summary = ""
        for f in self._recent_failures[-5:]:
            failures_summary += f"\n- Iter {f['iteration']} ({f['reason']}): {f['details'][:300]}"
        if not failures_summary:
            failures_summary = "No detailed failure data — check dashboard logs."

        config = _load_workflow_config()
        available_handlers = list(self._step_handlers.keys())

        # 3. Build the prompt — give Claude full agency
        prompt = f"""You are a senior engineer tasked with fixing a broken auto-iteration pipeline.
Design: "{self.design}" — {self._consecutive_failures} consecutive failures.

## Recent Failures
{failures_summary}

## Current Pipeline Config
{json.dumps(config, indent=2)[:3000]}

## Available Step Handlers
{', '.join(available_handlers)}

## Your Mission
Analyze the failures, identify root causes, and **make real changes** to fix them.
You have FULL access to read and edit any file in this project.

### Files you SHOULD investigate and potentially modify:
- `auto-iterate/workflow-config.json` — pipeline steps, thresholds, params, extra rules
- `auto-iterate/api_context.py` — TSX prompt, toolkit reference, skeleton code
- `auto-iterate/scorer.py` — BIBLE scoring rubric and weights
- `auto-iterate/static/index.html` — dashboard (add useful info panels, improvement history)
- `src/lib/BIBLE.md` — motion design rules (clarify ambiguous rules, add examples)
- `src/designs/{self.design}.md` — design template (add missing specs)

### Files you must NEVER modify:
- `auto-iterate/orchestrator.py` — the pipeline runner is stable, don't touch it
- `src/lib/toolkit.tsx` — shared component library
- `src/lib/effects.tsx` — shared effects library
- `src/videos/` — generated video files

### What to do:
1. Read the failure reports and relevant source files
2. Identify the ROOT CAUSE (not symptoms)
3. Make bold, targeted changes to fix the issue
4. If the scorer is too strict → fix the scorer or lower thresholds
5. If the TSX prompt is bad → rewrite parts of api_context.py
6. If BIBLE.md is ambiguous → clarify the rules with concrete code examples
7. If the dashboard is missing useful info → add it
8. Update workflow-config.json with any pipeline changes

After all changes, write a summary of what you did and why.
End your response with a line starting with "SUMMARY:" followed by a 1-2 sentence description."""

        # 4. Call Claude CLI with full tools
        env = {**os.environ, "CLAUDECODE": ""}
        cmd = [
            CLAUDE_CMD, "-p",
            "--model", self.cli_model,
            "--effort", "high",
            "--output-format", "json",
            "--no-session-persistence",
            "--allowedTools", "Read,Edit,Write,Glob,Grep",
        ]

        try:
            proc = await asyncio.create_subprocess_exec(
                *cmd,
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=env,
                cwd=str(PROJECT_ROOT),
            )
            self._active_procs.append(proc)
            try:
                stdout, stderr = await asyncio.wait_for(
                    proc.communicate(input=prompt.encode("utf-8")),
                    timeout=300,  # 5 min for thorough analysis
                )
            finally:
                if proc in self._active_procs:
                    self._active_procs.remove(proc)

            if proc.returncode == 0:
                raw = stdout.decode("utf-8").strip()
                try:
                    parsed = json.loads(raw)
                    result_text = parsed.get("result", raw)
                except json.JSONDecodeError:
                    result_text = raw

                # Extract summary
                summary = "Changes applied (see report for details)"
                for line in result_text.split("\n"):
                    if line.strip().startswith("SUMMARY:"):
                        summary = line.strip()[8:].strip()
                        break

                # Log to dashboard
                await self.log("info", f"🔧 SELF-IMPROVEMENT COMPLETE")
                await self.log("info", f"🔧 {summary}")

                # Broadcast improvement event
                improvement_entry = {
                    "ts": datetime.now().isoformat(),
                    "iteration": self.iteration,
                    "failures": self._consecutive_failures,
                    "summary": summary,
                    "full_response": result_text[:500],
                }
                await self.on_update("improvement", improvement_entry)

                # Write improvement report
                reports_dir = STATE_DIR / "reports"
                reports_dir.mkdir(exist_ok=True)
                config_after = _load_workflow_config()
                version = config_after.get("version", config.get("version", 0) + 1)

                report = f"""# Self-Improvement Report — v{version}
**Date:** {improvement_entry['ts']}
**Trigger:** {self._consecutive_failures} consecutive failures at iter {self.iteration}

## Failures That Triggered This
{failures_summary}

## Summary
{summary}

## Full Claude Response
{result_text[:2000]}

## Files Modified
(check `git diff HEAD~1` for exact changes)
"""
                (reports_dir / f"{self.design}-improvement-v{version}.md").write_text(report, encoding="utf-8")

                # Git commit the improvements
                await self._git("add", "auto-iterate/", "src/lib/BIBLE.md", "src/designs/")
                await self._git("commit", "-m", f"self-improve: {summary[:60]}", "--no-verify")

                return True
            else:
                err = stderr.decode("utf-8")[:500] if stderr else ""
                out = stdout.decode("utf-8")[:500] if stdout else ""
                await self.log("warn", f"Self-improvement CLI failed (exit {proc.returncode}): {err} {out}")
                return False

        except asyncio.TimeoutError:
            await self.log("warn", "Self-improvement timed out (5min)")
            return False
        except Exception as e:
            await self.log("error", f"Self-improvement error: {e}")
            return False

    def _get_extra_rules(self) -> str:
        """Load extra rules from the tsx step params in workflow-config.json."""
        config = _load_workflow_config()
        # Find the tsx step in the pipeline
        extra_rules = []
        for step in config.get("pipeline", []):
            if step.get("handler") == "generate_tsx":
                extra_rules = step.get("params", {}).get("extra_rules", [])
                break
        if not extra_rules:
            return ""
        rules_text = "ADDITIONAL RULES (from workflow improvements — MUST follow):\n"
        for i, rule in enumerate(extra_rules, 16):
            rules_text += f"{i}. {rule}\n"
        return rules_text

    def _find_reference_video(self) -> Optional[str]:
        """Find the Pinterest reference video for this design."""
        ref_dir = PROJECT_ROOT / "references" / "pinterest"
        candidates = list(ref_dir.glob(f"{self.design}*.mp4"))
        return str(candidates[0]) if candidates else None

    async def _generate_reference_analysis(self, video_path: str, bible: str, template: str) -> Optional[Dict]:
        """Generate a deep motion analysis of a reference video by extracting many frames and sending to Claude."""
        ref_dir = PROJECT_ROOT / "references" / "pinterest"
        analyses_dir = ref_dir / "analyses"
        analyses_dir.mkdir(exist_ok=True)
        frames_dir = ref_dir / "frames" / self.design
        frames_dir.mkdir(parents=True, exist_ok=True)

        # Extract 30 frames evenly spaced
        import shutil as _shutil
        ffmpeg = _shutil.which("ffmpeg") or "E:/VIDEO/Montage/Projets/Converter/ffmpeg.exe"

        try:
            # Get video duration/frame count
            import subprocess as _sp
            probe = _sp.run([
                ffmpeg, "-i", video_path, "-f", "null", "-"
            ], capture_output=True, text=True, timeout=30)
            # Extract total frames from stderr
            total_frames = 240  # fallback
            for line in probe.stderr.split('\n'):
                if 'frame=' in line:
                    m = re.search(r'frame=\s*(\d+)', line)
                    if m:
                        total_frames = int(m.group(1))

            # Extract 30 individual frames
            step = max(1, total_frames // 30)
            frame_paths = []
            for i in range(0, min(total_frames, 30 * step), step):
                out_frame = frames_dir / f"ref_{i:04d}.jpg"
                if not out_frame.exists():
                    _sp.run([
                        ffmpeg, "-i", video_path,
                        "-vf", f"select=eq(n\\,{i})",
                        "-frames:v", "1", "-update", "1",
                        "-q:v", "2",
                        str(out_frame), "-y"
                    ], capture_output=True, timeout=15)
                if out_frame.exists():
                    frame_paths.append(str(out_frame))

            if len(frame_paths) < 5:
                await self.log("warn", f"Only extracted {len(frame_paths)} frames from reference video")
                return None

            await self.log("info", f"Extracted {len(frame_paths)} reference frames — sending to Claude for deep analysis...")

            # Also generate filmstrip
            filmstrip_path = ref_dir / "frames" / f"{Path(video_path).stem}-filmstrip.png"
            if not filmstrip_path.exists():
                _sp.run([
                    ffmpeg, "-i", video_path,
                    "-vf", "select=not(mod(n\\,30)),scale=384:-1,tile=4x3",
                    "-frames:v", "1", "-update", "1",
                    str(filmstrip_path), "-y"
                ], capture_output=True, timeout=30)

            # Send frames to Claude for deep analysis
            system = f"""You are a senior motion design analyst. You will receive 30 frames from a reference video, evenly spaced through its duration.

Your job is to produce a COMPREHENSIVE motion analysis JSON that another AI can use to REPRODUCE this exact motion design style.

Analyze EVERYTHING with frame-level precision:

1. **QUOI** (What): Every visual element, their properties, colors, sizes
2. **COMMENT** (How): EXACT animation techniques per element — easing type, duration in frames, stagger delays, spring parameters
3. **POURQUOI** (Why): Design principles at work, what makes it effective

For EACH scene, describe:
- What elements are visible
- HOW each element enters (technique, timing, easing)
- HOW each element exits
- Transition to next scene (technique, overlap frames)

For the overall video, extract:
- Color palette with exact hex codes
- Typography: font family guess, weights, sizes, hierarchy rules
- Animation signatures: recurring motion patterns with their parameters
- Rhythm: scene durations, text pacing, breathing room
- Effects: blur, grain, textures with their intensities

DESIGN TEMPLATE CONTEXT:
{template[:1500]}

Return ONLY valid JSON matching this structure:
{{
  "name": "<design name>",
  "duration": <total seconds>,
  "fps": <estimated fps>,
  "overview": "<1-paragraph summary of the motion design style>",
  "quoi": {{
    "elements": ["<list of all visual element types>"],
    "scenes": [
      {{
        "id": <number>,
        "label": "<scene name>",
        "timeRange": "<start-end>",
        "description": "<what is visible>",
        "elements": ["<element list>"],
        "motion": "<DETAILED animation description with frame counts, easing, stagger>"
      }}
    ]
  }},
  "comment": {{
    "palette": {{"background": "#hex", "textPrimary": "#hex", ...}},
    "typography": {{"primary": "<font details>", "weights": [], "sizing": "<details>"}},
    "animations": {{
      "<animationName>": {{
        "method": "<technique>",
        "timing": "<frame count and ms>",
        "easing": "<exact easing curve>",
        "detail": "<frame-level description>"
      }}
    }},
    "transitions": {{"primary": "<method>", "sceneChange": "<overlap details>"}},
    "effects": {{"<effectName>": "<description with intensity>"}},
    "rhythm": {{"bpm": "<equivalent>", "sceneLength": "<average>", "textPacing": "<stagger details>"}},
    "camera": {{"type": "<static/dynamic>", "movement": "<details>"}}
  }},
  "pourquoi": {{
    "mood": "<emotional feel>",
    "principesAppliques": ["<design principles>"],
    "forces": ["<strengths>"],
    "faiblesses": ["<weaknesses>"]
  }},
  "daTemplate": {{
    "signatureAnimations": [
      {{"name": "<name>", "toolkit": "<closest toolkit component>", "description": "<how to reproduce>", "spring": "<spring preset>"}}
    ],
    "elementMotion": {{
      "<elementEntry>": "<exact reproduction recipe with frame counts and easing>"
    }},
    "sceneStructure": {{
      "pattern": "<scene type sequence>",
      "avgDuration": "<in frames>",
      "transitionMethod": "<how scenes change>"
    }}
  }}
}}"""

            user_text = f"""Analyze these {len(frame_paths)} frames from a reference motion design video.
Frames are evenly spaced through the video's duration (frame 1 = start, frame {len(frame_paths)} = end).
Produce a DEEP motion analysis JSON that captures every animation technique, timing, and visual detail.
This analysis will be used to automatically generate videos that match this exact style.
Return ONLY the JSON, no other text."""

            text = await self._call_claude_with_images(system, frame_paths, user_text)
            if not text:
                return None

            # Parse JSON
            if text.startswith("```"):
                text = re.sub(r'^```\w*\n', '', text)
                text = re.sub(r'\n```\s*$', '', text)

            analysis = json.loads(text)

            # Save to analyses directory
            out_path = analyses_dir / f"{self.design}.json"
            out_path.write_text(json.dumps(analysis, indent=2, ensure_ascii=False), encoding="utf-8")
            await self.log("info", f"Saved reference analysis to {out_path.name}")
            return analysis

        except Exception as e:
            await self.log("error", f"Reference analysis generation failed: {e}")
            return None

    # ── Shell helpers ───────────────────────────────────────────────────

    async def _git(self, *args):
        proc = await asyncio.create_subprocess_exec(
            "git", *args,
            cwd=str(PROJECT_ROOT),
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await proc.communicate()
        if proc.returncode != 0:
            err = stderr.decode().strip()
            if "already exists" not in err and "not a git command" not in err:
                await self.log("warn", f"git {args[0]}: {err}")
        return proc.returncode == 0

    async def _tsc_check(self) -> bool:
        proc = await asyncio.create_subprocess_exec(
            NPX_CMD, "tsc", "--noEmit",
            cwd=str(PROJECT_ROOT),
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        _, _ = await proc.communicate()
        return proc.returncode == 0

    async def _get_tsc_errors(self) -> str:
        proc = await asyncio.create_subprocess_exec(
            NPX_CMD, "tsc", "--noEmit",
            cwd=str(PROJECT_ROOT),
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await proc.communicate()
        return stdout.decode() + stderr.decode()

    async def _rollback(self):
        self._consecutive_failures += 1
        # Clean up created files and Root.tsx registration
        comp_name = f"{self.pascal}Iter{self.iteration}"
        new_tsx = VIDEOS / f"{comp_name}.tsx"
        new_scenario = SCENARIOS / f"{self.design}-iter{self.iteration}.json"
        if new_tsx.exists():
            new_tsx.unlink()
        if new_scenario.exists():
            new_scenario.unlink()
        # Remove import and Composition from Root.tsx
        root = ROOT_TSX.read_text(encoding="utf-8")
        import_line = f'import {{ {comp_name} }} from "./videos/{comp_name}";\n'
        root = root.replace(import_line, "")
        # Remove the Composition block (multi-line)
        comp_pattern = re.compile(rf'\s*<Composition[^>]*component=\{{{comp_name}\}}[^/]*/>\n?', re.DOTALL)
        root = comp_pattern.sub("", root)
        ROOT_TSX.write_text(root, encoding="utf-8")
        self.iteration -= 1

    async def _register_composition(self, iteration: int, code: str):
        root = ROOT_TSX.read_text(encoding="utf-8")
        comp_name = f"{self.pascal}Iter{iteration}"

        dur_match = re.search(r'durationInFrames\s*[:=]\s*(\d+)', code)
        duration = int(dur_match.group(1)) if dur_match else 240

        # Add import — find last import line
        import_line = f'import {{ {comp_name} }} from "./videos/{comp_name}";\n'
        if comp_name not in root:
            # Find the last import statement
            import_matches = list(re.finditer(r'^import .+;?\n', root, re.M))
            if import_matches:
                insert_at = import_matches[-1].end()
                root = root[:insert_at] + import_line + root[insert_at:]
            else:
                root = import_line + root

        # Add Composition — find the closing </> or last </Composition>
        comp_entry = f'      <Composition id="{comp_name}" component={{{comp_name}}} durationInFrames={{{duration}}} fps={{24}} width={{1080}} height={{1920}} />\n'
        if f'id="{comp_name}"' not in root:
            # Try multiple insertion strategies
            for pattern in [r'(</Composition>\s*\n)', r'(</>)', r'(</>\s*$)']:
                m = list(re.finditer(pattern, root, re.M))
                if m:
                    last = m[-1]
                    insert_pos = last.start()
                    root = root[:insert_pos] + comp_entry + root[insert_pos:]
                    break

        ROOT_TSX.write_text(root, encoding="utf-8")

    async def _render_preview(self, iteration: int) -> bool:
        """Render 12 frames evenly spaced + assemble filmstrip for temporal analysis."""
        comp_name = f"{self.pascal}Iter{iteration}"
        out_dir = OUT / f"{self.design}-iter{iteration}"
        out_dir.mkdir(parents=True, exist_ok=True)

        # Render 12 frames covering the full duration
        duration = 240  # default
        frame_indices = [int(i * (duration - 1) / 11) for i in range(12)]
        # Always include the 3 key frames for the dashboard
        for kf in [1, 60, 180]:
            if kf not in frame_indices:
                frame_indices.append(kf)
        frame_indices = sorted(set(frame_indices))

        success_count = 0
        rendered_frames = []
        for frame_idx in frame_indices:
            out_file = out_dir / f"frame_{frame_idx}.png"
            proc = await asyncio.create_subprocess_exec(
                NPX_CMD, "remotion", "still", "src/index.ts",
                comp_name, str(out_file), f"--frame={frame_idx}",
                cwd=str(PROJECT_ROOT),
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )
            stdout, stderr = await proc.communicate()
            if proc.returncode == 0 and out_file.exists() and out_file.stat().st_size > 1000:
                success_count += 1
                rendered_frames.append(frame_idx)
            else:
                err = stderr.decode()[:200] if stderr else "unknown"
                await self.log("warn", f"Frame {frame_idx} failed: {err}")

        if success_count < 3:
            return False

        # Assemble filmstrip (4x3 grid) using ffmpeg for temporal overview
        filmstrip_path = out_dir / "filmstrip.png"
        await self._assemble_filmstrip(out_dir, rendered_frames, filmstrip_path)

        await self.on_update("render", {
            "iteration": iteration,
            "frames": [f"/api/frame/{self.design}/{iteration}/{f}" for f in [1, 60, 180]],
            "filmstrip": f"/api/frame/{self.design}/{iteration}/filmstrip",
            "total_frames": len(rendered_frames),
        })
        await self.log("info", f"Preview: {success_count}/{len(frame_indices)} frames rendered, filmstrip assembled")
        return True

    async def _assemble_filmstrip(self, out_dir: Path, frames: list, output: Path):
        """Use ffmpeg to create a 4x3 contact sheet from rendered frames."""
        if len(frames) < 4:
            return

        # Pick 12 evenly spaced from available frames
        step = max(1, len(frames) // 12)
        selected = frames[::step][:12]

        # Build ffmpeg filter: tile 4 columns x 3 rows, scale each to 270x480
        inputs = []
        filter_parts = []
        for i, f_idx in enumerate(selected):
            path = out_dir / f"frame_{f_idx}.png"
            if path.exists():
                inputs.extend(["-i", str(path)])
                filter_parts.append(f"[{i}:v]scale=270:480[t{i}]")

        if len(filter_parts) < 4:
            return

        n = len(filter_parts)
        cols = 4
        rows = (n + cols - 1) // cols
        tile_inputs = "".join(f"[t{i}]" for i in range(n))
        filter_str = ";".join(filter_parts) + f";{tile_inputs}xstack=inputs={n}:layout="

        # Calculate xstack layout
        layouts = []
        for i in range(n):
            col = i % cols
            row = i // cols
            layouts.append(f"{col * 270}_{row * 480}")
        filter_str += "|".join(layouts)

        cmd = ["ffmpeg", "-y"] + inputs + ["-filter_complex", filter_str, str(output)]
        proc = await asyncio.create_subprocess_exec(
            *cmd, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE,
        )
        await proc.communicate()
