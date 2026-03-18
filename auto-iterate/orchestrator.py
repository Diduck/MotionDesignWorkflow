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

from scorer import score_file, extract_fingerprint, compute_diversity, find_worst_criteria
from image_gen import generate_images, extract_image_assets
from meta import MetaOrchestrator
from api_context import TOOLKIT_REFERENCE, EXAMPLE_SCENARIO

# ── Paths ───────────────────────────────────────────────────────────────
PROJECT_ROOT = Path(__file__).resolve().parent.parent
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
        self.transcripts: List[str] = []
        self.used_hashes: set = set()
        self._load_from_prompts_file()
        self._load_from_directory()

    def _load_from_prompts_file(self):
        if not ITERATION_PROMPTS.exists():
            return
        content = ITERATION_PROMPTS.read_text(encoding="utf-8")
        # Extract quoted transcripts
        for m in re.finditer(r'\d+\.\s*["\u00ab]\s*(.+?)\s*["\u00bb]', content):
            self.transcripts.append(m.group(1))

    def _load_from_directory(self):
        TRANSCRIPTS_DIR.mkdir(exist_ok=True)
        for f in TRANSCRIPTS_DIR.glob("*.txt"):
            text = f.read_text(encoding="utf-8").strip()
            if text:
                self.transcripts.append(text)

    def add(self, transcript: str):
        """Add a user-provided transcript."""
        self.transcripts.append(transcript)
        # Also save to file for persistence
        h = sha256(transcript.encode()).hexdigest()[:8]
        (TRANSCRIPTS_DIR / f"user-{h}.txt").write_text(transcript, encoding="utf-8")

    def next(self) -> Optional[str]:
        """Get next unused transcript."""
        for t in self.transcripts:
            h = sha256(t.encode()).hexdigest()[:12]
            if h not in self.used_hashes:
                self.used_hashes.add(h)
                return t
        return None

    def mark_used(self, transcript: str):
        self.used_hashes.add(sha256(transcript.encode()).hexdigest()[:12])

    def available_count(self) -> int:
        return sum(1 for t in self.transcripts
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
        self.iteration_times: List[float] = []  # duration of each completed iteration
        self.current_iter_start = 0.0
        self.current_step = ""  # what's happening right now

    async def log(self, level: str, msg: str):
        await self.on_update("log", {"level": level, "message": msg, "ts": datetime.now().isoformat()})

    async def run(self, max_iterations: int = 50, target_score: int = 90):
        self.running = True
        self.start_time = time.time()
        self.max_iterations = max_iterations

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

        # Score existing iterations for fingerprint reference
        for it in _find_iterations(self.design):
            tsx = VIDEOS / f"{self.pascal}Iter{it}.tsx"
            if tsx.exists():
                self.fingerprints[it] = extract_fingerprint(str(tsx))

        await self.log("info", f"Pool: {self.transcript_pool.available_count()} transcripts available")
        await self.on_update("status", self._status("running"))

        iteration_count = 0
        while self.running and iteration_count < max_iterations:
            self.iteration += 1
            iteration_count += 1

            # ── META CHECK ──────────────────────────────────
            active_exp = self.meta.get_active_experiment()
            if not active_exp and await self.meta.should_experiment(self.history):
                experiment = await self.meta.analyze_and_propose(self.history)
                if experiment:
                    before = [h["pct"] for h in self.history[-3:]]
                    await self.meta.start_experiment(experiment, before)
                    active_exp = experiment

            # Use sandbox BIBLE/template if experiment is active
            current_bible = self.meta.get_sandbox_bible(active_exp)
            current_template = self.meta.get_sandbox_template(active_exp)

            # ── FROM-SCRATCH ITERATION ──────────────────────
            self.current_iter_start = time.time()
            await self.log("info", f"=== Iteration {self.iteration} (#{iteration_count}/{max_iterations}) ===")
            await self.on_update("status", self._status("running"))

            # 1. Pick transcript
            transcript = self.transcript_pool.next()
            if not transcript:
                await self.log("error", "No more transcripts available!")
                break
            await self.log("info", f"Transcript: {transcript[:80]}...")
            self.current_step = "scenario"

            # 2. Git branch (delete if leftover from previous failed run)
            branch = f"auto-iter/{self.design}-iter{self.iteration}"
            await self._git("checkout", "master")
            await self._git("branch", "-D", branch)  # silent fail if doesn't exist
            await self._git("checkout", "-b", branch)

            # 3. Generate scenario JSON
            await self.log("info", "Generating scenario JSON...")
            scenario = await self._generate_scenario(transcript, current_bible, current_template)
            if not scenario:
                await self.log("error", "Scenario generation failed — skipping")
                await self._rollback(branch)
                continue

            scenario_path = SCENARIOS / f"{self.design}-iter{self.iteration}.json"
            scenario_path.write_text(json.dumps(scenario, indent=2, ensure_ascii=False), encoding="utf-8")
            await self.log("info", f"Wrote {scenario_path.name}")

            # 4. Generate images if needed
            self.current_step = "images"
            assets = extract_image_assets(scenario)
            if assets:
                await self.log("info", f"Generating {len(assets)} images...")
                img_result = await generate_images(str(scenario_path), backend="local")
                if img_result.get("ok"):
                    await self.log("info", f"Images: {img_result.get('generated', 0)} generated, {img_result.get('cached', 0)} cached")
                else:
                    await self.log("warn", f"Image gen failed: {img_result.get('error', '')[:200]}")

            # 5. Generate TSX from scratch
            self.current_step = "tsx"
            await self.log("info", "Generating TSX component...")
            tsx_code = await self._generate_tsx(scenario, current_bible, current_template)
            if not tsx_code:
                await self.log("error", "TSX generation failed — skipping")
                await self._rollback(branch)
                continue

            new_tsx = VIDEOS / f"{self.pascal}Iter{self.iteration}.tsx"
            new_tsx.write_text(tsx_code, encoding="utf-8")
            await self.log("info", f"Wrote {new_tsx.name} ({len(tsx_code)} chars)")

            # 6. Register in Root.tsx
            await self._register_composition(self.iteration, tsx_code)

            # 7. TypeScript check + auto-fix
            self.current_step = "verify"
            tsc_ok = await self._tsc_check()
            if not tsc_ok:
                await self.log("warn", "tsc failed — attempting fix...")
                fixed = await self._fix_tsc(tsx_code, current_bible, current_template)
                if fixed:
                    new_tsx.write_text(fixed, encoding="utf-8")
                    tsc_ok = await self._tsc_check()
                if not tsc_ok:
                    await self.log("error", "tsc still fails — rolling back")
                    await self._rollback(branch)
                    continue

            # 8. Score (hybrid: regex fast pass + Claude deep review)
            result = score_file(str(new_tsx))
            await self.log("info", f"Regex score: {result['total']}/{result['max']} ({result['pct']}%)")

            # Deep code review by Claude — catches what regex misses
            deep_review = await self._deep_code_review(tsx_code, current_bible, current_template)
            if deep_review:
                deep_score = deep_review.get("score", result["pct"])
                deep_issues = deep_review.get("critical_issues", [])
                result["deep_score"] = deep_score
                result["deep_issues"] = deep_issues
                # Use average of regex and deep as final score
                result["pct"] = round((result["pct"] + deep_score) / 2)
                await self.log("info", f"Deep review: {deep_score}% — issues: {', '.join(deep_issues[:3])}")
                if deep_score < 30:
                    await self.log("warn", f"Deep review too low ({deep_score}%) — rolling back")
                    await self._rollback(branch)
                    continue

            await self.on_update("scores", {"iteration": self.iteration, **result})

            # 9. Diversity check
            new_fp = extract_fingerprint(str(new_tsx))
            max_sim = 0
            for it, fp in self.fingerprints.items():
                sim = 1.0 - compute_diversity(new_fp, fp)
                max_sim = max(max_sim, sim)
            await self.log("info", f"Diversity: {1-max_sim:.0%} unique (max similarity: {max_sim:.0%})")

            if max_sim > 0.75:
                await self.log("warn", f"Too similar ({max_sim:.0%}) — rolling back")
                await self._rollback(branch)
                continue

            # 10. Accept
            self.fingerprints[self.iteration] = new_fp
            await self._git("add", str(new_tsx), str(scenario_path), str(ROOT_TSX))
            await self._git("commit", "-m", f"auto-iterate: {self.design} iter{self.iteration} (score {result['pct']}%)")
            await self.log("info", f"ACCEPTED iter{self.iteration}")

            # 11. Render preview + validate
            self.current_step = "render"
            render_ok = await self._render_preview(self.iteration)
            if not render_ok:
                await self.log("error", "Render failed (empty or crashed) — rolling back")
                await self._rollback(branch)
                continue

            # 12. Aesthetic critique (Claude Vision on rendered frames)
            self.current_step = "aesthetic"
            aesthetic = await self._aesthetic_critique(self.iteration, current_template)
            aesthetic_score = aesthetic.get("score", 5) if aesthetic else 5
            await self.log("info", f"Aesthetic score: {aesthetic_score}/10 — {aesthetic.get('summary', '')[:100]}")
            await self.on_update("aesthetic", {"iteration": self.iteration, "score": aesthetic_score, "details": aesthetic})

            # Reject if aesthetically terrible (< 3/10) despite good BIBLE score
            if aesthetic_score < 3:
                await self.log("warn", f"Aesthetically rejected ({aesthetic_score}/10) — rolling back")
                await self._rollback(branch)
                continue

            # 13. Record history
            entry = {
                "iteration": self.iteration,
                "score": result["pct"],
                "total": result["total"],
                "scores": result["scores"],
                "diversity": round(1 - max_sim, 2),
                "aesthetic": aesthetic_score,
                "aesthetic_details": aesthetic.get("summary", ""),
                "transcript_hash": sha256(transcript.encode()).hexdigest()[:12],
                "pct": result["pct"],
                "ts": datetime.now().isoformat(),
            }
            self.history.append(entry)
            await self.on_update("iteration_done", entry)

            # 13. Meta experiment tracking
            if active_exp and active_exp.verdict == "testing":
                await self.meta.record_result(active_exp, result["pct"])
                # After 3 test iterations, decide
                if len(active_exp.after_scores) >= 3:
                    accepted = await self.meta.decide(active_exp)
                    if accepted:
                        await self.log("info", "Experiment applied to real files!")

            # 14. Track iteration time + persist
            iter_duration = time.time() - self.current_iter_start
            self.iteration_times.append(iter_duration)
            self.current_step = "idle"
            self._save_state()

            # Check target
            if result["pct"] >= target_score:
                await self.log("info", f"Target {target_score}% reached!")
                break

            await self.on_update("status", self._status("running"))
            await asyncio.sleep(2)

        self.running = False
        self._save_state()
        await self.on_update("status", self._status("done"))
        await self.log("info", f"Done. {len(self.history)} iterations completed.")

    def stop(self):
        self.running = False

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
        System prompt via --system-prompt file, user message via stdin.
        """
        # Write system prompt to temp file (too long for CLI argument on Windows)
        sys_file = Path(tempfile.mktemp(suffix=".txt", dir=str(Path(__file__).parent)))
        try:
            sys_file.write_text(system, encoding="utf-8")

            # Build command — CLAUDECODE env var must be unset to allow nested calls
            env = {**os.environ, "CLAUDECODE": ""}
            cmd = [
                "claude", "-p",
                "--model", self.cli_model,
                "--system-prompt", sys_file.read_text(encoding="utf-8")[:10000],
            ]

            proc = await asyncio.create_subprocess_exec(
                *cmd,
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=env,
            )
            stdout, stderr = await proc.communicate(input=user.encode("utf-8"))

            if proc.returncode == 0:
                result = stdout.decode("utf-8").strip()
                if result:
                    return result

            err = stderr.decode("utf-8")[:300] if stderr else "unknown"
            await self.log("warn", f"Claude CLI error (exit {proc.returncode}): {err}")
            return None
        except FileNotFoundError:
            await self.log("error", "Claude CLI not found — install with: npm install -g @anthropic-ai/claude-code")
            return None
        except Exception as e:
            await self.log("error", f"Claude CLI error: {e}")
            return None
        finally:
            if sys_file.exists():
                sys_file.unlink()

    async def _call_claude_with_images(self, system: str, image_paths: List[str], user_text: str, **kwargs) -> Optional[str]:
        """Call Claude CLI with image files. Uses Read tool to view images natively."""
        image_instructions = "\n".join(
            f"- Read and analyze this image: {p}" for p in image_paths if Path(p).exists()
        )
        user = f"""First, read these image files (they are rendered video frames):
{image_instructions}

Then: {user_text}"""

        env = {**os.environ, "CLAUDECODE": ""}
        sys_short = system[:10000]  # Truncate for CLI arg limit

        try:
            proc = await asyncio.create_subprocess_exec(
                "claude", "-p",
                "--model", self.cli_model,
                "--system-prompt", sys_short,
                "--allowedTools", "Read",
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=env,
            )
            stdout, stderr = await proc.communicate(input=user.encode("utf-8"))
            if proc.returncode == 0 and stdout:
                return stdout.decode("utf-8").strip()
            err = stderr.decode("utf-8")[:300] if stderr else ""
            await self.log("warn", f"Vision CLI error: {err}")
            return None
        except Exception as e:
            await self.log("warn", f"Vision CLI failed: {e}")
            return None

    # ── Claude CLI: Scenario Generation ───────────────────────────────

    async def _generate_scenario(self, transcript: str, bible: str, template: str) -> Optional[Dict]:
        system = f"""You create motion design scenario JSON files for Remotion videos.
Format: 1080x1920 vertical, 24fps.

DESIGN TEMPLATE:
{template[:4000]}

EXAMPLE SCENARIO (follow this exact structure):
{EXAMPLE_SCENARIO}

RULES:
1. Return ONLY valid JSON. No markdown fences, no explanation.
2. Follow the design template for palette, typography, visual elements.
3. Each scene needs: id, label, startFrame, endFrame, layout, textReveal, visualElements[], text[]
4. Scenes MUST overlap 2-4 frames (scene N endFrame > scene N+1 startFrame by 2-4).
5. Every scene needs a DIFFERENT layout.
6. For complex visuals (humans, objects, detailed icons), add to top-level imageAssets[] with FLUX Schnell prompts.
   Format: {{"id": "name", "prompt": "detailed image generation prompt", "filename": "name.png", "width": 512, "height": 512, "removeBackground": true}}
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
            text = await retry_api(lambda: self._call_claude(system, user, 4000), logger=self.log)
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

{TOOLKIT_REFERENCE}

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
{prev_fps}"""

        user = f"""Create a complete TSX component from this scenario:

{json.dumps(scenario, indent=2, ensure_ascii=False)[:6000]}

Generate {self.pascal}Iter{self.iteration} — a complete, production-ready Remotion component."""

        try:
            text = await retry_api(lambda: self._call_claude(system, user, 16000), logger=self.log)
            if not text:
                return None
            if text.startswith("```"):
                text = re.sub(r'^```\w*\n', '', text)
                text = re.sub(r'\n```\s*$', '', text)
            return text if ("import" in text and "export" in text) else None
        except Exception as e:
            await self.log("error", f"TSX gen failed: {e}")
            return None

    # ── Claude CLI: Fix TSC errors ──────────────────────────────────────

    async def _fix_tsc(self, code: str, bible: str, template: str) -> Optional[str]:
        errors = await self._get_tsc_errors()
        system = "You fix TypeScript errors in Remotion video components. Return ONLY the complete fixed TSX file. No fences, no explanations."
        user = f"Fix these errors:\n{errors[:3000]}\n\nCODE:\n{code}"

        try:
            text = await retry_api(lambda: self._call_claude(system, user, 16000), max_retries=2, logger=self.log)
            if not text:
                return None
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
            text = await retry_api(lambda: self._call_claude(system, user, 800), max_retries=2, logger=self.log)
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
        """Send filmstrip + key frames to Claude CLI for aesthetic + temporal evaluation."""
        out_dir = OUT / f"{self.design}-iter{iteration}"
        image_paths = []

        # 1. Filmstrip (temporal overview)
        filmstrip = out_dir / "filmstrip.png"
        if filmstrip.exists() and filmstrip.stat().st_size > 1000:
            image_paths.append(str(filmstrip))

        # 2. Key frames in full resolution
        for frame_idx in [1, 60, 180]:
            path = out_dir / f"frame_{frame_idx}.png"
            if path.exists() and path.stat().st_size > 1000:
                image_paths.append(str(path))

        if not image_paths:
            await self.log("warn", "No preview frames to critique")
            return None

        system = f"""You are a senior motion design art director reviewing a 10-second vertical video (1080x1920).
Design template: {self.design}
Style: {template[:800]}

You receive:
1. A FILMSTRIP showing 12 frames in temporal order — use this to judge FLOW, TRANSITIONS, and RHYTHM
2. 3 key frames at full resolution — use these to judge COMPOSITION, TYPOGRAPHY, and POLISH

IMPORTANT — Evaluate transitions by looking at the filmstrip:
- Are there visible CUTS (sudden scene changes with no transition)?
- Do elements appear/disappear smoothly across consecutive frames?
- Is the rhythm varied (not all same timing)?
- Does the video feel like it MOVES or like a slideshow?

Score 1-10 (be HARSH — 5 is mediocre, 7 is professional, 9+ is exceptional):

Return ONLY valid JSON:
{{
  "score": <1-10 overall>,
  "composition": <1-10>,
  "typography": <1-10>,
  "polish": <1-10>,
  "cohesion": <1-10>,
  "beauty": <1-10>,
  "transitions": <1-10>,
  "rhythm": <1-10>,
  "summary": "<what works and what's ugly — 1-2 sentences>",
  "worst_issue": "<the single biggest visual/motion problem>",
  "transition_issues": "<specific transition problems seen in filmstrip>"
}}"""

        user_text = """Rate this motion design. Be harsh — only professional quality gets 7+.
The first image is a FILMSTRIP (12 frames in temporal order, left-to-right, top-to-bottom) showing the full 10-second progression.
The other images are key frames at full resolution.
Pay special attention to the filmstrip for timing and transition quality.
Return ONLY the JSON score object, no other text."""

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
            "npx", "tsc", "--noEmit",
            cwd=str(PROJECT_ROOT),
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        _, _ = await proc.communicate()
        return proc.returncode == 0

    async def _get_tsc_errors(self) -> str:
        proc = await asyncio.create_subprocess_exec(
            "npx", "tsc", "--noEmit",
            cwd=str(PROJECT_ROOT),
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await proc.communicate()
        return stdout.decode() + stderr.decode()

    async def _rollback(self, branch: str):
        # Clean up created files
        new_tsx = VIDEOS / f"{self.pascal}Iter{self.iteration}.tsx"
        new_scenario = SCENARIOS / f"{self.design}-iter{self.iteration}.json"
        if new_tsx.exists():
            new_tsx.unlink()
        if new_scenario.exists():
            new_scenario.unlink()
        await self._git("checkout", "master")
        await self._git("branch", "-D", branch)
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
                "npx", "remotion", "still", "src/index.ts",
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
