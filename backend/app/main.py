import logging
from contextlib import asynccontextmanager
from functools import partial
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mcp.server.transport_security import TransportSecurityMiddleware
from app.core.config import settings
from app.db.session import init_db, SessionLocal
from app.api.v1.router import api_v1_router
from app.mcp.server import mcp_server, mcp_transport_security
from app.mcp.access import scoped_sse
from app.services.rag.indexer import rag_indexer

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("coderefactor")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: ensure tables exist and seed RAG historical memory
    logger.info("Initializing CodeRefactor AI database...")
    init_db()
    try:
        with SessionLocal() as db:
            indexed = rag_indexer.reindex_all_findings(db)
            logger.info(f"Indexed {indexed} historical findings into RAG vector store.")
    except Exception as e:
        logger.warning(f"Startup RAG historical reindex skipped: {e}")
    logger.info("Database initialized successfully.")
    yield
    # Shutdown
    logger.info("Shutting down CodeRefactor AI service.")


app = FastAPI(
    title="CodeRefactor AI",
    description="Automated PR Review & Analysis Platform with AST static analysis, Claude AI reviews, and GitHub posting.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Configure CORS for the configured frontend only
cors_origins = [settings.FRONTEND_URL.rstrip("/")]
if settings.ENVIRONMENT == "development":
    cors_origins += ["http://localhost:5173", "http://127.0.0.1:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=False,  # Auth uses Bearer tokens, not cookies
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Image-Filename"],
)

# Register API v1 routes
app.include_router(api_v1_router)

# Mount MCP Server-Sent Events (SSE) application for remote AI agents and IDEs
transport_security = mcp_transport_security()
app.mount("/mcp", partial(
    scoped_sse, mcp_server.sse_app(transport_security=transport_security),
    TransportSecurityMiddleware(transport_security),
))


@app.get("/health", tags=["Health"])
def health_check():
    """Service health check endpoint."""
    return {
        "status": "healthy",
        "service": "coderefactor-ai",
        "version": "1.0.0",
        "database": "connected",
        "environment": settings.ENVIRONMENT,
    }


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to CodeRefactor AI — Automated PR Review & Analysis Platform",
        "docs": "/docs",
        "health": "/health",
        "version": "1.0.0",
    }
