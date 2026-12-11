"""
ThumAi IVR Prompts & Localization
Configurable voice prompts, audio transcripts, and DTMF menu mappings
for English and தமிழ் (Tamil).
"""

from typing import Dict, Any

PROMPTS: Dict[str, Dict[str, str]] = {
    "en": {
        "lang_name": "English",
        "welcome": "Welcome to ThumAi Responsible Waste Governance and Emergency Hotline.",
        "language_select": "For English, press 1. தமிழுக்கு, எண் இரண்டை அழுத்தவும்.",
        "main_menu": (
            "Main Menu: "
            "Press 1 to request a routine waste pickup. "
            "Press 2 to report a missed pickup. "
            "Press 3 to report suspected hazardous or clinical biomedical waste. "
            "Press 4 to check the status of your existing request. "
            "Press 9 to repeat this menu."
        ),
        "routine_category_menu": (
            "Select Waste Category: "
            "Press 1 for Dry Recyclables such as paper, plastic, and metal. "
            "Press 2 for Wet Organic or food compost waste. "
            "Press 3 for General domestic non-recyclable waste. "
            "Press 9 to return to the main menu."
        ),
        "routine_zone_menu": (
            "Select your Collection Zone: "
            "Press 1 for Zone A - Central. "
            "Press 2 for Zone B - North Sector. "
            "Press 3 for Zone C - South Campus. "
            "Press 4 for Commercial & Hospital Facility Hub."
        ),
        "missed_pickup_menu": (
            "Reporting a Missed Pickup: "
            "Press 1 if the missed collection was scheduled for Today. "
            "Press 2 if the missed collection was Yesterday. "
            "Press 3 for Earlier this week."
        ),
        "hazard_directive": (
            "CRITICAL SAFETY DIRECTIVE: Do not touch, smell, or attempt to compress suspected hazardous, "
            "corrosive, or clinical biomedical materials. Maintain a 10-meter clearance perimeter. "
            "Press 1 to report Hazardous Industrial or Household Chemicals. "
            "Press 2 to report Hospital Clinical Biomedical Waste or Sharps. "
            "Press 3 to report Discarded Electronics or Battery Hazards. "
            "Press 9 to return to the main menu."
        ),
        "status_prompt_id": (
            "Status Inquiry: Please enter the 4 digits of your Request Tracking ID followed by the hash key."
        ),
        "status_prompt_pin": (
            "For your privacy, please enter your 4-digit security PIN followed by the hash key."
        ),
        "status_found": (
            "Verification successful. Your request with ID ending in {short_id} is currently {status}. "
            "Preferred schedule date is {date}. {additional_info}"
        ),
        "status_not_found": (
            "Verification failed. No matching request was found for the provided ID and security credentials. "
            "Please verify your details and try again."
        ),
        "routine_success": (
            "Your routine pickup request has been successfully scheduled. "
            "Your Tracking ID is {short_id}. A confirmation notification has been registered in the system. "
            "Thank you for responsible segregation."
        ),
        "missed_success": (
            "Your missed pickup report has been lodged with high priority under Tracking ID {short_id}. "
            "The area supervisor has been notified for fleet re-routing. Thank you for your patience."
        ),
        "hazard_success": (
            "URGENT: Hazardous waste report lodged under Tracking ID {short_id}. "
            "In accordance with environmental safety protocols, this request has been routed exclusively "
            "to our Certified Hazardous Waste Specialists. An inspection crew has been dispatched."
        ),
        "invalid_input": "Invalid selection. Please listen carefully and try again.",
        "timeout": "We did not detect any keypad input. Please make your selection.",
        "max_retries": "Maximum attempts exceeded. For your security, this call will now terminate. Goodbye.",
        "goodbye": "Thank you for contacting ThumAi. Safe environment, responsible governance. Goodbye.",
    },
    "ta": {
        "lang_name": "தமிழ் (Tamil)",
        "welcome": "தூய்மை AI கழிவு மேலாண்மை மற்றும் அவசர உதவி மையத்திற்கு நல்வரவு.",
        "language_select": "ஆங்கிலத்திற்கு, எண் 1 ஐ அழுத்தவும். தமிழுக்கு, எண் 2 ஐ அழுத்தவும்.",
        "main_menu": (
            "முதன்மை பட்டியல்: "
            "வழக்கமான கழிவு எடுப்பு கோரிக்கைக்கு, எண் 1 ஐ அழுத்தவும். "
            "தவறவிடப்பட்ட கழிவு எடுப்பைப் புகாரளிக்க, எண் 2 ஐ அழுத்தவும். "
            "ஆபத்தான வேதியியல் அல்லது மருத்துவக் கழிவுகளைப் புகாரளிக்க, எண் 3 ஐ அழுத்தவும். "
            "உங்கள் கோரிக்கையின் நிலையை அறிய, எண் 4 ஐ அழுத்தவும். "
            "இந்த பட்டியலை மீண்டும் கேட்க, எண் 9 ஐ அழுத்தவும்."
        ),
        "routine_category_menu": (
            "கழிவு வகையைத் தேர்ந்தெடுக்கவும்: "
            "காகிதம், பிளாஸ்டிக் போன்ற உலர் மறுசுழற்சி கழிவுகளுக்கு, எண் 1 ஐ அழுத்தவும். "
            "ஈரமான உணவு அல்லது மக்கும் கழிவுகளுக்கு, எண் 2 ஐ அழுத்தவும். "
            "பொதுவான மறுசுழற்சி செய்ய முடியாத கழிவுகளுக்கு, எண் 3 ஐ அழுத்தவும். "
            "முதன்மை பட்டியலுக்கு திரும்ப, எண் 9 ஐ அழுத்தவும்."
        ),
        "routine_zone_menu": (
            "உங்கள் பகுதியைத் தேர்ந்தெடுக்கவும்: "
            "மண்டலம் ஏ - மத்திய பகுதிக்கு, எண் 1 ஐ அழுத்தவும். "
            "மண்டலம் பி - வடக்கு பகுதிக்கு, எண் 2 ஐ அழுத்தவும். "
            "மண்டலம் சி - தெற்கு பகுதிக்கு, எண் 3 ஐ அழுத்தவும். "
            "வணிக மற்றும் மருத்துவமனை வளாகத்திற்கு, எண் 4 ஐ அழுத்தவும்."
        ),
        "missed_pickup_menu": (
            "தவறவிடப்பட்ட கழிவு எடுப்பு: "
            "இன்றைய திட்டமிடப்பட்ட எடுப்பு தவறினால், எண் 1 ஐ அழுத்தவும். "
            "நேற்றைய எடுப்பு தவறினால், எண் 2 ஐ அழுத்தவும். "
            "இந்த வாரத்தின் முந்தைய எடுப்புக்கு, எண் 3 ஐ அழுத்தவும்."
        ),
        "hazard_directive": (
            "முக்கிய பாதுகாப்பு எச்சரிக்கை: ஆபத்தான இரசாயனங்கள் அல்லது மருத்துவக் கழிவுகளை தொடவோ, நுகரவோ வேண்டாம். "
            "10 மீட்டர் பாதுகாப்பான தூரத்தை பராமரிக்கவும். "
            "ஆபத்தான தொழிலக அல்லது வீட்டு இரசாயனங்களுக்கு, எண் 1 ஐ அழுத்தவும். "
            "மருத்துவமனை ஊசிகள் மற்றும் உயிரி மருத்துவக் கழிவுகளுக்கு, எண் 2 ஐ அழுத்தவும். "
            "மின் மற்றும் மின்கலக் கழிவுகளுக்கு, எண் 3 ஐ அழுத்தவும். "
            "முதன்மை பட்டியலுக்கு திரும்ப, எண் 9 ஐ அழுத்தவும்."
        ),
        "status_prompt_id": (
            "கோரிக்கை நிலை அறிதல்: உங்கள் 4 இலக்க பதிவு எண்ணை உள்ளிட்டு ஹேஷ் (#) குறியீட்டை அழுத்தவும்."
        ),
        "status_prompt_pin": (
            "பாதுகாப்பு சரிபார்ப்புக்கு, உங்கள் 4 இலக்க கடவு எண்ணை உள்ளிட்டு ஹேஷ் (#) குறியீட்டை அழுத்தவும்."
        ),
        "status_found": (
            "சரிபார்ப்பு வெற்றிகரமானது. பதிவு எண் {short_id} தற்போது {status} நிலையில் உள்ளது. "
            "திட்டமிடப்பட்ட நாள் {date}. {additional_info}"
        ),
        "status_not_found": (
            "சரிபார்ப்பு தோல்வியடைந்தது. வழங்கப்பட்ட தகவல்களுடன் எந்த கோரிக்கையும் பொருந்தவில்லை. "
            "விவரங்களை சரிபார்த்து மீண்டும் முயற்சிக்கவும்."
        ),
        "routine_success": (
            "உங்கள் வழக்கமான கழிவு எடுப்பு கோரிக்கை பதிவு செய்யப்பட்டது. "
            "உங்கள் பதிவு எண் {short_id}. கணினியில் உறுதிப்படுத்தல் பதிவு செய்யப்பட்டுள்ளது. "
            "பொறுப்பான கழிவு பிரித்தலுக்கு நன்றி."
        ),
        "missed_success": (
            "தவறவிடப்பட்ட கழிவு எடுப்பு புகார் பதிவு எண் {short_id} உடன் அவசர முன்னுரிமையில் பதிவு செய்யப்பட்டது. "
            "வாகன மறுவழித்தடத்திற்கு மேற்பார்வையாளருக்கு தகவல் தெரிவிக்கப்பட்டுள்ளது."
        ),
        "hazard_success": (
            "அவசர அறிவிப்பு: ஆபத்தான கழிவு புகார் எண் {short_id} உடன் பதிவு செய்யப்பட்டது. "
            "பாதுகாப்பு நெறிமுறைகளின்படி, இது சான்றளிக்கப்பட்ட ஆபத்தான கழிவு நிபுணருக்கு மாற்றப்பட்டுள்ளது. "
            "ஆய்வுக்குழு அனுப்பப்பட்டுள்ளது."
        ),
        "invalid_input": "தவறான தேர்வு. தயவுசெய்து கவனித்து மீண்டும் முயற்சி செய்யவும்.",
        "timeout": "எந்த உள்ளீடும் பெறப்படவில்லை. தயவுசெய்து தேர்ந்தெடுக்கவும்.",
        "max_retries": "அனுமதிக்கப்பட்ட முயற்சிகள் முடிவடைந்தன. உங்கள் பாதுகாப்பிற்காக அழைப்பு துண்டிக்கப்படுகிறது. வணக்கம்.",
        "goodbye": "தூய்மை AI ஐ தொடர்பு கொண்டதற்கு நன்றி. பாதுகாப்பான சூழல், பொறுப்பான நிர்வாகம். வணக்கம்.",
    }
}

def get_prompt(lang: str, key: str, **kwargs) -> str:
    """Retrieve localized prompt with fallback to English."""
    selected_lang = lang if lang in PROMPTS else "en"
    text = PROMPTS[selected_lang].get(key, PROMPTS["en"].get(key, ""))
    if kwargs:
        try:
            return text.format(**kwargs)
        except Exception:
            return text
    return text
