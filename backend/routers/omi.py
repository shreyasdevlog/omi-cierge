from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import Optional
from backend.utils.llm import gemini
from backend.utils import calendar
import os

router = APIRouter(prefix="/webhook")

class OmiMemory(BaseModel):
    transcript: str
    uid: Optional[str] = None
    created_at: Optional[str] = None

@router.post("/omi")
async def handle_omi_webhook(memory: OmiMemory, request: Request):
    """
    Handle incoming Omi Memory JSON.
    1. Read policy knowledge base.
    2. Analyze transcript using Gemini 2.5 Flash.
    3. Generate Butler Report.
    4. Sync with mock calendar.
    """
    try:
        # Read the policy knowledge base using absolute path
        BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        policy_path = os.path.join(BASE_DIR, 'DummyInsurancePolicy.txt')
        
        if not os.path.exists(policy_path):
            raise HTTPException(status_code=500, detail=f"Insurance policy knowledge base not found at {policy_path}")
            
        with open(policy_path, "r") as f:
            policy_content = f.read()

        # Generate Butler Report
        report = await gemini.generate_butler_report(
            transcript=memory.transcript,
            policy_content=policy_content
        )

        # Mock Sync with Calendar
        calendar.execute_calendar_sync(report.follow_up_intent.model_dump())

        # Save to global state for the dashboard
        from backend import main
        main.latest_butler_report = report.model_dump()

        return report

    except Exception as e:
        print(f"Error processing Omi webhook: {e}")
        raise HTTPException(status_code=500, detail=str(e))
