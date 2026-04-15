from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import structlog
from shipments import router as shipments_router

log = structlog.get_logger()

app = FastAPI(title="Logistics Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(shipments_router, prefix="/api/logistics", tags=["logistics"])

@app.get("/api/health")
async def health():
    return {"status": "healthy", "service": "logistics"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
