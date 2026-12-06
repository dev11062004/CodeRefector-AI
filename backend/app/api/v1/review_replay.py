from dataclasses import dataclass
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.config import DEMO_USERNAME
from app.core.jwt import get_current_user
from app.db.models import Finding, PullRequest, ReviewRun, User
from app.db.session import get_db
from app.services.review_replay import Observation, compare_findings

router = APIRouter(tags=["Review Replay"])


@dataclass(frozen=True)
class Run:
    id: int
    commit_sha: str
    completed_at: datetime | None = None


def select_runs(runs: list[Run], before_id: int | None, after_id: int | None) -> tuple[Run, Run] | None:
    if before_id is None and after_id is None:
        if len(runs) < 2:
            return None
        latest = runs[0]
        baseline = next((run for run in runs[1:] if run.commit_sha != latest.commit_sha), runs[1])
        return baseline, latest

    by_id = {run.id: run for run in runs}
    if before_id is None or after_id is None or before_id >= after_id or before_id not in by_id or after_id not in by_id:
        raise HTTPException(status_code=422, detail="Select two completed reviews in chronological order.")
    return by_id[before_id], by_id[after_id]


def replay(
    runs: list[Run], pair: tuple[Run, Run] | None, head_sha: str, observations: dict[int, list[Observation]],
):
    comparison = None
    if pair:
        before, after = pair
        same_commit = before.commit_sha == after.commit_sha
        comparison = {
            "before_id": before.id,
            "after_id": after.id,
            "same_commit": same_commit,
            "is_current_head": after.commit_sha == head_sha,
            "changes": compare_findings(observations[before.id], observations[after.id], same_commit=same_commit),
        }
    return {"runs": runs, "comparison": comparison}


@router.get("/pulls/{pr_id}/review-replay")
def replay_pull_request(
    pr_id: int,
    before_id: int | None = None,
    after_id: int | None = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pr = db.get(PullRequest, pr_id)
    if not pr or pr.repository.user_id != user.id or user.username == DEMO_USERNAME:
        raise HTTPException(status_code=404, detail="Review Replay is available to the account tracking this repository.")
    reviews = (
        db.query(ReviewRun.id, ReviewRun.commit_sha, ReviewRun.completed_at)
        .filter_by(pr_id=pr_id, status="completed")
        .order_by(ReviewRun.id.desc())
        .limit(30)
        .all()
    )
    runs = [Run(*review) for review in reviews]
    pair = select_runs(runs, before_id, after_id)
    observations = {}
    if pair:
        observations = {run.id: [] for run in pair}
        findings = db.query(
            Finding.review_run_id, Finding.rule_id, Finding.file_path, Finding.line_number,
            Finding.severity, Finding.message,
        ).filter(Finding.review_run_id.in_(observations)).all()
        for run_id, *fields in findings:
            observations[run_id].append(Observation(*fields))
    return replay(runs, pair, pr.head_sha, observations)


# Synthetic observations for a settings-page refactor. The public route reads no repository data.
SAMPLE_HEAD = "98bc7a6" * 5 + "98bc7"
SAMPLE_RUNS = [Run(3, SAMPLE_HEAD), Run(2, SAMPLE_HEAD), Run(1, "1ae5d03" * 5 + "1ae5d")]
DEFAULT_OPTION = "Mutable default argument in load_settings()."
UNUSED_IMPORT = "Import 'json' is imported but never used."
BARE_EXCEPT = "Avoid bare except. Catch a specific exception."
COMPLEXITY = "Function 'save_preferences' exceeds the cyclomatic complexity threshold."
SAMPLE_OBSERVATIONS = {
    1: [
        Observation("BUG002", "settings.py", 18, "medium", DEFAULT_OPTION),
        Observation("PERF002", "settings.py", 36, "low", UNUSED_IMPORT),
        Observation("BUG001", "settings.py", 44, "medium", BARE_EXCEPT),
        Observation("BUG001", "settings.py", 71, "medium", BARE_EXCEPT),
    ],
    2: [
        Observation("BUG002", "settings.py", 27, "medium", DEFAULT_OPTION),
        Observation("BUG001", "settings.py", 62, "medium", BARE_EXCEPT),
        Observation("BUG001", "settings.py", 85, "medium", BARE_EXCEPT),
        Observation("PERF001", "settings.py", 92, "high", COMPLEXITY),
    ],
    3: [
        Observation("BUG002", "settings.py", 27, "medium", DEFAULT_OPTION),
        Observation("BUG001", "settings.py", 62, "medium", BARE_EXCEPT),
        Observation("BUG001", "settings.py", 85, "medium", BARE_EXCEPT),
        Observation("PERF001", "settings.py", 92, "medium", COMPLEXITY),
    ],
}


@router.get("/review-replay/sample")
def replay_sample(before_id: int | None = None, after_id: int | None = None):
    pair = select_runs(SAMPLE_RUNS, before_id, after_id)
    return replay(SAMPLE_RUNS, pair, SAMPLE_RUNS[0].commit_sha, SAMPLE_OBSERVATIONS)
