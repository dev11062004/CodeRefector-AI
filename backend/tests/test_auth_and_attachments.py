from io import BytesIO
from urllib.parse import parse_qs, urlsplit

import httpx
import pytest
from PIL import Image

from app.core.config import DEMO_REPO, settings
from app.core.jwt import create_access_token
from app.db.models import PullRequest, Repository, User
from app.services.github_service import github_for_repository


def auth_for(user):
    return {"Authorization": f"Bearer {create_access_token({'sub': str(user.id)})}"}


@pytest.fixture
def owned_pr(db_session):
    user = User(github_id=101, username="reviewer")
    other = User(github_id=102, username="another-reviewer")
    pr = PullRequest(pr_number=1, head_sha="a" * 40)
    repo = Repository(full_name="example/project", user=user, pull_requests=[pr])
    db_session.add_all([repo, other])
    db_session.commit()
    return pr.id, auth_for(user), auth_for(other)


def image_bytes(format="PNG", color="red", size=(16, 12)):
    with Image.new("RGB", size, color) as image, BytesIO() as buffer:
        image.save(buffer, format=format)
        return buffer.getvalue()


def test_github_unavailable_requires_both_credentials_and_hosted_callback(client, monkeypatch):
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "GITHUB_CLIENT_ID", "client-id")
    monkeypatch.setattr(settings, "GITHUB_CLIENT_SECRET", "")
    monkeypatch.setattr(settings, "GITHUB_OAUTH_CALLBACK_URL", "")
    assert client.get("/api/v1/auth/github/url").json() == {"configured": False, "url": None}
    monkeypatch.setattr(settings, "GITHUB_CLIENT_SECRET", "client-secret")
    assert client.get("/api/v1/auth/github/url").json()["configured"] is False


def test_github_oauth_redirect_state_and_profile(client, monkeypatch):
    api_origin = "https://api.example.test"
    callback = f"{api_origin}/api/v1/auth/github/callback"
    monkeypatch.setattr(settings, "ENVIRONMENT", "production")
    monkeypatch.setattr(settings, "GITHUB_CLIENT_ID", "client-id")
    monkeypatch.setattr(settings, "GITHUB_CLIENT_SECRET", "client-secret")
    monkeypatch.setattr(settings, "GITHUB_OAUTH_CALLBACK_URL", callback)
    monkeypatch.setattr(settings, "FRONTEND_URL", "https://app.example.test/")
    calls = []

    def github(request):
        calls.append(request.url.path)
        if request.url.path == "/login/oauth/access_token":
            assert callback.encode() in request.content
            return httpx.Response(200, json={"access_token": "fixture-token"})
        assert request.headers["authorization"] == "Bearer fixture-token"
        return httpx.Response(200, json={"id": 500, "login": "oauth-reviewer", "name": "Reviewer"})

    async_client = httpx.AsyncClient
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kwargs: async_client(transport=httpx.MockTransport(github), **kwargs))

    start = client.get(f"{api_origin}/api/v1/auth/github/url").json()
    assert start == {"configured": True, "url": f"{api_origin}/api/v1/auth/github/start"}
    redirect = client.get(start["url"], follow_redirects=False)
    assert "HttpOnly" in redirect.headers["set-cookie"]
    assert "Secure" in redirect.headers["set-cookie"]
    params = parse_qs(urlsplit(redirect.headers["location"]).query)
    assert params["redirect_uri"] == [callback]

    invalid = client.get(callback, params={"state": "wrong", "code": "fixture"}, follow_redirects=False)
    assert invalid.headers["location"] == "https://app.example.test/#auth_error=invalid_state"
    assert calls == []

    retry = client.get(start["url"], follow_redirects=False)
    state = parse_qs(urlsplit(retry.headers["location"]).query)["state"][0]
    cancel = client.get(callback, params={"state": state, "error": "access_denied"}, follow_redirects=False)
    assert cancel.headers["location"].endswith("#auth_error=denied")
    assert calls == []

    retry = client.get(start["url"], follow_redirects=False)
    state = parse_qs(urlsplit(retry.headers["location"]).query)["state"][0]
    success = client.get(callback, params={"state": state, "code": "fixture"}, follow_redirects=False)
    fragment = parse_qs(urlsplit(success.headers["location"]).fragment)
    auth = {"Authorization": f"Bearer {fragment['auth_token'][0]}"}
    assert client.get("/api/v1/auth/me", headers=auth).json()["username"] == "oauth-reviewer"
    assert calls == ["/login/oauth/access_token", "/user"]
    assert "Max-Age=0" in success.headers["set-cookie"]


def test_demo_reuses_sample_and_does_not_inherit_github_token(client, db_session, monkeypatch):
    monkeypatch.setattr(settings, "GITHUB_TOKEN", "server-only-fixture-token")
    legacy = User(github_id=999999, username="demo-developer", github_access_token="stored-fixture-token")
    db_session.add(legacy)
    db_session.commit()
    first = client.post("/api/v1/auth/demo-login").json()
    second = client.post("/api/v1/auth/demo-login").json()
    assert first["user"]["id"] == second["user"]["id"] == legacy.id
    assert first["user"]["has_github_token"] is False
    db_session.refresh(legacy)
    assert legacy.github_access_token is None
    headers = {"Authorization": f"Bearer {first['access_token']}"}
    repos = client.get("/api/v1/repos", headers=headers).json()
    assert [repo["full_name"] for repo in repos] == [DEMO_REPO]
    assert client.get("/api/v1/auth/user-repos", headers=headers).json() == []
    assert client.post("/api/v1/auth/track-repo", headers=headers, json={"full_name": "owner/repo"}).status_code == 403
    pr_id = client.get(f"/api/v1/repos/{repos[0]['id']}/pulls", headers=headers).json()[0]["id"]
    assert client.post(f"/api/v1/pulls/{pr_id}/re-review", headers=headers).status_code == 403
    assert client.post(f"/api/v1/pulls/{pr_id}/force-merge", headers=headers).status_code == 403
    assert client.get(f"/api/v1/pulls/{pr_id}/attachments", headers=headers).status_code == 404


def test_repository_tracking_uses_the_current_github_account(client, db_session, monkeypatch):
    user = User(github_id=41, username="first-reviewer", github_access_token="first-fixture-token")
    other = User(github_id=42, username="second-reviewer", github_access_token="second-fixture-token")
    db_session.add_all([user, other])
    db_session.commit()
    tokens = []

    def github(request):
        assert request.url.path == "/repos/fixture/project"
        tokens.append(request.headers["authorization"])
        return httpx.Response(200, json={"id": 321, "full_name": "Fixture/Project", "default_branch": "develop"})

    async_client = httpx.AsyncClient
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kwargs: async_client(transport=httpx.MockTransport(github), **kwargs))
    path = "/api/v1/auth/track-repo"
    payload = {"full_name": "fixture/project", "auto_install_webhook": False}
    assert client.post(path, headers=auth_for(user), json=payload).status_code == 200
    assert client.post(path, headers=auth_for(other), json=payload).status_code == 409
    assert tokens == ["Bearer first-fixture-token", "Bearer second-fixture-token"]
    repo = db_session.query(Repository).filter_by(github_repo_id=321).one()
    assert repo.user_id == user.id and repo.default_branch == "develop"
    assert github_for_repository(repo).token == "first-fixture-token"
    assert client.post(f"/api/v1/repos/{repo.id}/sync", headers=auth_for(other)).status_code == 403


@pytest.mark.parametrize(("format", "media_type"), [("PNG", "image/png"), ("JPEG", "image/jpeg"), ("WEBP", "image/webp")])
def test_attachment_round_trip_and_access_control(client, owned_pr, format, media_type):
    pr_id, owner, other = owned_pr
    path = f"/api/v1/pulls/{pr_id}/attachments"
    assert client.get(f"/api/v1/pulls/{pr_id}", headers=owner).json()["can_manage_attachments"] is True
    assert client.get(path).status_code == 401
    assert client.get(path, headers=other).status_code == 404
    headers = {**owner, "Content-Type": media_type, "X-Image-Filename": "settings%20caf%C3%A9.png"}
    assert client.post(path, headers={**headers, **other}, content=image_bytes(format)).status_code == 404
    upload = client.post(path, headers=headers, content=image_bytes(format))
    assert upload.status_code == 201
    metadata = upload.json()
    assert metadata["filename"] == "settings café.png"
    assert client.post(path, headers=headers, content=image_bytes(format)).json() == metadata
    assert client.get(path, headers=owner).json() == [metadata]

    file_path = f"{path}/{metadata['id']}"
    assert client.get(file_path, headers=other).status_code == 404
    assert client.delete(file_path, headers=other).status_code == 404
    preview = client.get(file_path, headers=owner)
    assert preview.headers["content-type"] == media_type
    assert preview.headers["cache-control"] == "private, no-store"
    with Image.open(BytesIO(preview.content)) as decoded:
        assert decoded.size == (16, 12)
        assert decoded.format == format
    assert client.delete(file_path, headers=owner).status_code == 204
    assert client.get(path, headers=owner).json() == []


def test_invalid_images_and_attachment_limit(client, owned_pr):
    pr_id, owner, _ = owned_pr
    path = f"/api/v1/pulls/{pr_id}/attachments"
    headers = {**owner, "Content-Type": "image/png"}
    assert client.post(path, headers=headers, content=b"").status_code == 400
    assert client.post(path, headers=headers, content=b"x" * (5 * 1024 * 1024 + 1)).status_code == 413
    assert client.post(path, headers=headers, content=image_bytes("JPEG")).status_code == 415
    assert client.post(path, headers=headers, content=image_bytes()[:40]).status_code == 415
    assert client.post(path, headers=headers, content=image_bytes(size=(4001, 4000))).status_code == 413
    for shade in range(8):
        assert client.post(path, headers=headers, content=image_bytes(color=(shade, 0, 0))).status_code == 201
    assert client.post(path, headers=headers, content=image_bytes(color="green")).status_code == 409
