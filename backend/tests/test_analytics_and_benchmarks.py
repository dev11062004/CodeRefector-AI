import httpx
from app.db.models import Repository, PullRequest, ReviewRun, Finding, BenchmarkRun


def test_analytics_overview_empty(client):
    response = client.get("/api/v1/analytics/overview")
    assert response.status_code == 200
    data = response.json()
    assert "total_repositories" in data
    assert "health_score" in data


def test_analytics_repo_trends(client, db_session):
    # Setup test repo, PR, review, and findings
    repo = Repository(full_name="org/trend-test-repo", default_branch="main")
    db_session.add(repo)
    db_session.commit()
    db_session.refresh(repo)

    pr1 = PullRequest(
        repo_id=repo.id,
        pr_number=101,
        title="Add auth middleware",
        author="alice",
        head_sha="sha111",
        base_sha="main",
        status="open"
    )
    db_session.add(pr1)
    db_session.commit()
    db_session.refresh(pr1)

    review1 = ReviewRun(pr_id=pr1.id, commit_sha="sha111", status="completed")
    db_session.add(review1)
    db_session.commit()
    db_session.refresh(review1)

    finding1 = Finding(
        review_run_id=review1.id,
        file_path="app/auth.py",
        line_number=12,
        rule_id="SEC001",
        severity="critical",
        category="security",
        message="Dynamic execution detected."
    )
    db_session.add(finding1)
    db_session.commit()

    response = client.get(f"/api/v1/analytics/repos/{repo.id}/trends")
    assert response.status_code == 200
    data = response.json()
    assert data["repo_id"] == repo.id
    assert data["total_prs"] == 1
    assert data["total_findings"] == 1
    assert data["health_score"]["score"] < 100
    assert len(data["trends"]) == 1
    assert data["trends"][0]["critical"] == 1


def test_benchmarks_lifecycle(client, db_session, monkeypatch):
    repo = Repository(full_name="org/perf-test-repo", default_branch="main")
    db_session.add(repo)
    db_session.commit()
    db_session.refresh(repo)

    pr = PullRequest(
        repo_id=repo.id,
        pr_number=202,
        title="Optimize AST parser",
        author="bob",
        head_sha="b" * 40,
        base_sha="a" * 40,
        status="open"
    )
    db_session.add(pr)
    db_session.commit()
    db_session.refresh(pr)

    db_session.add(BenchmarkRun(pr_id=pr.id, commit_sha=pr.head_sha, benchmark_details={"suites": []}))
    db_session.commit()
    original_client = httpx.Client
    refs = []

    def github(request):
        if request.url.path.endswith("/files"):
            return httpx.Response(200, json=[{"status": "modified", "filename": "settings.py"}])
        if request.url.path.endswith("/contents/settings.py"):
            ref = request.url.params["ref"]
            refs.append(ref)
            # The extra code deliberately would raise if it were executed.
            text = "x = 1\n" if ref.startswith("a") else "raise RuntimeError('not executed')\n" + "x = 1\n" * 900
            return httpx.Response(200, text=text)
        return httpx.Response(200, json={
            "base": {"sha": "a" * 40, "repo": {"full_name": repo.full_name}},
            "head": {"sha": "b" * 40, "repo": {"full_name": repo.full_name}},
        })

    monkeypatch.setattr(httpx, "Client", lambda **kwargs: original_client(transport=httpx.MockTransport(github), **kwargs))
    res = client.get(f"/api/v1/pulls/{pr.id}/benchmarks")
    assert res.status_code == 200
    assert res.json() is None
    assert refs == []

    # 2. Run new benchmark on demand
    run_res = client.post(f"/api/v1/pulls/{pr.id}/benchmarks/run")
    assert run_res.status_code == 200
    run_data = run_res.json()
    assert run_data["status"] == "completed"
    assert run_data["base_sha"] == "a" * 40
    assert run_data["commit_sha"] == "b" * 40
    assert sorted(refs) == ["a" * 40, "b" * 40]
    assert run_data["regression_detected"] is True
    assert run_data["pr_latency_ms"] > run_data["base_latency_ms"]
    assert run_data["pr_memory_mb"] > run_data["base_memory_mb"]
    assert client.get(f"/api/v1/pulls/{pr.id}/benchmarks").json() == run_data

    # 3. Get repository benchmark trends
    trend_res = client.get(f"/api/v1/repos/{repo.id}/benchmarks/trends")
    assert trend_res.status_code == 200
    trend_data = trend_res.json()
    assert trend_data["repo_id"] == repo.id
    assert len(trend_data["benchmark_trends"]) >= 1
