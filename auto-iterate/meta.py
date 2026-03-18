"""
Meta-orchestrator — analyzes recurring weaknesses and proposes structural changes.
Operates in a sandbox, never touches original files directly.
Auto-accepts improvements > 5%, auto-rejects regressions.
"""

import asyncio
import json
import shutil
import tempfile
from dataclasses import dataclass, field, asdict
from datetime import datetime
from pathlib import Path
from typing import Callable, Dict, List, Optional

from scorer import RUBRIC


PROJECT_ROOT = Path(__file__).resolve().parent.parent
EXPERIMENTS_DIR = Path(__file__).parent / "experiments"
BIBLE_PATH = PROJECT_ROOT / "src" / "lib" / "BIBLE.md"
DESIGNS_DIR = PROJECT_ROOT / "src" / "designs"


@dataclass
class Experiment:
    id: str
    description: str
    change_type: str  # "bible_rule" | "design_template" | "pipeline" | "prompt"
    target_criterion: str
    changes: Dict  # {file: new_content} for sandbox files
    before_scores: List[int] = field(default_factory=list)
    after_scores: List[int] = field(default_factory=list)
    verdict: Optional[str] = None  # "accepted" | "rejected" | "pending"
    created_at: str = ""

    def avg_before(self) -> float:
        return sum(self.before_scores) / len(self.before_scores) if self.before_scores else 0

    def avg_after(self) -> float:
        return sum(self.after_scores) / len(self.after_scores) if self.after_scores else 0

    def delta_pct(self) -> float:
        if self.avg_before() == 0:
            return 0
        return ((self.avg_after() - self.avg_before()) / self.avg_before()) * 100


class MetaOrchestrator:
    def __init__(self, design: str, on_update: Callable, model: str):
        self.design = design
        self.on_update = on_update
        self.cli_model = model if model in ("opus", "sonnet") else "opus"
        self.experiments: List[Experiment] = []
        self._load_experiments()

    def _experiments_dir(self) -> Path:
        d = EXPERIMENTS_DIR / self.design
        d.mkdir(parents=True, exist_ok=True)
        return d

    def _load_experiments(self):
        idx_path = self._experiments_dir() / "experiments.json"
        if idx_path.exists():
            data = json.loads(idx_path.read_text(encoding="utf-8"))
            self.experiments = [Experiment(**e) for e in data]

    def _save_experiments(self):
        idx_path = self._experiments_dir() / "experiments.json"
        idx_path.write_text(json.dumps([asdict(e) for e in self.experiments], indent=2, default=str), encoding="utf-8")

    async def log(self, level: str, msg: str):
        await self.on_update("log", {"level": level, "message": f"[META] {msg}", "ts": datetime.now().isoformat()})

    async def _call_claude_cli(self, system: str, user: str) -> Optional[str]:
        """Call Claude via CLI (uses subscription)."""
        import os, shutil
        env = {**os.environ, "CLAUDECODE": ""}
        claude_cmd = shutil.which("claude") or "claude"
        full_prompt = f"SYSTEM INSTRUCTIONS:\n{system}\n\n---\n\nUSER REQUEST:\n{user}"
        try:
            proc = await asyncio.create_subprocess_exec(
                claude_cmd, "-p",
                "--model", self.cli_model,
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=env,
            )
            stdout, stderr = await proc.communicate(input=full_prompt.encode("utf-8"))
            if proc.returncode == 0 and stdout:
                return stdout.decode("utf-8").strip()
            await self.log("warn", f"CLI error: {stderr.decode()[:200]}")
            return None
        except Exception as e:
            await self.log("error", f"CLI call failed: {e}")
            return None

    def get_sandbox_bible(self, experiment: Optional[Experiment] = None) -> str:
        """Return BIBLE content — modified if an experiment is active, else original."""
        if experiment and "bible.md" in experiment.changes:
            return experiment.changes["bible.md"]
        return BIBLE_PATH.read_text(encoding="utf-8") if BIBLE_PATH.exists() else ""

    def get_sandbox_template(self, experiment: Optional[Experiment] = None) -> str:
        """Return design template — modified if experiment is active, else original."""
        template_path = DESIGNS_DIR / f"{self.design}.md"
        if experiment and f"{self.design}.md" in experiment.changes:
            return experiment.changes[f"{self.design}.md"]
        return template_path.read_text(encoding="utf-8") if template_path.exists() else ""

    async def should_experiment(self, history: List[Dict]) -> bool:
        """Every 3 iterations, check if we should try a structural change."""
        return len(history) >= 3 and len(history) % 3 == 0

    async def analyze_and_propose(self, history: List[Dict]) -> Optional[Experiment]:
        """Analyze recurring weaknesses and propose a structural change."""
        if len(history) < 3:
            return None

        recent = history[-3:]
        await self.log("info", f"Analyzing last {len(recent)} iterations for patterns...")

        # Find recurring weak criteria
        weakness_count: Dict[str, List[int]] = {}
        for entry in recent:
            scores = entry.get("scores", {})
            for criterion, score in scores.items():
                max_pts = RUBRIC.get(criterion, (10, ""))[0]
                ratio = score / max_pts if max_pts > 0 else 1
                if ratio < 0.6:
                    weakness_count.setdefault(criterion, []).append(score)

        if not weakness_count:
            await self.log("info", "No recurring weaknesses found — skipping experiment")
            return None

        # Sort by frequency * severity
        ranked = sorted(
            weakness_count.items(),
            key=lambda x: len(x[1]) * (1 - sum(x[1]) / (len(x[1]) * RUBRIC[x[0]][0])),
            reverse=True,
        )
        target = ranked[0][0]
        target_scores = ranked[0][1]
        target_desc = RUBRIC[target][1]
        await self.log("warn", f"Recurring weakness: {target} (scores: {target_scores}) — {target_desc}")

        # Ask Claude for a structural proposal
        bible = BIBLE_PATH.read_text(encoding="utf-8") if BIBLE_PATH.exists() else ""
        template = (DESIGNS_DIR / f"{self.design}.md").read_text(encoding="utf-8") if (DESIGNS_DIR / f"{self.design}.md").exists() else ""

        system = """You are a meta-analyst for a motion design video pipeline.
Your job: propose ONE structural change to fix a recurring quality issue.

You may:
- Modify a BIBLE rule (add, remove, or rewrite a specific rule)
- Modify the design template (change visual specs, animation configs, constraints)
- Suggest a pipeline change (e.g., "use AI images instead of SVG for heroes")
- Change the prompt strategy

Return ONLY valid JSON:
{
  "change_type": "bible_rule" | "design_template" | "pipeline" | "prompt",
  "description": "What you're changing and why (1-2 sentences)",
  "target_file": "bible.md" | "<design-name>.md",
  "search_text": "exact text to find in the file (20-50 chars)",
  "replace_text": "the replacement text",
  "expected_impact": "which criterion improves and estimated delta"
}

If proposing a pipeline change, set target_file to "pipeline" and put the instruction in replace_text."""

        # Collect aesthetic feedback from recent iterations
        aesthetic_issues = []
        for entry in recent:
            if entry.get("aesthetic_details"):
                aesthetic_issues.append(entry["aesthetic_details"])
            if entry.get("deep_issues"):
                aesthetic_issues.extend(entry["deep_issues"])

        user = f"""RECURRING WEAKNESS: {target} — {target_desc}
Recent scores for this criterion: {target_scores} (max: {RUBRIC[target][0]})

All recent iteration results:
{json.dumps([{k: v for k, v in e.items() if k in ('scores', 'total', 'pct', 'aesthetic', 'aesthetic_details')} for e in recent], indent=2)}

AESTHETIC FEEDBACK FROM RECENT ITERATIONS (from Claude Vision reviewing actual renders):
{chr(10).join(f'- {issue}' for issue in aesthetic_issues[:10]) if aesthetic_issues else 'No aesthetic feedback yet'}

CURRENT BIBLE (excerpt of relevant rules):
{bible[:4000]}

CURRENT DESIGN TEMPLATE:
{template[:3000]}

Consider BOTH the code score weakness AND the visual/aesthetic feedback above.
Propose ONE structural change to fix the most impactful issue."""

        try:
            text = await self._call_claude_cli(system, user, 2000)
            if not text:
                return None
            # Parse JSON from response
            if text.startswith("```"):
                text = text.split("```")[1]
                if text.startswith("json"):
                    text = text[4:]
            proposal = json.loads(text)
        except Exception as e:
            await self.log("error", f"Meta proposal failed: {e}")
            return None

        # Build experiment
        exp_id = f"exp-{len(self.experiments) + 1:03d}"
        changes = {}

        target_file = proposal.get("target_file", "")
        if target_file in ("bible.md", f"{self.design}.md") and proposal.get("search_text"):
            original = bible if target_file == "bible.md" else template
            if proposal["search_text"] in original:
                modified = original.replace(proposal["search_text"], proposal["replace_text"], 1)
                changes[target_file] = modified
            else:
                await self.log("warn", f"search_text not found in {target_file}, appending instead")
                changes[target_file] = original + f"\n\n## Auto-added rule\n{proposal['replace_text']}\n"
        elif proposal.get("change_type") == "pipeline":
            changes["pipeline_instruction"] = proposal.get("replace_text", "")

        experiment = Experiment(
            id=exp_id,
            description=proposal.get("description", ""),
            change_type=proposal.get("change_type", "unknown"),
            target_criterion=target,
            changes=changes,
            created_at=datetime.now().isoformat(),
        )

        await self.log("info", f"Experiment {exp_id}: {experiment.description}")
        return experiment

    async def start_experiment(self, experiment: Experiment, before_scores: List[int]):
        """Register an experiment with baseline scores."""
        experiment.before_scores = before_scores
        experiment.verdict = "testing"
        self.experiments.append(experiment)
        self._save_experiments()
        await self.on_update("experiment", {
            "id": experiment.id,
            "description": experiment.description,
            "status": "testing",
            "before_avg": experiment.avg_before(),
        })

    async def record_result(self, experiment: Experiment, score: int):
        """Record an iteration score during experiment testing."""
        experiment.after_scores.append(score)
        self._save_experiments()

    async def decide(self, experiment: Experiment) -> bool:
        """Auto-accept if improvement > 5%, auto-reject if regression."""
        delta = experiment.delta_pct()

        if delta >= 5:
            experiment.verdict = "accepted"
            await self.log("info", f"EXPERIMENT ACCEPTED: {experiment.id} — {delta:+.1f}% improvement")
            await self._apply_experiment(experiment)
        elif delta <= -2:
            experiment.verdict = "rejected"
            await self.log("warn", f"EXPERIMENT REJECTED: {experiment.id} — {delta:+.1f}% regression")
        else:
            experiment.verdict = "inconclusive"
            await self.log("info", f"EXPERIMENT INCONCLUSIVE: {experiment.id} — {delta:+.1f}% (within noise)")

        self._save_experiments()
        await self.on_update("experiment", {
            "id": experiment.id,
            "description": experiment.description,
            "status": experiment.verdict,
            "before_avg": experiment.avg_before(),
            "after_avg": experiment.avg_after(),
            "delta_pct": round(delta, 1),
        })
        return experiment.verdict == "accepted"

    async def _apply_experiment(self, experiment: Experiment):
        """Apply accepted experiment changes to real files."""
        for filename, content in experiment.changes.items():
            if filename == "bible.md":
                BIBLE_PATH.write_text(content, encoding="utf-8")
                await self.log("info", f"Applied BIBLE modification from {experiment.id}")
            elif filename == f"{self.design}.md":
                (DESIGNS_DIR / filename).write_text(content, encoding="utf-8")
                await self.log("info", f"Applied design template modification from {experiment.id}")
            elif filename == "pipeline_instruction":
                await self.log("info", f"Pipeline change noted: {content}")

    def get_active_experiment(self) -> Optional[Experiment]:
        """Return the currently testing experiment, if any."""
        for exp in reversed(self.experiments):
            if exp.verdict == "testing":
                return exp
        return None

    def get_all_experiments(self) -> List[Dict]:
        return [asdict(e) for e in self.experiments]
