from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.core.jwt import get_optional_current_user
from app.core.security import repository_access, security_bearer, verify_api_token, verify_repository_write
from app.db.models import BenchmarkRun, PullRequest, Repository, User
from app.db.session import get_db
from app.services.benchmark_service import BENCHMARK_METHOD, measure_pull_request

router = APIRouter(tags=["Benchmarks & Performance"], dependencies=[Depends(verify_api_token)])


def latest_run(db: Session, pr: PullRequest):
    return db.query(BenchmarkRun).filter(
        BenchmarkRun.pr_id == pr.id,
        BenchmarkRun.commit_sha == pr.head_sha,
        BenchmarkRun.benchmark_details["method"].as_string() == BENCHMARK_METHOD,
    ).order_by(BenchmarkRun.id.desc()).first()


def serialize_benchmark(run: BenchmarkRun) -> dict:
    return {
        "id": run.id,
        "pr_id": run.pr_id,
        "base_sha": run.benchmark_details["base_sha"],
        "commit_sha": run.commit_sha,
        "method": BENCHMARK_METHOD,
        "status": run.status,
        "base_latency_ms": run.base_latency_ms,
        "pr_latency_ms": run.pr_latency_ms,
        "latency_change_pct": run.latency_change_pct,
        "base_memory_mb": run.base_memory_mb,
        "pr_memory_mb": run.pr_memory_mb,
        "memory_change_pct": run.memory_change_pct,
        "test_cases_count": run.test_cases_count,
        "regression_detected": run.regression_detected,
        "summary_verdict": run.summary_verdict,
        "suites": run.benchmark_details["suites"],
        "created_at": run.created_at.isoformat() if run.created_at else None,
    }


@router.get("/pulls/{pr_id}/benchmarks")
def get_pr_benchmarks(pr_id: int, db: Session = Depends(get_db), access=Depends(repository_access)):
    pr = db.query(PullRequest).join(PullRequest.repository).filter(PullRequest.id == pr_id, access).first()
    if not pr:
        raise HTTPException(404, "Pull request not found.")
    run = latest_run(db, pr)
    return serialize_benchmark(run) if run else None


@router.post("/pulls/{pr_id}/benchmarks/run")
def run_pr_benchmark(
    pr_id: int, db: Session = Depends(get_db), current_user: Optional[User] = Depends(get_optional_current_user),
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_bearer),
    access=Depends(repository_access),
) -> dict:
    pr = db.query(PullRequest).join(PullRequest.repository).filter(PullRequest.id == pr_id, access).first()
    if not pr:
        raise HTTPException(404, "Pull request not found.")
    verify_repository_write(pr.repository, current_user, credentials)
    data = measure_pull_request(pr)
    db.refresh(pr)
    if pr.head_sha != data["head_sha"]:
        raise HTTPException(409, "The saved PR head changed during the benchmark. Run it again.")
    run = BenchmarkRun(
        pr_id=pr.id,
        commit_sha=data.pop("head_sha"),
        benchmark_details={"method": BENCHMARK_METHOD, "base_sha": data.pop("base_sha"), "suites": data.pop("suites")},
        **data,
    )
    db.add(run)
    db.commit()
    return serialize_benchmark(run)


@router.get("/repos/{repo_id}/benchmarks/trends")
def get_repository_benchmark_trends(
    repo_id: int, db: Session = Depends(get_db), access=Depends(repository_access),
) -> dict:
    repo = db.query(Repository).filter(Repository.id == repo_id, access).first()
    if not repo:
        raise HTTPException(404, "Repository not found.")
    prs = db.query(PullRequest).filter_by(repo_id=repo.id).order_by(PullRequest.created_at).all()
    points = []
    for pr in prs:
        run = latest_run(db, pr)
        if run:
            points.append({
                "pr_id": pr.id,
                "pr_number": pr.pr_number,
                "title": pr.title,
                "base_latency_ms": run.base_latency_ms,
                "pr_latency_ms": run.pr_latency_ms,
                "latency_change_pct": run.latency_change_pct,
                "base_memory_mb": run.base_memory_mb,
                "pr_memory_mb": run.pr_memory_mb,
                "memory_change_pct": run.memory_change_pct,
                "verdict": run.summary_verdict,
                "date": run.created_at.strftime("%Y-%m-%d") if run.created_at else "N/A",
            })
    return {
        "repo_id": repo.id,
        "repo_name": repo.full_name,
        "total_benchmarked_prs": len(points),
        "benchmark_trends": points,
    }
