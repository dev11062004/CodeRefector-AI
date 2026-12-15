import hmac
import logging
import re
import secrets
from typing import Any, Dict, List
from urllib.parse import urlencode, urlsplit
import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.config import DEMO_REPO, DEMO_USERNAME, settings
from app.core.jwt import create_access_token, get_current_user
from app.db.session import get_db
from app.db.models import User, Repository, PullRequest, ReviewRun

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def oauth_callback_url() -> str | None:
    credentials = (settings.GITHUB_CLIENT_ID, settings.GITHUB_CLIENT_SECRET)
    if any(not value.strip() or value.startswith("your_") for value in credentials):
        return None
    callback = settings.GITHUB_OAUTH_CALLBACK_URL.strip()
    if not callback and settings.ENVIRONMENT == "development":
        return f"http://localhost:{settings.PORT}/api/v1/auth/github/callback"
    callback_parts = urlsplit(callback)
    frontend_parts = urlsplit(settings.FRONTEND_URL)
    if (not callback_parts.netloc or callback_parts.username or callback_parts.query or callback_parts.fragment
            or callback_parts.path != "/api/v1/auth/github/callback"):
        return None
    if settings.ENVIRONMENT != "development" and (
        callback_parts.scheme != "https" or frontend_parts.scheme != "https" or not frontend_parts.netloc
    ):
        return None
    return callback if callback_parts.scheme in {"http", "https"} else None


def state_cookie(callback: str) -> str:
    return "__Host-github_oauth_state" if callback.startswith("https://") else "github_oauth_state"


def oauth_result(callback: str, **result: str) -> RedirectResponse:
    url = f"{settings.FRONTEND_URL.rstrip('/')}/#{urlencode(result)}"
    response = RedirectResponse(url, headers={"Cache-Control": "no-store", "Referrer-Policy": "no-referrer"})
    response.delete_cookie(state_cookie(callback), secure=callback.startswith("https://"), httponly=True)
    return response


class TrackRepoPayload(BaseModel):
    full_name: str
    auto_install_webhook: bool = True


@router.get("/github/url")
def get_github_oauth_url() -> Dict[str, Any]:
    """Get the GitHub OAuth authorization URL."""
    callback = oauth_callback_url()
    if callback is None:
        return {"configured": False, "url": None}
    url = callback.rsplit("/", 1)[0] + "/start"
    return {"configured": True, "url": url}


@router.get("/github/start")
def start_github_oauth() -> RedirectResponse:
    callback = oauth_callback_url()
    if callback is None:
        raise HTTPException(status_code=503, detail="GitHub sign-in is currently unavailable.")
    state = secrets.token_urlsafe(32)
    params = urlencode({
        "client_id": settings.GITHUB_CLIENT_ID,
        "scope": "read:user repo admin:repo_hook",
        "redirect_uri": callback,
        "state": state,
    })
    response = RedirectResponse(
        f"https://github.com/login/oauth/authorize?{params}", headers={"Cache-Control": "no-store"}
    )
    response.set_cookie(state_cookie(callback), state, max_age=600, httponly=True, secure=callback.startswith("https://"))
    return response


@router.get("/github/callback")
async def github_oauth_callback(
    request: Request,
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
    db: Session = Depends(get_db),
) -> RedirectResponse:
    callback = oauth_callback_url()
    if callback is None:
        raise HTTPException(status_code=503, detail="GitHub sign-in is currently unavailable.")
    expected_state = request.cookies.get(state_cookie(callback))
    if not state or not expected_state or not hmac.compare_digest(state.encode(), expected_state.encode()):
        return oauth_result(callback, auth_error="invalid_state")
    if error or not code:
        return oauth_result(callback, auth_error="denied" if error == "access_denied" else "github_failed")

    # 1. Exchange code for access token
    token_url = "https://github.com/login/oauth/access_token"
    token_payload = {
        "client_id": settings.GITHUB_CLIENT_ID,
        "client_secret": settings.GITHUB_CLIENT_SECRET,
        "code": code,
        "redirect_uri": callback,
    }
    headers = {"Accept": "application/json"}

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            token_res = await client.post(token_url, json=token_payload, headers=headers)
            token_res.raise_for_status()
            access_token = token_res.json()["access_token"]
            user_res = await client.get(
                "https://api.github.com/user",
                headers={"Authorization": f"Bearer {access_token}", "User-Agent": "CodeRefactor-AI"},
            )
            user_res.raise_for_status()
            gh_user = user_res.json()
            github_id = int(gh_user["id"])
            username = gh_user["login"]
    except (httpx.HTTPError, ValueError, TypeError, KeyError):
        logger.warning("GitHub OAuth token or profile request failed")
        return oauth_result(callback, auth_error="github_failed")

    if not isinstance(username, str) or username.lower() == DEMO_USERNAME:
        return oauth_result(callback, auth_error="github_failed")

    # 3. Upsert User in database
    name = gh_user.get("name")
    avatar_url = gh_user.get("avatar_url")

    user = db.query(User).filter(User.github_id == github_id).first()
    if user and user.username == DEMO_USERNAME:
        return oauth_result(callback, auth_error="github_failed")
    if not user:
        user = User(
            github_id=github_id,
            username=username,
            name=name,
            avatar_url=avatar_url,
            github_access_token=access_token,
        )
        db.add(user)
    else:
        user.username = username
        user.name = name
        user.avatar_url = avatar_url
        user.github_access_token = access_token

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        return oauth_result(callback, auth_error="github_failed")
    db.refresh(user)

    # 4. Issue JWT
    jwt_token = create_access_token({"sub": str(user.id), "username": user.username})

    # 5. Redirect back to frontend with token
    return oauth_result(callback, auth_token=jwt_token)


def demo_account(db: Session) -> User:
    user = db.query(User).filter(User.username == DEMO_USERNAME).first()
    if not user:
        user = User(
            github_id=-1,
            username=DEMO_USERNAME,
            name="Demo Developer",
            avatar_url="https://avatars.githubusercontent.com/u/9919?s=200&v=4",
        )
        db.add(user)
    user.github_id = -1
    user.github_access_token = None
    repo = db.query(Repository).filter(Repository.full_name == DEMO_REPO).first()
    if not repo:
        pr = PullRequest(
            pr_number=1, title="Improve the settings page", author=DEMO_USERNAME,
            head_sha="a" * 40, base_sha="b" * 40, auto_merge_enabled=False,
        )
        pr.reviews.append(ReviewRun(
            commit_sha=pr.head_sha, status="completed",
            ai_summary="This sample review shows how CodeRefactor AI records its analysis on a pull request.",
        ))
        db.add(Repository(full_name=DEMO_REPO, user=user, auto_merge_default=False, pull_requests=[pr]))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        # Another sign-in can create the shared workspace at the same time.
        user = db.query(User).filter(User.username == DEMO_USERNAME).first()
        if not user or not db.query(Repository.id).filter_by(full_name=DEMO_REPO, user_id=user.id).first():
            raise
    return user


@router.post("/demo-login")
def demo_login(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """Sign in to a shared sample workspace with no GitHub credentials."""
    user = demo_account(db)
    jwt_token = create_access_token({"sub": str(user.id), "username": user.username})
    return {
        "access_token": jwt_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "github_id": user.github_id,
            "username": user.username,
            "name": user.name,
            "avatar_url": user.avatar_url,
            "has_github_token": False,
            "tracked_repos_count": 1,
            "is_demo": True,
        },
    }


@router.get("/me")
def get_current_user_profile(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Get profile of current logged-in user."""
    if user.username == DEMO_USERNAME:
        user = demo_account(db)
    tracked_count = db.query(Repository).filter(Repository.user_id == user.id).count()
    return {
        "id": user.id,
        "github_id": user.github_id,
        "username": user.username,
        "name": user.name,
        "avatar_url": user.avatar_url,
        "has_github_token": user.username != DEMO_USERNAME and bool(user.github_access_token),
        "tracked_repos_count": tracked_count,
        "is_demo": user.username == DEMO_USERNAME,
    }


@router.get("/user-repos")
async def list_user_github_repos(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> List[Dict[str, Any]]:
    """
    Fetch repositories accessible by the user from GitHub API.
    Marks which ones are already tracked in CodeRefactor AI.
    """
    if user.username == DEMO_USERNAME:
        return []
    token = user.github_access_token
    if not token:
        return []

    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github.v3+json",
        "User-Agent": "CodeRefactor-AI",
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.get("https://api.github.com/user/repos?per_page=100&sort=updated", headers=headers)
            res.raise_for_status()
            gh_repos = res.json()

        # Get set of already tracked repo names
        tracked_names = {r.full_name.lower() for r in db.query(Repository).filter(Repository.user_id == user.id)}

        results = []
        for r in gh_repos:
            full_name = r.get("full_name")
            results.append({
                "id": r.get("id"),
                "full_name": full_name,
                "private": r.get("private", False),
                "default_branch": r.get("default_branch", "main"),
                "description": r.get("description"),
                "is_tracked": full_name.lower() in tracked_names if full_name else False,
            })
        return results

    except (httpx.HTTPError, ValueError):
        raise HTTPException(status_code=502, detail="Could not load your GitHub repositories. Try again.")


@router.post("/track-repo")
async def track_repository(
    payload: TrackRepoPayload,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """
    Add a repository to CodeRefactor AI tracking and optionally install webhook via GitHub API.
    """
    if user.username == DEMO_USERNAME or not user.github_access_token:
        raise HTTPException(status_code=403, detail="Sign in with GitHub to track repositories.")
    full_name = payload.full_name.strip()
    if not re.fullmatch(r"[A-Za-z0-9-]{1,39}/[A-Za-z0-9_.-]{1,100}", full_name) or full_name.split("/")[1] in {".", ".."}:
        raise HTTPException(status_code=400, detail="Repository full name must be in format 'owner/repo'")
    if full_name.lower() == DEMO_REPO:
        raise HTTPException(status_code=403, detail="This repository is reserved for the demo.")

    token = user.github_access_token
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"}
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            upstream = await client.get(f"https://api.github.com/repos/{full_name}", headers=headers)
            if upstream.status_code == 404:
                raise HTTPException(status_code=404, detail="GitHub repository not found or inaccessible.")
            upstream.raise_for_status()
            github_repo = upstream.json()
            full_name = github_repo["full_name"]
    except (httpx.HTTPError, ValueError, KeyError):
        raise HTTPException(status_code=502, detail="Could not verify the repository on GitHub. Try again.")

    # Check if already tracked
    repo = db.query(Repository).filter(or_(
        Repository.github_repo_id == github_repo["id"], func.lower(Repository.full_name) == full_name.lower(),
    )).first()
    if repo and repo.user_id not in {None, user.id}:
        raise HTTPException(status_code=409, detail="This repository is already tracked by another account.")
    if repo and repo.user_id is None and not (github_repo.get("permissions") or {}).get("admin"):
        raise HTTPException(status_code=403, detail="Repository admin access is required to claim an existing repository.")
    if not repo:
        repo = Repository()
        db.add(repo)
    repo.full_name = full_name
    repo.user_id = user.id
    repo.github_repo_id = github_repo["id"]
    repo.default_branch = github_repo["default_branch"]

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="This repository was just added. Refresh the dashboard.")
    db.refresh(repo)

    webhook_installed = False

    # Optionally auto-install webhook on GitHub if webhook public URL is configured
    if payload.auto_install_webhook and settings.WEBHOOK_PUBLIC_URL and settings.GITHUB_WEBHOOK_SECRET:
        owner, repo_name = full_name.split("/", 1)
        hooks_url = f"https://api.github.com/repos/{owner}/{repo_name}/hooks"
        hook_body = {
            "name": "web",
            "active": True,
            "events": ["pull_request"],
            "config": {
                "url": settings.WEBHOOK_PUBLIC_URL,
                "content_type": "json",
                "secret": settings.GITHUB_WEBHOOK_SECRET,
                "insecure_ssl": "0",
            },
        }
        headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "CodeRefactor-AI",
        }
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                hook_res = await client.post(hooks_url, json=hook_body, headers=headers)
                if hook_res.status_code in (200, 201):
                    webhook_installed = True
                    logger.info(f"Auto-installed webhook on {full_name}")
                else:
                    logger.warning(f"Could not auto-install webhook on {full_name}: {hook_res.status_code} {hook_res.text}")
        except Exception as e:
            logger.warning(f"Failed to auto-install webhook on {full_name}: {e}")

    return {
        "status": "success",
        "message": f"Repository '{full_name}' is now tracked by CodeRefactor AI.",
        "repo_id": repo.id,
        "full_name": repo.full_name,
        "webhook_auto_installed": webhook_installed,
    }
