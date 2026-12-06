from contextlib import contextmanager

from app.core.config import settings
from app.core.jwt import create_access_token
from app.db.models import Finding, PullRequest, Repository, ReviewRun, User
from app.mcp import resources, tools
from app.services.rag.indexer import rag_indexer


def test_other_account_cannot_read_repository_review_or_derivatives(client, db_session, monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    owner = User(github_id=411, username="isolation-owner")
    other = User(github_id=412, username="isolation-viewer")
    repo = Repository(full_name="isolated/settings", user=owner)
    finding = Finding(file_path="private.py", rule_id="BUG002", message="Confidential scope marker", severity="low")
    review = ReviewRun(commit_sha="a" * 40, status="completed", findings=[finding])
    pr = PullRequest(repository=repo, pr_number=8, head_sha="a" * 40, title="Private review", reviews=[review])
    db_session.add_all([pr, other])
    db_session.commit()
    rag_indexer.index_review_findings(review.id, db_session)

    @contextmanager
    def test_session():
        yield db_session

    monkeypatch.setattr(tools, "get_session", test_session)
    monkeypatch.setattr(resources, "get_session", test_session)
    auth = lambda user: {"Authorization": "Bearer " + create_access_token({"sub": str(user.id)})}
    owner_headers, other_headers = auth(owner), auth(other)

    for suffix in (
        f"repos/{repo.id}", f"repos/{repo.id}/pulls", f"repos/{repo.id}/stats", f"analytics/repos/{repo.id}/trends",
        f"repos/{repo.id}/benchmarks/trends", f"pulls/{pr.id}", f"pulls/{pr.id}/auto-merge", f"pulls/{pr.id}/benchmarks",
    ):
        assert client.get(f"/api/v1/{suffix}", headers=other_headers).status_code == 404
        assert client.get(f"/api/v1/{suffix}").status_code == 404
        assert client.get(f"/api/v1/{suffix}", headers=owner_headers).status_code == 200

    assert client.get("/api/v1/findings", headers=other_headers).json() == []
    assert client.get("/api/v1/analytics/overview", headers=other_headers).json()["total_findings"] == 0
    query = {"query": "Confidential scope marker", "collection_type": "history", "repo_id": repo.id}
    for headers, expected in [(other_headers, False), (owner_headers, True)]:
        response = client.post("/api/v1/rag/query", headers=headers, json=query)
        history = response.json()["results"]["historical_findings"]
        assert any("Confidential scope marker" in match["document"] for match in history) is expected
        response = client.post("/api/v1/mcp/execute", headers=headers, json={
            "tool_name": "get_pr_findings", "arguments": {"pr_id": pr.id},
        })
        assert ("Private review" in response.text) is expected
        response = client.get("/api/v1/mcp/read-resource", headers=headers, params={"uri": f"coderefactor://prs/{pr.id}"})
        assert ("Private review" in response.text) is expected
