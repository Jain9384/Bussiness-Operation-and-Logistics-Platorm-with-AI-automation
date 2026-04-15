from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import structlog
from inventory import router as inventory_router

log = structlog.get_logger()

app = FastAPI(title="Inventory Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(inventory_router, prefix="/api/inventory", tags=["inventory"])

@app.get("/api/health")
async def health():
    return {"status": "healthy", "service": "inventory"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
