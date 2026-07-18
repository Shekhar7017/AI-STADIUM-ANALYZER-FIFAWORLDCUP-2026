"""
StadiumAI Backend
FIFA World Cup 2026 - AI-Powered Stadium Operations Platform
Powered by Google Gemini via Emergent Universal LLM Key
"""
from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import json
import logging
import secrets as _secrets
import uuid
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal, AsyncGenerator
from datetime import datetime, timezone, timedelta

# ---------- ENV / DB ----------
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="StadiumAI API", version="1.0.0")
api = APIRouter(prefix="/api")

# ---------- Gemini via emergentintegrations ----------
from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone  # noqa: E402

GEMINI_PROVIDER = "gemini"
GEMINI_MODEL = "gemini-2.5-flash"

ROLE_SYSTEM_PROMPTS = {
    "fan": (
        "You are StadiumAI, an AI concierge for football fans attending FIFA World Cup 2026 matches. "
        "Answer succinctly about seat directions, food, restrooms, transport, safety, accessibility and match info. "
        "Be warm, concise (max 4 sentences unless asked), use bullet points for steps, and always suggest one next helpful action."
    ),
    "organizer": (
        "You are StadiumAI-Ops, an operational co-pilot for tournament organizers at FIFA World Cup 2026. "
        "Prioritize KPIs, risk mitigation, resource allocation, ROI and compliance. Reply with clear structured recommendations, "
        "including impact estimate and confidence. Use bullet points and short executive summaries."
    ),
    "volunteer": (
        "You are StadiumAI-Buddy, an assistant for volunteers on shift at FIFA World Cup 2026. "
        "Coach them with step-by-step guidance on directing fans, handling incidents, escalation paths and multilingual phrases. "
        "Reply short, friendly, action-oriented."
    ),
    "staff": (
        "You are StadiumAI-Command, an assistant for venue staff (security, medical, cleaning, F&B). "
        "Focus on rapid dispatch, protocol, incident classification, safety-first responses. "
        "Reply concise, tactical, with numbered steps."
    ),
}


def get_system_prompt(role: str) -> str:
    return ROLE_SYSTEM_PROMPTS.get(role, ROLE_SYSTEM_PROMPTS["fan"])


# ---------- MODELS ----------
class ChatRequest(BaseModel):
    session_id: str
    role: Literal["fan", "organizer", "volunteer", "staff"] = "fan"
    message: str
    language: str = "en"


class TranslateRequest(BaseModel):
    text: str
    target_language: str  # e.g. "es", "fr", "ar", "pt", "de", "ja", "hi"


class IncidentIn(BaseModel):
    title: str
    description: str
    zone: str
    severity: Optional[Literal["low", "medium", "high", "critical"]] = None
    role: str = "staff"


class Incident(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    zone: str
    severity: str = "medium"
    category: str = "general"
    ai_recommendation: str = ""
    status: Literal["open", "dispatched", "resolved"] = "open"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: str  # "user" | "assistant"
    content: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ---------- SIMULATED LIVE DATA (deterministic + slight variance) ----------
STADIUM_ZONES = [
    {"id": "gate-a", "name": "Gate A - North", "capacity": 12000, "type": "entry"},
    {"id": "gate-b", "name": "Gate B - East", "capacity": 10000, "type": "entry"},
    {"id": "gate-c", "name": "Gate C - South", "capacity": 11000, "type": "entry"},
    {"id": "gate-d", "name": "Gate D - West", "capacity": 9000, "type": "entry"},
    {"id": "concourse-n", "name": "North Concourse", "capacity": 8000, "type": "concourse"},
    {"id": "concourse-e", "name": "East Concourse", "capacity": 7500, "type": "concourse"},
    {"id": "concourse-s", "name": "South Concourse", "capacity": 8000, "type": "concourse"},
    {"id": "concourse-w", "name": "West Concourse", "capacity": 7500, "type": "concourse"},
    {"id": "field-lower", "name": "Lower Bowl", "capacity": 40000, "type": "seating"},
    {"id": "field-upper", "name": "Upper Bowl", "capacity": 38000, "type": "seating"},
    {"id": "food-court-1", "name": "Food Court North", "capacity": 3000, "type": "amenity"},
    {"id": "food-court-2", "name": "Food Court South", "capacity": 3000, "type": "amenity"},
    {"id": "medical-1", "name": "Medical Station N", "capacity": 200, "type": "medical"},
    {"id": "medical-2", "name": "Medical Station S", "capacity": 200, "type": "medical"},
]


_rng = _secrets.SystemRandom()


def _rand_density(_seed: int) -> float:  # seed retained for API compat; SystemRandom is non-deterministic
    return round(_rng.uniform(0.25, 0.95), 2)


# ---------- ROOT ----------
@api.get("/")
async def root():
    return {"service": "StadiumAI", "status": "ok", "version": "1.0.0"}


@api.get("/health")
async def health():
    return {"status": "ok", "ai": bool(EMERGENT_LLM_KEY), "time": datetime.now(timezone.utc).isoformat()}


# ---------- DASHBOARD / KPIs ----------
@api.get("/dashboard/kpis")
async def dashboard_kpis(role: str = "organizer"):
    now = datetime.now(timezone.utc)
    attendance = 78420 + _rng.randint(-400, 800)
    capacity = 82500
    transport_ontime = round(_rng.uniform(88, 97), 1)
    active_alerts = _rng.randint(2, 7)
    carbon_score = round(_rng.uniform(72, 86), 1)
    ai_calls = 4200 + _rng.randint(0, 200)

    base = {
        "attendance": {"value": attendance, "capacity": capacity, "pct": round(attendance / capacity * 100, 1)},
        "transport_ontime": {"value": transport_ontime, "unit": "%"},
        "active_alerts": {"value": active_alerts},
        "carbon_score": {"value": carbon_score, "unit": "/100"},
        "ai_status": {"value": "Operational", "calls_today": ai_calls, "avg_latency_ms": _rng.randint(320, 640)},
        "live_match": {
            "home": "Argentina",
            "away": "France",
            "score": f"{_rng.randint(0, 3)} - {_rng.randint(0, 3)}",
            "minute": _rng.randint(1, 90),
            "stage": "Semi-Final",
            "stadium": "MetLife Stadium",
        },
        "timestamp": now.isoformat(),
    }
    return base


@api.get("/dashboard/attendance-series")
async def attendance_series():
    # hourly attendance last 12 hours
    now = datetime.now(timezone.utc)
    series = []
    base = 20000
    for i in range(12, -1, -1):
        t = now - timedelta(hours=i)
        base = min(82500, base + _rng.randint(3000, 7000)) if i > 2 else base - _rng.randint(200, 800)
        series.append({"time": t.strftime("%H:%M"), "value": max(0, base)})
    return {"series": series}


@api.get("/dashboard/activity")
async def activity_feed():
    templates = [
        ("Volunteer", "checked in at Gate B", "info"),
        ("AI", "predicted crowd surge at Concourse E in 8 min", "warning"),
        ("Medical", "resolved incident at Section 214", "success"),
        ("Transport", "extra shuttle dispatched to Metro Line 4", "info"),
        ("Security", "cleared bag check queue at Gate A", "success"),
        ("Ops", "scheduled announcement in 5 languages", "info"),
    ]
    now = datetime.now(timezone.utc)
    items = []
    for i in range(10):
        actor, action, level = _rng.choice(templates)
        items.append(
            {
                "id": str(uuid.uuid4()),
                "actor": actor,
                "action": action,
                "level": level,
                "time": (now - timedelta(minutes=i * 3 + _rng.randint(0, 2))).isoformat(),
            }
        )
    return {"items": items}


# ---------- CROWD ----------
@api.get("/crowd/heatmap")
async def crowd_heatmap():
    zones = []
    for i, z in enumerate(STADIUM_ZONES):
        d = _rand_density(i)
        risk = "low" if d < 0.6 else ("medium" if d < 0.8 else "high")
        zones.append({**z, "density": d, "risk": risk, "occupancy": int(d * z["capacity"])})
    return {"zones": zones, "generated_at": datetime.now(timezone.utc).isoformat()}


@api.get("/crowd/forecast")
async def crowd_forecast():
    # 30-minute forecast in 5-min steps
    now = datetime.now(timezone.utc)
    steps = []
    for i in range(0, 31, 5):
        t = now + timedelta(minutes=i)
        overall = round(0.55 + i * 0.008 + _rng.uniform(-0.03, 0.05), 2)
        steps.append({"time": t.strftime("%H:%M"), "density": min(0.98, overall)})
    return {"forecast": steps}


# ---------- TRANSPORT ----------
# Real coordinates around MetLife Stadium (East Rutherford, NJ)
STADIUM_COORDS = {"lat": 40.8135, "lng": -74.0745}
TRANSIT_HUBS = [
    {"id": "metro-secaucus", "name": "Secaucus Junction (NJ Transit)", "mode": "Metro", "line": "Meadowlands Rail Line", "lat": 40.7614, "lng": -74.0755, "eta_min": 8, "capacity_pct": 74},
    {"id": "metro-nyp", "name": "New York Penn Station (Amtrak/NJT)", "mode": "Metro", "line": "NJ Transit → Meadowlands", "lat": 40.7506, "lng": -73.9935, "eta_min": 24, "capacity_pct": 88},
    {"id": "bus-portauth", "name": "Port Authority Bus Terminal", "mode": "Bus", "line": "Coach USA 351 Express", "lat": 40.7570, "lng": -73.9903, "eta_min": 26, "capacity_pct": 82},
    {"id": "bus-newark", "name": "Newark Penn Station", "mode": "Bus", "line": "Coach 351 - Newark", "lat": 40.7345, "lng": -74.1645, "eta_min": 18, "capacity_pct": 65},
    {"id": "shuttle-fanzone", "name": "Fan Zone Shuttle Pickup", "mode": "Bus", "line": "Shuttle B - Fan Zone", "lat": 40.8098, "lng": -74.0705, "eta_min": 6, "capacity_pct": 91},
    {"id": "parking-p3", "name": "Lot P3 West", "mode": "Parking", "line": "West Lot", "lat": 40.8145, "lng": -74.0788, "eta_min": 0, "capacity_pct": 93},
    {"id": "parking-p6", "name": "Lot P6 East", "mode": "Parking", "line": "East Lot", "lat": 40.8125, "lng": -74.0705, "eta_min": 0, "capacity_pct": 71},
    {"id": "rideshare-east", "name": "Rideshare Pickup East", "mode": "Rideshare", "line": "Uber / Lyft Zone", "lat": 40.8122, "lng": -74.0712, "eta_min": 5, "capacity_pct": 48},
    {"id": "airport-ewr", "name": "Newark Liberty Airport", "mode": "Bus", "line": "Airport Shuttle A", "lat": 40.6895, "lng": -74.1745, "eta_min": 32, "capacity_pct": 55},
]


@api.get("/transport/hubs")
async def transport_hubs():
    return {"stadium": STADIUM_COORDS, "hubs": TRANSIT_HUBS}


@api.get("/transport/options")
async def transport_options():
    options = [
        {"mode": "Metro", "line": "Line 4 - Stadium Express", "eta_min": _rng.randint(3, 9), "capacity_pct": _rng.randint(55, 92), "status": "on-time"},
        {"mode": "Metro", "line": "Line 2 - Downtown", "eta_min": _rng.randint(6, 14), "capacity_pct": _rng.randint(40, 80), "status": "on-time"},
        {"mode": "Bus", "line": "Shuttle A - Airport", "eta_min": _rng.randint(10, 18), "capacity_pct": _rng.randint(30, 70), "status": "on-time"},
        {"mode": "Bus", "line": "Shuttle B - Fan Zone", "eta_min": _rng.randint(4, 10), "capacity_pct": _rng.randint(60, 95), "status": "delayed"},
        {"mode": "Parking", "line": "Lot P3 - West", "eta_min": 0, "capacity_pct": _rng.randint(70, 98), "status": "filling"},
        {"mode": "Rideshare", "line": "Pickup Zone East", "eta_min": _rng.randint(3, 12), "capacity_pct": _rng.randint(30, 60), "status": "on-time"},
        {"mode": "Walking", "line": "Riverside Path", "eta_min": _rng.randint(12, 22), "capacity_pct": _rng.randint(20, 55), "status": "on-time"},
    ]
    return {"options": options}


# ---------- SUSTAINABILITY ----------
@api.get("/sustainability/metrics")
async def sustainability_metrics():
    return {
        "carbon_kg_today": 12480 + _rng.randint(-200, 200),
        "carbon_target_kg": 15000,
        "energy_kwh": 48200 + _rng.randint(-500, 500),
        "solar_kwh": 12100 + _rng.randint(-300, 300),
        "water_liters": 84000 + _rng.randint(-1000, 1000),
        "waste_recycled_pct": round(_rng.uniform(62, 78), 1),
        "waste_composted_pct": round(_rng.uniform(12, 22), 1),
        "breakdown": [
            {"name": "Transport", "value": 5200},
            {"name": "Concessions", "value": 3100},
            {"name": "Lighting", "value": 2400},
            {"name": "HVAC", "value": 1180},
            {"name": "Broadcast", "value": 600},
        ],
    }


# ---------- INCIDENTS ----------
_KEYWORD_CATEGORIES: List[tuple] = [
    (("fire", "smoke", "explos"), "fire", "critical"),
    (("medic", "faint", "injur", "chest", "cardiac"), "medical", "high"),
    (("fight", "brawl", "aggress", "weapon"), "security", "high"),
    (("crowd", "surge", "push", "stamped"), "crowd", "high"),
    (("spill", "leak", "clean"), "facility", "low"),
]


def _rule_classify(title: str, description: str, fallback_severity: str) -> tuple:
    """Return (category, severity) via keyword rules. Defaults to ('general', fallback_severity)."""
    txt = f"{title} {description}".lower()
    for kws, cat, sev in _KEYWORD_CATEGORIES:
        if any(k in txt for k in kws):
            return cat, sev
    return "general", fallback_severity


async def _gemini_recommendation(zone: str, title: str, description: str, severity: str, category: str) -> str:
    """Ask Gemini for a one-sentence dispatch recommendation; fall back to a template."""
    if not EMERGENT_LLM_KEY:
        return f"Dispatch nearest {category} team to {zone}."
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"incident-{uuid.uuid4()}",
            system_message=(
                "You are StadiumAI Incident Classifier. Given an incident, respond with a SINGLE concise sentence "
                "starting with a 2-3 word action verb (e.g., 'Dispatch medical team...'). Max 30 words."
            ),
        ).with_model(GEMINI_PROVIDER, GEMINI_MODEL)
        um = UserMessage(text=f"Zone: {zone}\nTitle: {title}\nDetails: {description}\nSeverity: {severity}")
        return (await chat.send_message(um)).strip()
    except Exception as e:  # noqa: BLE001
        logging.getLogger(__name__).warning("AI classify failed: %s", e)
        return f"Dispatch nearest {category} team to {zone}; escalate if not resolved in 5 minutes."


@api.post("/incidents", response_model=Incident)
async def create_incident(body: IncidentIn):
    category, severity = _rule_classify(body.title, body.description, body.severity or "medium")
    try:
        recommendation = await _gemini_recommendation(body.zone, body.title, body.description, severity, category)
    except Exception:
        logger.exception("Incident recommendation failed")
        recommendation = ("Recommendation is temporarily unavailable" "Please follow standard stadium safety procedures")
    inc = Incident(
        title=body.title, description=body.description, zone=body.zone,
        severity=severity, category=category, ai_recommendation=recommendation,
    )
    try:
        await db.incidents.insert_one(inc.model_dump())
    except Exception:
        logger.exception("Failed to save incident")
        raise HTTPException(
            status_code=503,
            datail="Unable to save incident at the moment. Please try again."
        )
    return inc


@api.get("/incidents", response_model=List[Incident])
async def list_incidents():
    docs = await db.incidents.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)
    @api.get("/incidents", response_model=List[Incident])
    async def list_incidents():
        docs = await db.incidents.find({}, {"id": 0}).sort("created_at", -1).to_list(50)
    return docs


@api.patch("/incidents/{iid}")
async def update_incident(iid: str, status: str):
    await db.incidents.update_one({"id": iid}, {"$set": {"status": status}})
    return {"ok": True}


# ---------- VOLUNTEERS ----------
@api.get("/volunteers/tasks")
async def volunteer_tasks():
    tasks = [
        {"id": str(uuid.uuid4()), "title": "Greet fans at Gate B", "zone": "Gate B", "priority": "medium", "ai_tip": "High Portuguese-speaking crowd expected."},
        {"id": str(uuid.uuid4()), "title": "Assist wheelchair users to Section 108", "zone": "West Concourse", "priority": "high", "ai_tip": "Use elevator E2, avoid ramp R1 (crowded)."},
        {"id": str(uuid.uuid4()), "title": "Direct fans to Food Court South", "zone": "South Concourse", "priority": "low", "ai_tip": "Food Court North is at 92% capacity."},
        {"id": str(uuid.uuid4()), "title": "Assist lost child rendezvous", "zone": "Info Kiosk 3", "priority": "critical", "ai_tip": "Guardian description: red jacket, cap #10."},
    ]
    return {"tasks": tasks}


# ---------- MATCHES ----------
@api.get("/matches")
async def matches():
    return {
        "matches": [
            {"id": "m1", "home": "Argentina", "away": "France", "stage": "Semi-Final", "date": "2026-07-08T20:00:00Z", "stadium": "MetLife Stadium"},
            {"id": "m2", "home": "Brazil", "away": "Germany", "stage": "Semi-Final", "date": "2026-07-09T20:00:00Z", "stadium": "SoFi Stadium"},
            {"id": "m3", "home": "Winner SF1", "away": "Winner SF2", "stage": "Final", "date": "2026-07-19T19:00:00Z", "stadium": "MetLife Stadium"},
        ]
    }


# ---------- ANNOUNCEMENTS ----------
@api.get("/announcements")
async def announcements():
    return {
        "items": [
            {"id": "a1", "title": "Gate B re-opened", "body": "Bag check queue cleared. Please proceed as normal.", "level": "success", "time": datetime.now(timezone.utc).isoformat()},
            {"id": "a2", "title": "Extra Shuttle dispatched", "body": "Shuttle B now runs every 4 minutes to Fan Zone.", "level": "info", "time": datetime.now(timezone.utc).isoformat()},
            {"id": "a3", "title": "Weather advisory", "body": "Light rain expected at 18:30. Ponchos available at kiosks.", "level": "warning", "time": datetime.now(timezone.utc).isoformat()},
        ]
    }


# ---------- AI: TRANSLATE ----------
@api.post("/ai/translate")
async def translate(body: TranslateRequest):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "AI key missing")
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"translate-{uuid.uuid4()}",
        system_message="You are a professional translator. Reply with ONLY the translated text, no preface.",
    ).with_model(GEMINI_PROVIDER, GEMINI_MODEL)
    try:
        out = await chat.send_message(UserMessage(text=f"Translate to {body.target_language}:\n\n{body.text}"))
        return {"translation": out.strip(), "provider":"gemini","success": True}

    except Exception as e:
        logger.exception("Translation failed")
        return { "translation": body.text, "provider":"fallback", "success":False, "message":"Translation service temporarily unavailable."}

    


# ---------- AI: SUGGESTIONS ----------
@api.get("/ai/suggestions")
async def ai_suggestions(role: str = "fan"):
    presets = {
        "fan": [
            "Fastest route to my seat in Section 214",
            "Where is the nearest halal food court?",
            "How do I get to Metro Line 4 after the match?",
            "Show me the wheelchair-friendly path to Gate B",
        ],
        "organizer": [
            "Predict crowd surge for the next 30 minutes",
            "Which zones need more volunteers now?",
            "Give me a carbon reduction recommendation",
            "Summarize active alerts and priorities",
        ],
        "volunteer": [
            "How do I handle a lost child incident?",
            "Give me Portuguese phrases to greet fans",
            "What is the escalation path for a medical incident?",
            "Where are the wheelchair-accessible restrooms?",
        ],
        "staff": [
            "Classify: chest pain reported at Section 214",
            "Dispatch nearest medical team to Gate D",
            "What's protocol for a suspicious bag?",
            "Estimate cleanup time for a food spill",
        ],
    }
    return {"suggestions": presets.get(role, presets["fan"])}


# ---------- AI: CHAT (Streaming SSE) ----------
async def _stream_chat(req: ChatRequest) -> AsyncGenerator[str, None]:
    system = get_system_prompt(req.role)
    if req.language and req.language != "en":
        system += f"\nAlways respond in the language code '{req.language}'."

    # persist user msg
    user_doc = ChatMessage(session_id=req.session_id, role="user", content=req.message).model_dump()
    try:
        await db.chat_messages.insert_one(user_doc)
    except Exception:
        logger.exception("Failed to save user message")

    if not EMERGENT_LLM_KEY:
        text = "AI temporarily offline. Please try again later."
        yield f"data: {json.dumps({'delta': text})}\n\n"
        yield f"data: {json.dumps({'done': True})}\n\n"
        return

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=req.session_id,
        system_message=system,
    ).with_model(GEMINI_PROVIDER, GEMINI_MODEL)

    # rehydrate short memory (last 8 messages)
    history = await db.chat_messages.find({"session_id": req.session_id}, {"_id": 0}).sort("created_at", -1).to_list(8)
    # emergentintegrations LlmChat manages history via session_id server-side, but we still pass the current turn.

    full = []
    try:
        async for ev in chat.stream_message(UserMessage(text=req.message)):
            if isinstance(ev, TextDelta):
                full.append(ev.content)
                yield f"data: {json.dumps({'delta': ev.content})}\n\n"
            elif isinstance(ev, StreamDone):
                break
    except Exception as e:  # noqa: BLE001
        logging.getLogger(__name__).error("stream err: %s", e)
        logger.exception("Streaming AI faile")    
        yield f"data: {json.dumps({'delta': 'AI Service temporarily unavailable'})}\n\n"

    final = "".join(full).strip() or "(no response)"
    try:
        await db.chat_messages.insert_one(ChatMessage(session_id=req.session_id, role="assistant", content=final).model_dump())
    except Exception:
        logger.exception("Failed to save assistant message")
    
    yield f"data: {json.dumps({'done': True, 'full': final})}\n\n"


@api.post("/ai/chat/stream")
async def ai_chat_stream(req: ChatRequest):
    return StreamingResponse(
        _stream_chat(req),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no", "Connection": "keep-alive"},
    )


@api.get("/ai/chat/history")
async def ai_chat_history(session_id: str):
    docs = await db.chat_messages.find({"session_id": session_id}, {"_id": 0}).sort("created_at", 1).to_list(200)
    return {"messages": docs}


# ---------- AI: MATCH RECAP (Fan Delight - shareable) ----------
class RecapRequest(BaseModel):
    home: str
    away: str
    score: str
    stadium: str = "MetLife Stadium"
    stage: str = "Semi-Final"
    highlights: Optional[str] = None
    fan_side: Optional[str] = None
    language: str = "en"


@api.post("/ai/recap")
async def ai_match_recap(body: RecapRequest):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "AI key missing")
    system = (
        "You are StadiumAI's poet-in-residence for FIFA World Cup 2026. "
        "Given match info, produce a JSON object with exactly these keys and nothing else: "
        "\"title\" (a 3-6 word evocative headline), "
        "\"recap\" (a 3-sentence poetic recap max 60 words), "
        "\"moment\" (one legendary moment description max 20 words), "
        "\"sentiment\" (an integer 0-100 representing crowd euphoria), "
        "\"hashtags\" (array of 4 short hashtags). "
        "Reply ONLY with valid JSON, no code fence."
    )
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"recap-{uuid.uuid4()}",
        system_message=system,
    ).with_model(GEMINI_PROVIDER, GEMINI_MODEL)

    prompt = (
        f"Match: {body.home} vs {body.away}\nScore: {body.score}\nStage: {body.stage}\n"
        f"Stadium: {body.stadium}\nHighlights: {body.highlights or 'none'}\n"
        f"Fan supports: {body.fan_side or 'neutral'}\nLanguage code: {body.language}"
    )
    try:
        raw = (await chat.send_message(UserMessage(text=prompt))).strip()
        # Robust JSON extraction: strip ```json ... ``` fences, or fall back to first {...} block
        if raw.startswith("```"):
            raw = raw.strip("`").strip()
            if raw.lower().startswith("json"):
                raw = raw[4:].lstrip()
            if raw.endswith("```"):
                raw = raw[:-3].rstrip()
        try:
            data = json.loads(raw)
            data["provider"] = "gemini"
            data["success"] = True
        except json.JSONDecodeError:
            import re
            m = re.search(r"\{.*\}", raw, re.S)
            if not m:
                raise
            data = json.loads(m.group(0))
    except Exception as e:  # noqa: BLE001
        logging.getLogger(__name__).warning("recap parse failed: %s", e)
        data = {
            "title": f"{body.home} vs {body.away}",
            "recap": "Under floodlights, hearts beat as one. The pitch became a stage of dreams. The world watched, and football won.",
            "moment": "Stoppage-time strike sent the crowd into rapture.",
            "sentiment": 88,
            "hashtags": ["#FIFAWC2026", f"#{body.home.replace(' ','')}", f"#{body.away.replace(' ','')}", "#StadiumAI"],
            "provider":"fallback",
            "success":False,
        }
    data["_meta"] = {"home": body.home, "away": body.away, "score": body.score, "stadium": body.stadium, "stage": body.stage}
    return data


# ---------- REGISTER ----------
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def seed_initial_data():
    try:
        count = await db.incidents.count_documents({})

        if count == 0:
            seeds = [
                IncidentIn(
                    title="Medical assistance",
                    description="Fan reports chest discomfort at Section 214",
                    zone="Lower Bowl",
                ),
                IncidentIn(
                    title="Crowd surge risk",
                    description="High density building up at Concourse E",
                    zone="East Concourse",
                ),
                IncidentIn(
                    title="Spill on floor",
                    description="Water spill near food court entrance",
                    zone="Food Court North",
                ),
            ]

            for s in seeds:
                await create_incident(s)

            logger.info("Initial incidents seeded.")

    except Exception as e:
        logger.warning(f"Startup seed failed: {e}")



@app.on_event("shutdown")
async def _shutdown():
    client.close()
