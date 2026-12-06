from contextvars import ContextVar

from starlette.concurrency import run_in_threadpool
from starlette.requests import Request

from app.core.jwt import get_optional_current_user
from app.core.security import repository_access, security_bearer
from app.db.session import SessionLocal

# Calls from the local stdio process run with the local operator's database access.
# HTTP entry points replace this with the requesting account's repository scope.
mcp_repository_access = ContextVar("mcp_repository_access", default=None)


def scope_from_credentials(credentials):
    with SessionLocal() as db:
        user = get_optional_current_user(credentials, db)
        return repository_access(user, credentials)


async def scoped_sse(app, security, scope, receive, send):
    if scope["type"] != "http":
        await app(scope, receive, send)
        return
    request = Request(scope)
    rejected = await security.validate_request(request, is_post=request.method == "POST")
    if rejected:
        await rejected(scope, receive, send)
        return
    credentials = await security_bearer(request)
    access = await run_in_threadpool(scope_from_credentials, credentials)
    token = mcp_repository_access.set(access)
    try:
        await app(scope, receive, send)
    finally:
        mcp_repository_access.reset(token)
