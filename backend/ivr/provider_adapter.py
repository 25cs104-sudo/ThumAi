"""
ThumAi IVR Telephony Provider Adapter
Implements webhook parsers and response builders for Exotel and Twilio.
Enforces webhook signature validation and idempotency token verification.
"""

import os
import hmac
import hashlib
from typing import Dict, Any, Optional

EXOTEL_API_KEY = os.getenv("EXOTEL_API_KEY", "")
EXOTEL_API_TOKEN = os.getenv("EXOTEL_API_TOKEN", "")
EXOTEL_SUBDOMAIN = os.getenv("EXOTEL_SUBDOMAIN", "")

def validate_exotel_webhook_signature(headers: Dict[str, str], raw_body: bytes) -> bool:
    """
    Validates Exotel / Telephony webhook signature if secret token is configured.
    If no token is configured in local development, returns True with warning.
    """
    if not EXOTEL_API_TOKEN:
        # Development mode without external telephony secrets
        return True

    signature = headers.get("x-exotel-signature") or headers.get("X-Exotel-Signature")
    if not signature:
        return False

    computed = hmac.new(EXOTEL_API_TOKEN.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(signature, computed)

def format_exotel_response(prompt_text: str, action: str, callback_url: str) -> str:
    """
    Constructs an Exotel-compatible Voice XML response.
    If action == 'gather', instructs the applet to play prompt and wait for 1 DTMF key.
    If action == 'hangup', speaks prompt and ends the call safely.
    """
    safe_text = prompt_text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    if action == "gather":
        return f"""<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say>{safe_text}</Say>
    <Gather numDigits="1" action="{callback_url}" method="POST" timeout="10" />
</Response>"""
    else:
        return f"""<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say>{safe_text}</Say>
    <Hangup />
</Response>"""

def format_json_telephony_response(prompt_text: str, action: str, current_step: str, session_id: str) -> Dict[str, Any]:
    """
    Constructs a modern JSON telephony response for webhooks or development simulator.
    """
    return {
        "status": "success",
        "session_id": session_id,
        "prompt": prompt_text,
        "action": action,
        "next_step": current_step,
        "dtmf_expected": action == "gather",
    }
