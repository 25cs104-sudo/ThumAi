"""
ThumAi IVR FastAPI Router
Exposes endpoints for the isolated frontend simulator and real telephony provider webhooks.
"""

from fastapi import APIRouter, Request, HTTPException, Form, Response, status
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any

from ivr.service import (
    create_or_resume_session,
    get_session,
    process_dtmf_input,
    SESSION_STORE,
)
from ivr.prompts import get_prompt
from ivr.provider_adapter import (
    validate_exotel_webhook_signature,
    format_exotel_response,
    format_json_telephony_response,
)

ivr_router = APIRouter(prefix="/api/ivr", tags=["IVR Telephony"])

# Pydantic Schemas for Simulator / REST API
class StartCallRequest(BaseModel):
    caller_phone: str = Field(default="+919876543210", description="Caller phone number (sanitized/masked in logs)")
    lang: Optional[str] = Field(default=None, description="Pre-selected language code: 'en' or 'ta'")

class DtmfInputRequest(BaseModel):
    session_id: str = Field(..., description="Active IVR Call Session ID")
    digits: str = Field(..., description="Keypad DTMF tone string ('1'-'9', '*', '#')")

class EndCallRequest(BaseModel):
    session_id: str

@ivr_router.get("/health")
def ivr_health():
    """Health check endpoint for the IVR microservice."""
    return {
        "status": "healthy",
        "module": "ThumAi IVR Telephony Gateway",
        "supported_languages": ["en", "ta"],
        "active_sessions": len(SESSION_STORE),
        "telephony_provider": "Exotel / Generic Voice Webhook",
    }

@ivr_router.post("/call/start")
def start_call(payload: StartCallRequest):
    """
    Initializes a new IVR phone call session (used by simulator or inbound trigger).
    Plays the initial language selection prompt or welcome greeting.
    """
    session = create_or_resume_session(caller_phone=payload.caller_phone)
    
    if payload.lang in ("en", "ta"):
        session.lang = payload.lang
        session.current_step = "MAIN_MENU"
        prompt = get_prompt(session.lang, "welcome") + " " + get_prompt(session.lang, "main_menu")
    else:
        session.current_step = "LANGUAGE_SELECT"
        prompt = get_prompt("en", "language_select")

    return {
        "status": "connected",
        "session_id": session.session_id,
        "caller_phone_masked": session.mask_phone(),
        "current_step": session.current_step,
        "lang": session.lang,
        "prompt_text": prompt,
        "audio_action": "gather",
        "is_terminal": False,
    }

@ivr_router.post("/call/input")
def handle_dtmf_input(payload: DtmfInputRequest):
    """
    Receives DTMF keypad tone inputs and advances the call state machine.
    """
    session = get_session(payload.session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="IVR call session expired or not found. Please initiate a new call."
        )

    result = process_dtmf_input(session, payload.digits)
    return result

@ivr_router.post("/call/end")
def end_call(payload: EndCallRequest):
    """Terminates an active IVR call session safely."""
    session = SESSION_STORE.pop(payload.session_id, None)
    return {
        "status": "disconnected",
        "session_id": payload.session_id,
        "message": "Call hung up successfully.",
    }

@ivr_router.get("/call/{session_id}")
def get_call_state(session_id: str):
    """Inspects the live state of an IVR session (for developer debugging)."""
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")
    
    return {
        "session_id": session.session_id,
        "caller_phone": session.mask_phone(),
        "lang": session.lang,
        "current_step": session.current_step,
        "retry_count": session.retry_count,
        "data": session.data,
        "generated_ticket_id": session.generated_ticket_id,
    }

# Real Telephony Provider Webhook (Exotel / Twilio / Voice XML)
@ivr_router.post("/webhook/inbound")
async def telephony_inbound_webhook(
    request: Request,
    CallSid: Optional[str] = Form(None),
    From: Optional[str] = Form(None),
    Digits: Optional[str] = Form(None),
):
    """
    Real inbound telephony webhook callback from Exotel / Twilio.
    Accepts CallSid, From (caller ID), and Digits (DTMF tone).
    Validates webhook signature and responds with Exotel Voice XML or JSON.
    """
    raw_body = await request.body()
    is_valid = validate_exotel_webhook_signature(dict(request.headers), raw_body)
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid webhook signature.")

    call_id = CallSid or "call_unknown"
    caller = From or "+919876543210"
    session = create_or_resume_session(session_id=call_id, caller_phone=caller)

    if Digits is not None:
        result = process_dtmf_input(session, Digits)
    else:
        # First greeting on call answer
        session.current_step = "LANGUAGE_SELECT"
        prompt = get_prompt("en", "language_select")
        result = {
            "session_id": session.session_id,
            "prompt_text": prompt,
            "current_step": "LANGUAGE_SELECT",
            "audio_action": "gather",
        }

    # If the caller requested XML format
    accept_header = request.headers.get("accept", "")
    if "xml" in accept_header or "text/xml" in accept_header:
        xml_content = format_exotel_response(
            result["prompt_text"],
            result.get("audio_action", "gather"),
            callback_url=str(request.url)
        )
        return Response(content=xml_content, media_type="application/xml")

    return format_json_telephony_response(
        result["prompt_text"],
        result.get("audio_action", "gather"),
        result.get("current_step", "MAIN_MENU"),
        session.session_id
    )
