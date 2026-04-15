import structlog
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from config import get_settings
from db.database import create_tables
from agi_core.orchestrator import AGICoreOrchestrator
from api.routes import decisions, shipments, inventory, analytics, alerts, simulation


settings = get_settings()
log = structlog.get_logger()


@asynccontextmanager
async def lifespan(app: FastAPI):
    log.info("Starting ABOLIP AGI Platform...")
    await create_tables()
    app.state.agi = AGICoreOrchestrator()
    await app.state.agi.start()
    log.info("AGI Core online")
    yield
    await app.state.agi.shutdown()
    log.info("Shutdown complete")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Prometheus metrics
Instrumentator().instrument(app).expose(app, endpoint="/metrics")

# Routers
app.include_router(decisions.router, prefix="/api/v1/decisions", tags=["decisions"])
app.include_router(shipments.router, prefix="/api/v1/shipments", tags=["shipments"])
app.include_router(inventory.router, prefix="/api/v1/inventory", tags=["inventory"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["analytics"])
app.include_router(alerts.router, prefix="/api/v1/alerts", tags=["alerts"])
app.include_router(simulation.router, prefix="/api/v1/simulation", tags=["simulation"])


@app.get("/api/health")
async def health():
    return {"status": "healthy", "version": settings.APP_VERSION}
