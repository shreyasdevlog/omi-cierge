from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import omi
from dotenv import load_dotenv
import os

# Load environment variables from .env file
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, ".env"))

app = FastAPI(title="Cierge Backend")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Store the latest butler report globally
latest_butler_report = None

# Include routers
app.include_router(omi.router)

@app.get("/")
async def root():
    return {"message": "Cierge Backend is running"}

@app.get("/latest")
async def get_latest_report():
    """Returns the most recent Gemini analysis report."""
    global latest_butler_report
    return latest_butler_report or {"message": "No reports processed yet"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
