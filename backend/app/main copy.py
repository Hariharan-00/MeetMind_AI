
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database.connection import init_db
from app.routes.health_routes import router as health_router
from app.routes.meeting_routes import router as meeting_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered meeting summarization application",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
    
)

app.include_router(health_router)
app.include_router(meeting_router)


@app.get("/")
def home():
    return {
        "success": True,
        "message": "Welcome to MeetMind AI API"
    }


@app.get("/api/health")
def health():
    return {
        "success": True,
        "status": "healthy",
        "application": settings.APP_NAME
    }
