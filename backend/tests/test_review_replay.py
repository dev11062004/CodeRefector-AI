import pytest

from app.core.jwt import create_access_token
from app.db.models import Finding, PullRequest, Repository, ReviewRun, User
from app.services.review_replay import Observation, compare_findings


def observation(line, severity="medium", *, message="Review this argument", path="settings.py"):
    return Observation("BUG002", path, line, severity, message)


def test_moves_and_severity_changes_preserve_identity_across_commits():
    original = observation(12)
    moved = observation(28, "high", message="Review  this\nargument")
    result = compare_findings([original], [moved], same_commit=False)
    assert [(change.status, change.before, change.after) for change in result] == [
        ("retained", [original], [moved]),
    ]


def test_duplicate_matches_keep_all_evidence_and_do_not_pair_by_line_order():
    before = [observation(10), observation(20)]
    after = [observation(20), observation(30)]
    result = compare_findings(before, after, same_commit=False)
    assert len(result) == 1
    assert result[0].status == "ambiguous"
    assert result[0].before == before
    assert result[0].after == after
    assert result == compare_findings(before[::-1], after[::-1], same_commit=False)


def test_same_commit_rerun_uses_location_and_keeps_one_sided_observations():
    before = [observation(10), observation(20)]
    after = [observation(20, "low"), observation(30)]
    result = compare_findings(before, after, same_commit=True)
    assert [(item.status, item.before, item.after) for item in result] == [
        ("absent", [before[0]], []), ("retained", [before[1]], [after[0]]), ("introduced", [], [after[1]]),
    ]


def test_sample_has_four_change_types_and_same_commit_comparison(client):
    endpoint = "/api/v1/review-replay/sample"
    default = client.get(endpoint).json()["comparison"]
    assert (default["before_id"], default["after_id"], default["same_commit"]) == (1, 3, False)
    assert {item["status"] for item in default["changes"]} == {"introduced", "absent", "retained", "ambiguous"}
    rerun = client.get(endpoint, params={"before_id": 2, "after_id": 3}).json()["comparison"]
    assert rerun["same_commit"]
    assert {item["status"] for item in rerun["changes"]} == {"retained"}
    assert any(change["before"][0]["severity"] != change["after"][0]["severity"] for change in rerun["changes"])


@pytest.mark.parametrize("params", [{"before_id": 9, "after_id": 3}, {"before_id": 2}, {"before_id": 3, "after_id": 2}])
def test_sample_rejects_invalid_pairs(client, params):
    assert client.get("/api/v1/review-replay/sample", params=params).status_code == 422


def test_real_pr_replay_checks_owner_and_completed_runs(client, db_session):
    owner = User(github_id=1101, username="replay-owner")
    outsider = User(github_id=1102, username="replay-outsider")
    repo = Repository(full_name="fixture/replay", user=owner)
    old = ReviewRun(commit_sha="a" * 40, status="completed", findings=[
        Finding(rule_id="BUG002", file_path="settings.py", line_number=19, severity="medium", message="Mutable argument."),
    ])
    new = ReviewRun(commit_sha="b" * 40, status="completed")
    failed = ReviewRun(commit_sha="c" * 40, status="failed")
    first = PullRequest(pr_number=1, repository=repo, head_sha=failed.commit_sha, reviews=[old, new, failed])
    unrelated = ReviewRun(commit_sha="d" * 40, status="completed")
    second = PullRequest(pr_number=2, repository=repo, head_sha=unrelated.commit_sha, reviews=[unrelated])
    db_session.add_all([first, second, outsider])
    db_session.commit()

    def auth(user):
        return {"Authorization": "Bearer " + create_access_token({"sub": str(user.id)})}

    endpoint = f"/api/v1/pulls/{first.id}/review-replay"
    assert client.get(endpoint).status_code == 401
    assert client.get(endpoint, headers=auth(outsider)).status_code == 404
    response = client.get(endpoint, headers=auth(owner))
    assert response.status_code == 200
    payload = response.json()
    assert [item["id"] for item in payload["runs"]] == [new.id, old.id]
    assert payload["comparison"]["is_current_head"] is False
    assert payload["comparison"]["changes"][0]["status"] == "absent"
    for other_run in (failed, unrelated):
        assert client.get(endpoint, headers=auth(owner), params={"before_id": old.id, "after_id": other_run.id}).status_code == 422
    empty = client.get(f"/api/v1/pulls/{second.id}/review-replay", headers=auth(owner)).json()
    assert empty["comparison"] is None
