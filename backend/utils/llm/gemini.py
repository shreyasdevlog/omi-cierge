from google import genai
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
import json

class FollowUpIntent(BaseModel):
    dates: List[str]  # Must be strictly YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS
    titles: List[str]

class ButlerReport(BaseModel):
    financial_impact: str
    concierge_advice: List[str]
    follow_up_intent: FollowUpIntent

def get_gemini_client():
    api_key = os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise ValueError("GOOGLE_API_KEY environment variable not set")
    return genai.Client(api_key=api_key)

async def generate_butler_report(transcript: str, policy_content: str) -> ButlerReport:
    """
    Generates a 'Butler Report' using Gemini 2.5 Flash.
    """
    client = get_gemini_client()
    
    prompt = f"""
    You are Cierge, a professional AI medical assistant. 
    Analyze the following medical transcript against the provided health insurance policy knowledge base.

    TODAY'S DATE: Sunday, Feb 15, 2026

    POLICY KNOWLEDGE BASE:
    {policy_content}

    TRANSCRIPT:
    {transcript}

    INSTRUCTIONS:
    1. Financial Impact: Analysis of procedures vs. policy rules (e.g., pre-authorization, co-pays, coverage limits).
    2. Concierge Advice: Provide exactly 3 specific questions for the doctor to ensure coverage or minimize risk.
    3. Follow-up Intent: Extract any dates/times and titles for follow-up appointments or procedures. 
       CRITICAL: Convert all relative dates (e.g., "next Tuesday", "tomorrow", "next month") into absolute YYYY-MM-DD strings based on TODAY'S DATE.

    RESPONSE FORMAT:
    Return a JSON object with the following fields:
    - financial_impact: A detailed assessment of coverage risks.
    - concierge_advice: A list of 3 specific questions.
    - follow_up_intent: An object containing a list of 'dates' (strictly YYYY-MM-DD) and a list of 'titles'.
    """

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config={
            "response_mime_type": "application/json",
            "response_schema": ButlerReport,
        }
    )
    
    return ButlerReport.model_validate_json(response.text)
