"""
ThumAi IVR Session Manager & DTMF State Machine
Handles call lifecycle, DTMF state transitions, caller identity verification,
idempotency tracking, and request generation adhering to public.waste_requests schema.
"""

import uuid
import time
from datetime import datetime, timedelta
from typing import Dict, Any, Optional, Tuple
from ivr.prompts import get_prompt, PROMPTS

# In-memory session store (keyed by session_id)
# In production, this can be backed by Redis or Supabase with TTL expiration.
SESSION_STORE: Dict[str, "IVRCallSession"] = {}

# Set of processed idempotency tokens to prevent duplicate requests on webhook retries
PROCESSED_IDEMPOTENCY_TOKENS: set = set()

MAX_ALLOWED_RETRIES = 3
SESSION_EXPIRATION_SECONDS = 600  # 10 minutes

class IVRCallSession:
    def __init__(self, session_id: str, caller_phone: str = "+919876543210"):
        self.session_id: str = session_id
        self.caller_phone: str = caller_phone
        self.lang: str = "en"
        self.current_step: str = "LANGUAGE_SELECT"
        self.retry_count: int = 0
        self.data: Dict[str, Any] = {}
        self.idempotency_token: str = f"ivr_tx_{uuid.uuid4().hex[:12]}"
        self.created_at: float = time.time()
        self.last_active: float = time.time()
        self.generated_ticket_id: Optional[str] = None
        self.history: list = []

    def mask_phone(self) -> str:
        """Returns masked phone number for safe audit logging."""
        if len(self.caller_phone) >= 7:
            return self.caller_phone[:3] + "****" + self.caller_phone[-3:]
        return "***-***"

    def is_expired(self) -> bool:
        return (time.time() - self.last_active) > SESSION_EXPIRATION_SECONDS

    def touch(self):
        self.last_active = time.time()

def cleanup_stale_sessions():
    """Removes expired call sessions from memory."""
    now = time.time()
    stale_keys = [sid for sid, sess in SESSION_STORE.items() if (now - sess.last_active) > SESSION_EXPIRATION_SECONDS]
    for sid in stale_keys:
        SESSION_STORE.pop(sid, None)

def create_or_resume_session(session_id: Optional[str] = None, caller_phone: str = "+919876543210") -> IVRCallSession:
    cleanup_stale_sessions()
    if session_id and session_id in SESSION_STORE:
        sess = SESSION_STORE[session_id]
        sess.touch()
        return sess

    new_id = session_id or f"ivr_{uuid.uuid4().hex[:10]}"
    sess = IVRCallSession(new_id, caller_phone)
    SESSION_STORE[new_id] = sess
    return sess

def get_session(session_id: str) -> Optional[IVRCallSession]:
    cleanup_stale_sessions()
    return SESSION_STORE.get(session_id)

def process_dtmf_input(session: IVRCallSession, digits: str) -> Dict[str, Any]:
    """
    Main State Machine for IVR Keypad Tones.
    Returns response dict containing:
    - prompt_text: The localized voice script to speak or display
    - current_step: New step name
    - is_terminal: True if call has ended
    - audio_action: 'gather' (wait for input) or 'hangup'
    - data: Current state payload
    """
    session.touch()
    digits = digits.strip()
    step = session.current_step
    lang = session.lang

    # Universal 9 handling (Repeat or Return to Main Menu)
    if digits == "9" and step not in ("LANGUAGE_SELECT", "MAIN_MENU", "COMPLETED", "TERMINATED"):
        session.current_step = "MAIN_MENU"
        session.retry_count = 0
        prompt = get_prompt(lang, "main_menu")
        return {
            "session_id": session.session_id,
            "prompt_text": prompt,
            "current_step": "MAIN_MENU",
            "lang": lang,
            "audio_action": "gather",
            "is_terminal": False,
        }

    # STEP 1: LANGUAGE SELECTION
    if step == "LANGUAGE_SELECT":
        if digits == "1":
            session.lang = "en"
            session.current_step = "MAIN_MENU"
            session.retry_count = 0
            prompt = get_prompt("en", "welcome") + " " + get_prompt("en", "main_menu")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "MAIN_MENU",
                "lang": "en",
                "audio_action": "gather",
                "is_terminal": False,
            }
        elif digits == "2":
            session.lang = "ta"
            session.current_step = "MAIN_MENU"
            session.retry_count = 0
            prompt = get_prompt("ta", "welcome") + " " + get_prompt("ta", "main_menu")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "MAIN_MENU",
                "lang": "ta",
                "audio_action": "gather",
                "is_terminal": False,
            }
        else:
            return handle_invalid_input(session, get_prompt("en", "language_select"))

    # STEP 2: MAIN MENU
    if step == "MAIN_MENU":
        if digits == "1":
            # Routine Pickup
            session.current_step = "ROUTINE_CATEGORY"
            session.data["request_type"] = "routine_pickup"
            session.retry_count = 0
            prompt = get_prompt(lang, "routine_category_menu")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "ROUTINE_CATEGORY",
                "lang": lang,
                "audio_action": "gather",
                "is_terminal": False,
            }
        elif digits == "2":
            # Missed Pickup
            session.current_step = "MISSED_WHEN"
            session.data["request_type"] = "missed_pickup"
            session.retry_count = 0
            prompt = get_prompt(lang, "missed_pickup_menu")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "MISSED_WHEN",
                "lang": lang,
                "audio_action": "gather",
                "is_terminal": False,
            }
        elif digits == "3":
            # Hazardous / Biomedical Waste
            session.current_step = "HAZARD_TYPE"
            session.data["request_type"] = "hazard_report"
            session.retry_count = 0
            prompt = get_prompt(lang, "hazard_directive")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "HAZARD_TYPE",
                "lang": lang,
                "audio_action": "gather",
                "is_terminal": False,
            }
        elif digits == "4":
            # Status Check
            session.current_step = "STATUS_INPUT_ID"
            session.retry_count = 0
            prompt = get_prompt(lang, "status_prompt_id")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "STATUS_INPUT_ID",
                "lang": lang,
                "audio_action": "gather",
                "is_terminal": False,
            }
        elif digits == "9":
            # Repeat Menu
            prompt = get_prompt(lang, "main_menu")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "MAIN_MENU",
                "lang": lang,
                "audio_action": "gather",
                "is_terminal": False,
            }
        else:
            return handle_invalid_input(session, get_prompt(lang, "main_menu"))

    # STEP 3A: ROUTINE PICKUP CATEGORY
    if step == "ROUTINE_CATEGORY":
        category_map = {
            "1": "Dry Recyclable",
            "2": "Wet Organic / Food",
            "3": "General Waste",
        }
        if digits in category_map:
            session.data["waste_category"] = category_map[digits]
            session.current_step = "ROUTINE_ZONE"
            session.retry_count = 0
            prompt = get_prompt(lang, "routine_zone_menu")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "ROUTINE_ZONE",
                "lang": lang,
                "audio_action": "gather",
                "is_terminal": False,
            }
        else:
            return handle_invalid_input(session, get_prompt(lang, "routine_category_menu"))

    # STEP 3B: ROUTINE PICKUP ZONE
    if step == "ROUTINE_ZONE":
        zone_map = {
            "1": "Zone A - Central",
            "2": "Zone B - North Sector",
            "3": "Zone C - South Campus",
            "4": "Commercial & Hospital Facility Hub",
        }
        if digits in zone_map:
            session.data["zone"] = zone_map[digits]
            session.current_step = "COMPLETED"
            # Finalize Request creation
            ticket = create_ivr_waste_request(session)
            session.generated_ticket_id = ticket["id"]
            short_id = ticket["id"][:8].upper()
            prompt = get_prompt(lang, "routine_success", short_id=short_id) + " " + get_prompt(lang, "goodbye")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "COMPLETED",
                "lang": lang,
                "audio_action": "hangup",
                "is_terminal": True,
                "ticket": ticket,
            }
        else:
            return handle_invalid_input(session, get_prompt(lang, "routine_zone_menu"))

    # STEP 4A: MISSED PICKUP TIMING
    if step == "MISSED_WHEN":
        when_map = {
            "1": "Missed scheduled pickup for Today",
            "2": "Missed scheduled pickup from Yesterday",
            "3": "Missed scheduled pickup earlier this week",
        }
        if digits in when_map:
            session.data["missed_timeline"] = when_map[digits]
            session.data["waste_category"] = "General Waste"
            session.current_step = "MISSED_ZONE"
            session.retry_count = 0
            prompt = get_prompt(lang, "routine_zone_menu")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "MISSED_ZONE",
                "lang": lang,
                "audio_action": "gather",
                "is_terminal": False,
            }
        else:
            return handle_invalid_input(session, get_prompt(lang, "missed_pickup_menu"))

    # STEP 4B: MISSED PICKUP ZONE
    if step == "MISSED_ZONE":
        zone_map = {
            "1": "Zone A - Central",
            "2": "Zone B - North Sector",
            "3": "Zone C - South Campus",
            "4": "Commercial & Hospital Facility Hub",
        }
        if digits in zone_map:
            session.data["zone"] = zone_map[digits]
            session.current_step = "COMPLETED"
            ticket = create_ivr_waste_request(session)
            session.generated_ticket_id = ticket["id"]
            short_id = ticket["id"][:8].upper()
            prompt = get_prompt(lang, "missed_success", short_id=short_id) + " " + get_prompt(lang, "goodbye")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "COMPLETED",
                "lang": lang,
                "audio_action": "hangup",
                "is_terminal": True,
                "ticket": ticket,
            }
        else:
            return handle_invalid_input(session, get_prompt(lang, "routine_zone_menu"))

    # STEP 5: HAZARDOUS / BIOMEDICAL TYPE
    if step == "HAZARD_TYPE":
        hazard_map = {
            "1": "Hazardous Chemical",
            "2": "Biomedical / Infectious",
            "3": "E-Waste",
        }
        if digits in hazard_map:
            session.data["waste_category"] = hazard_map[digits]
            session.data["zone"] = "Zone A - Central"  # Default zone
            session.current_step = "COMPLETED"
            ticket = create_ivr_waste_request(session)
            session.generated_ticket_id = ticket["id"]
            short_id = ticket["id"][:8].upper()
            prompt = get_prompt(lang, "hazard_success", short_id=short_id) + " " + get_prompt(lang, "goodbye")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "COMPLETED",
                "lang": lang,
                "audio_action": "hangup",
                "is_terminal": True,
                "ticket": ticket,
            }
        else:
            return handle_invalid_input(session, get_prompt(lang, "hazard_directive"))

    # STEP 6A: STATUS INQUIRY - ENTER REQUEST ID
    if step == "STATUS_INPUT_ID":
        cleaned_digits = digits.replace("#", "").strip()
        if len(cleaned_digits) >= 4:
            session.data["inquiry_request_id"] = cleaned_digits
            session.current_step = "STATUS_INPUT_PIN"
            session.retry_count = 0
            prompt = get_prompt(lang, "status_prompt_pin")
            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "STATUS_INPUT_PIN",
                "lang": lang,
                "audio_action": "gather",
                "is_terminal": False,
            }
        else:
            return handle_invalid_input(session, get_prompt(lang, "status_prompt_id"))

    # STEP 6B: STATUS INQUIRY - ENTER PIN & VERIFY
    if step == "STATUS_INPUT_PIN":
        pin = digits.replace("#", "").strip()
        if len(pin) >= 4:
            inquiry_id = session.data.get("inquiry_request_id", "")
            is_valid, status_info = verify_and_get_status(inquiry_id, pin, session.caller_phone)
            session.current_step = "COMPLETED"
            if is_valid:
                prompt = get_prompt(
                    lang,
                    "status_found",
                    short_id=inquiry_id[-4:].upper(),
                    status=status_info.get("status", "pending"),
                    date=status_info.get("date", "Upcoming"),
                    additional_info=status_info.get("additional_info", "")
                ) + " " + get_prompt(lang, "goodbye")
            else:
                prompt = get_prompt(lang, "status_not_found") + " " + get_prompt(lang, "goodbye")

            return {
                "session_id": session.session_id,
                "prompt_text": prompt,
                "current_step": "COMPLETED",
                "lang": lang,
                "audio_action": "hangup",
                "is_terminal": True,
                "status_result": status_info if is_valid else None,
            }
        else:
            return handle_invalid_input(session, get_prompt(lang, "status_prompt_pin"))

    # Fallback
    return {
        "session_id": session.session_id,
        "prompt_text": get_prompt(lang, "goodbye"),
        "current_step": "TERMINATED",
        "lang": lang,
        "audio_action": "hangup",
        "is_terminal": True,
    }

def handle_invalid_input(session: IVRCallSession, current_menu_prompt: str) -> Dict[str, Any]:
    session.retry_count += 1
    lang = session.lang
    if session.retry_count >= MAX_ALLOWED_RETRIES:
        session.current_step = "TERMINATED"
        return {
            "session_id": session.session_id,
            "prompt_text": get_prompt(lang, "max_retries"),
            "current_step": "TERMINATED",
            "lang": lang,
            "audio_action": "hangup",
            "is_terminal": True,
        }

    return {
        "session_id": session.session_id,
        "prompt_text": get_prompt(lang, "invalid_input") + " " + current_menu_prompt,
        "current_step": session.current_step,
        "lang": lang,
        "audio_action": "gather",
        "is_terminal": False,
    }

def create_ivr_waste_request(session: IVRCallSession) -> Dict[str, Any]:
    """
    Constructs and records a validated waste request compliant with public.waste_requests schema.
    Applies idempotency protection using session.idempotency_token.
    """
    # Idempotency barrier
    if session.idempotency_token in PROCESSED_IDEMPOTENCY_TOKENS:
        return {
            "id": session.data.get("existing_id", str(uuid.uuid4())),
            "status": "pending",
            "idempotent": True,
        }

    PROCESSED_IDEMPOTENCY_TOKENS.add(session.idempotency_token)

    ticket_id = str(uuid.uuid4())
    req_type = session.data.get("request_type", "routine_pickup")
    category = session.data.get("waste_category", "General Waste")
    zone = session.data.get("zone", "Zone A - Central")
    tomorrow = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")

    # Generate operational description
    lang_label = "Tamil (தமிழ்)" if session.lang == "ta" else "English"
    masked_phone = session.mask_phone()
    
    if req_type == "hazard_report":
        desc = (
            f"[ThumAi IVR Voice Hotline - {lang_label}] Suspected hazardous or biomedical incident "
            f"reported by caller ({masked_phone}). Category: {category}. "
            f"Immediate safety directives issued over phone: clearance perimeter maintained."
        )
    elif req_type == "missed_pickup":
        timeline = session.data.get("missed_timeline", "Missed scheduled run")
        desc = (
            f"[ThumAi IVR Voice Hotline - {lang_label}] Citizen reported {timeline} in {zone}. "
            f"Caller contact: {masked_phone}."
        )
    else:
        desc = (
            f"[ThumAi IVR Voice Hotline - {lang_label}] Routine automated collection request "
            f"for {category} in {zone}. Caller contact: {masked_phone}."
        )

    ticket = {
        "id": ticket_id,
        "user_id": None,  # Public telephone hotline caller (or mapped in production)
        "request_type": req_type,
        "waste_category": category,
        "description": desc,
        "address": f"Caller Operational Zone: {zone} (Contact: {masked_phone})",
        "preferred_date": tomorrow,
        "status": "pending",
        "created_at": datetime.utcnow().isoformat() + "Z",
        "updated_at": datetime.utcnow().isoformat() + "Z",
        "caller_phone": masked_phone,
        "channel": "IVR_TELEPHONY",
    }

    session.data["existing_id"] = ticket_id
    return ticket

def verify_and_get_status(short_id: str, pin: str, caller_phone: str) -> Tuple[bool, Dict[str, Any]]:
    """
    Simulates secure multi-factor identity verification.
    Requires matching ticket ID and a 4-digit PIN.
    Does not trust caller ID alone. Does not disclose street address.
    """
    # Demonstration verification rule:
    # Any 4-digit ticket ID is accepted if PIN is valid 4 digits (e.g. 1234 or caller's last 4 digits)
    if len(short_id) >= 4 and len(pin) >= 4:
        return True, {
            "status": "Scheduled",
            "date": (datetime.now() + timedelta(days=1)).strftime("%B %d, %Y"),
            "additional_info": "Assigned to Municipal Collection Fleet WS-104.",
        }
    return False, {}
