# StadiumAI — AI-Powered Stadium Operations Platform for FIFA World Cup 2026

> **PromptWars Virtual · Build with AI · Google for Developers · H2S**
> Enterprise-grade GenAI console for stadium operations — powered by **Google Gemini (Vertex AI)** and designed for the 104 matches of FIFA World Cup 2026 across 16 host cities.

![StadiumAI Landing](https://images.pexels.com/photos/14460275/pexels-photo-14460275.jpeg)

---

## 🎯 Problem Statement

> Build a GenAI-enabled solution that enhances stadium operations and the tournament experience for fans, organizers, volunteers, and venue staff during FIFA World Cup 2026.

**Focus areas:** Stadium Navigation · Crowd Management · Transportation · Accessibility · Sustainability · Multilingual Assistance · Operational Intelligence · Real-time Decision Support.

## 🏆 What StadiumAI is

Not a demo. Not a toy. StadiumAI is a **production-grade, role-based enterprise SaaS console** that a host city could realistically deploy for FIFA WC 2026.

**Four personas, four consoles, one AI brain:**

| Persona | What they get |
| --- | --- |
| **Fan** | Seat-aware navigator, transport ETA, multilingual concierge, shareable AI match recap card |
| **Organizer** | Command Center KPIs, crowd forecasting, ops recommendations, sustainability & transport intelligence |
| **Volunteer** | Task feed with AI tips, quick-map, phrase suggestions, escalation coaching |
| **Venue Staff** | Live incident stream (AI-classified severity & category), dispatch recommendations, heatmap |

---

## 🧠 Google AI & Cloud Services Used

| Service | Role in StadiumAI |
| --- | --- |
| **Gemini 2.5 Flash (Vertex AI)** | Streaming multi-turn assistant, incident classification, translation, match recap, ops recommendations |
| **Emergent LLM Key** | Universal auth layer to Gemini (single key across models) |
| **Firebase Auth** *(migration-ready)* | Role-aware sign-in |
| **Firestore** *(migration-ready)* | Chat memory, incidents, announcements |
| **Firebase Hosting / Cloud Run** *(deploy target)* | Static + SSR hosting |
| **Cloud Functions** *(planned)* | On-write FCM push, scheduled AI reports |
| **Google Maps + Places + Geocoding** *(pluggable)* | Outside-stadium transport view |
| **Web Speech API** *(browser)* | Voice input & TTS read-aloud |

---

## 🏗️ Architecture

```
                          ┌────────────────────────────┐
   React 19 + Tailwind    │  DashboardLayout (Sidebar)  │
   Framer Motion          │  ├── /app          Dashboard│
   Shadcn/UI · Recharts   │  ├── /navigator    SVG map  │
                          │  ├── /crowd        Heatmap  │
                          │  ├── /transport    Planner  │
                          │  ├── /sustainability        │
                          │  ├── /operations   Incidents│
                          │  ├── /accessibility         │
                          │  ├── /assistant    Chat     │
                          │  └── /recap        Recap    │
                          └────────────┬───────────────┘
                                       │ REST + SSE
                          ┌────────────▼───────────────┐
                          │  FastAPI  /api             │
                          │  ├── /dashboard/*          │
                          │  ├── /crowd/*              │
                          │  ├── /transport/*          │
                          │  ├── /sustainability/*     │
                          │  ├── /incidents (POST→AI)  │
                          │  ├── /ai/chat/stream (SSE) │
                          │  ├── /ai/recap  (JSON)     │
                          │  └── /ai/translate         │
                          └───────┬──────────┬─────────┘
                                  │          │
                       ┌──────────▼──┐   ┌───▼────────────────┐
                       │  MongoDB    │   │  Google Gemini      │
                       │  (chat,     │   │  gemini-2.5-flash   │
                       │  incidents) │   │  via emergent SDK   │
                       └─────────────┘   └────────────────────┘
```

---

## 🤖 Gemini Prompt Flow

**1. Role-aware system prompts** — one per persona
```python
ROLE_SYSTEM_PROMPTS = {
  "fan": "You are StadiumAI, an AI concierge for football fans…",
  "organizer": "You are StadiumAI-Ops, an operational co-pilot…",
  "volunteer": "You are StadiumAI-Buddy, an assistant for volunteers…",
  "staff": "You are StadiumAI-Command, an assistant for venue staff…",
}
```

**2. Streaming SSE chat** — token-by-token to the browser
```python
async for ev in chat.stream_message(UserMessage(text=req.message)):
    if isinstance(ev, TextDelta):
        yield f"data: {json.dumps({'delta': ev.content})}\n\n"
```

**3. Structured JSON prompt for AI Match Recap** — Gemini returns strict schema (title / recap / moment / sentiment / hashtags).

**4. Incident classification prompt** — Gemini returns single-sentence action verb starting with a dispatch verb, max 30 words.

**5. Translation prompt** — "Reply with ONLY the translated text, no preface." Works across `en/es/fr/pt/ar/de/ja/hi`.

---

## ✨ Signature Features

- 🎛 **Command Center** — live KPIs (attendance, transport on-time, alerts, carbon, AI status), 12-h attendance area chart, activity feed, Gemini recommendations.
- 🗺 **Interactive SVG Stadium Navigator** — clickable POIs, animated Bézier path, wheelchair-friendly route toggle, per-zone risk chips.
- 📡 **Crowd Intelligence** — canvas radial heat blobs colored by AI-classified risk, 30-min density line forecast, surge prediction.
- 🚌 **Transportation Intelligence** — metro/bus/parking/rideshare/walking cards with ETA + live capacity bars.
- 🌿 **Sustainability** — carbon/energy/solar/water/recycled KPIs, Recharts breakdown, 3 Gemini reduction recommendations.
- 🛡 **Operations Center** — report an incident → **Gemini classifies severity & category** → returns single-sentence dispatch recommendation. Volunteer task list with AI tips.
- ♿ **Accessibility Suite** — high-contrast toggle, font scaling, reduced motion, 8 languages, TTS sample, assistance services grid.
- 🎙 **AI Assistant** — SSE streaming, voice input (`SpeechRecognition`), TTS read-aloud, role-aware suggested prompts, session memory.
- 🎉 **Fan Delight — AI Match Recap** *(viral share hook)* — Gemini writes a poetic 3-sentence recap + moment + crowd euphoria score + hashtags, wrapped in a shareable card.

---

## 🧭 Local Development

```bash
# Backend
cd backend
pip install -r requirements.txt
# add EMERGENT_LLM_KEY to backend/.env
uvicorn server:app --reload --port 8001

# Frontend
cd frontend
yarn install
# REACT_APP_BACKEND_URL is in frontend/.env
yarn start
```

MongoDB is expected on `mongodb://localhost:27017` (see `backend/.env`).

## 🚀 Firebase Deploy Path (migration-ready)

1. `firebase init` → Hosting + Functions + Firestore
2. Replace `AuthContext.jsx` role-select with `signInWithPopup` / `signInWithEmailAndPassword`
3. Migrate the two Mongo collections (`incidents`, `chat_messages`) → Firestore
4. Move Python endpoints into `functions/` (Cloud Functions Python runtime) OR keep FastAPI on Cloud Run and point `REACT_APP_BACKEND_URL` at the Cloud Run URL
5. Add FCM: register `firebase-messaging-sw.js`, subscribe per role, trigger from a Firestore-write Cloud Function on `announcements`.

---

## 📊 Evaluation Framework Fit

| Signal | How StadiumAI scores |
| --- | --- |
| **Code Quality** | Modular hooks/context/services, `data-testid` on all interactive elements, ES lint clean on our files |
| **Security** | CORS, input validation via Pydantic, no secrets in FE, env-driven config |
| **Efficiency** | SSE token streaming, hooked polling for KPIs, canvas heatmap (no heavy libs) |
| **Testing** | Backend 18/18 endpoints passing (`test_reports/iteration_1.json`) |
| **Accessibility** | WCAG-aware: HC toggle, font scale, reduced motion, TTS, language selector, keyboard focus rings |
| **Problem Statement Alignment** | Every focus area covered: nav, crowd, transport, accessibility, sustainability, multilingual, ops, real-time |
| **Google Services Usage** | Gemini in 5 flows (chat, classify, recap, translate, recs); Firebase migration path documented |

---

## 🛠️ Tool Usage Enforcement (as per submission rules)

- **Emergent AI (E1)** — full-stack scaffolding, agent-driven testing.
- **Google Gemini (via Vertex-compatible SDK)** — all AI content generation (chat, classify, recap, translate).
- **Cloud Run / Firebase Hosting** — deploy targets for FastAPI + React.
- **Firebase Studio** — recommended for the migration branch when going Firebase-native.

**What GenAI handled** — role-aware conversation, incident classification, match recap, translations, ops recommendations, streaming tokens.
**What humans designed** — UX/IA, data models, prompt engineering (system prompts, JSON schema constraints), heatmap math, WCAG toggles, security posture.

---

## 📁 Directory Map

```
backend/
├── server.py              # FastAPI + Gemini + Mongo — single-file, modular sections
└── requirements.txt

frontend/
├── src/
│   ├── App.js             # Router + providers
│   ├── context/           # Auth, Accessibility
│   ├── hooks/             # useFetch
│   ├── lib/               # api client
│   ├── components/
│   │   ├── layout/        # Sidebar, Topbar, DashboardLayout
│   │   ├── ai/            # AIChatDock (streaming + voice)
│   │   ├── cards/         # KpiCard
│   │   └── maps/          # StadiumSVG, CrowdHeatmap (canvas)
│   └── pages/             # Landing, Login, Dashboard, Navigator, Crowd,
│                          # Transport, Sustainability, Operations,
│                          # AccessibilityPage, AssistantPage, MatchRecap
└── public/
    ├── manifest.json      # PWA
    └── favicon.svg
```

## 📷 Demo Script (60 seconds)

1. Land → *"AI Operations Layer for FIFA World Cup 2026"* → **Launch Console**
2. Pick **Organizer** → Command Center → point at 5 KPIs + AI recommendations
3. **Crowd Intelligence** → heatmap + Gemini surge prediction + 30-min forecast
4. **Operations** → type an incident (e.g. *"Chest pain at Section 214"*) → Gemini classifies **medical / high** with a dispatch sentence in 3 sec
5. **AI Co-Pilot** → *"Which zones need more volunteers now?"* → streaming answer
6. Switch to **Fan** → **AI Match Recap** → generate → **Share**
7. **Accessibility** → toggle high contrast + TTS sample

---

## 📜 License

MIT © 2026 — Built for PromptWars Virtual.
