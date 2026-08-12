import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, notes, pdfs, quizzes, flashcards, planner, analytics

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize database tables
try:
    logger.info("Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables initialized successfully.")
except Exception as e:
    logger.error(f"Error during database table creation: {e}")

# Create FastAPI app
app = FastAPI(
    title="AI Study Assistant API",
    description="Backend API services supporting notes management, study planners, progress analytics, and AI study generators using Google Gemini.",
    version="1.0.0"
)

# CORS configurations - Allow React frontend (Vite port 5173 / 3000)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(notes.router)
app.include_router(pdfs.router)
app.include_router(quizzes.router)
app.include_router(flashcards.router)
app.include_router(planner.router)
app.include_router(analytics.router)

@app.get("/")
def health_check():
    return {
        "status": "online",
        "message": "AI Study Assistant FastAPI Backend is active and running.",
        "database": engine.name
    }
