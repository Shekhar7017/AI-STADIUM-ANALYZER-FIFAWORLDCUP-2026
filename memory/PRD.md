# StadiumAI — Product Requirements Document

**Tagline:** AI-Powered Stadium Operations Platform for FIFA World Cup 2026
**Repo:** /app · **Session:** 2026-01-16 · **Status:** MVP shipped, backend 18/18 tested (100%)

## Original Problem Statement
Build a GenAI-enabled solution that enhances stadium operations and the tournament experience for fans, organizers, volunteers, and venue staff, powered by Google Gemini (Vertex AI). Focus areas: Stadium Navigation, Crowd Management, Transportation, Accessibility, Sustainability, Multilingual Assistance, Operational Intelligence, Real-time Decision Support during FIFA World Cup 2026. Enterprise-grade, production-ready, modular, WCAG-aware.

## Architecture
- **Frontend:** React 19 (CRA) + Tailwind + Shadcn + Framer Motion + Lucide + Recharts + React Router. Fonts: Outfit / Manrope / JetBrains Mono.
- **Backend:** FastAPI (single `server.py`) with `/api` prefix, CORS, SSE streaming.
- **Database:** MongoDB (motor) — collections `incidents`, `chat_messages`.
- **AI:** Google Gemini `gemini-2.5-flash` via `emergentintegrations.LlmChat` with role-aware system prompts and SSE streaming.
- **Voice:** Browser Web Speech (SpeechRecognition + SpeechSynthesis) — client-side.

## User Personas
| Persona | Console |
| --- | --- |
| Fan | My Match, Navigator, Transport, AI Assistant, Accessibility |
| Organizer | Command Center, Crowd Intelligence, Operations, Transport, Sustainability, Stadium Map, AI Co-Pilot |
| Volunteer | My Shift, Task Feed, Stadium Map, AI Buddy, Accessibility |
| Venue Staff | Ops Console, Incidents, Crowd Heatmap, Stadium Map, AI Command |

## Implemented (2026-01-16)
- Premium dark-first design system (grain, glass, staggered motion, custom scrollbar)
- Landing page with hero, features, Gemini & Ops sections, CTA, footer
- Role selector login (Fan/Organizer/Volunteer/Staff)
- Role-based sidebar & AI persona
- Dashboard: live KPIs (attendance, transport on-time, alerts, carbon, AI status), 12-h attendance area chart, live activity feed, live match ribbon, 3 Gemini recommendations
- Interactive SVG Stadium Navigator with clickable POIs, animated route paths, wheelchair-friendly variant, live per-zone risk table
- Crowd Intelligence: canvas heatmap with density-aware radial blobs, risk zone list, 30-min forecast line chart, Gemini surge prediction
- Transportation Planner: metro/bus/parking/rideshare/walking cards with ETA & capacity bar, AI recommendation
- **Google Maps embed in Transport** (via `@vis.gl/react-google-maps`): dark-themed live map centered on MetLife Stadium (40.8135°N, -74.0745°W), 9 real transit hubs (Secaucus Junction, Penn Station NY, Port Authority, Newark Penn, Fan Zone shuttle, Lots P3/P6, Rideshare pickup, EWR airport), color-coded advanced markers per mode, InfoWindow on click, animated dashed polyline route + fit-bounds when a hub is selected, chip strip for quick hub selection. Falls back gracefully when API key is missing.
- Sustainability: carbon, energy, solar, water, recycled stats + Recharts bar breakdown + 3 AI recommendations
- Operations Center: live incident feed with **Gemini-classified** category/severity + **Gemini-generated** action recommendation on incident creation; resolve action; volunteer task list with AI tips
- Accessibility: high-contrast toggle, font scaling, reduced-motion toggle, language selector, TTS sample, assistance services grid
- Streaming AI Chat Dock (persistent floating + inline page): SSE streaming, voice input, TTS read-aloud, role suggestions, multi-lingual — refactored into `useChatStream` hook + `ChatMessageList` + `ChatInputBar` (complexity dropped from 37→<10)
- Multilingual UI language selector (8 languages) + Gemini translate endpoint
- **AI Match Recap** (Fan Delight viral share) — Gemini generates title + 3-sentence poetic recap + moment + sentiment score + hashtags in a share-ready card; Web Share API + clipboard copy; hardened JSON parser
- **Firebase Authentication + Firestore** (Stage 1 migration) — Real signup/signin with Email/Password + Google. New `services/firebase.js` singleton, rewrote `AuthContext` (`signInWithGoogle`, `signInWithEmail`, `signUpWithEmail`, `updateRole`, `signOut`, `loading` state). User profile (uid/email/name/role/photoURL/createdAt) auto-created in Firestore `users/{uid}` on first sign-in. Role switcher in sidebar updates Firestore live. Friendly error toasts for `auth/configuration-not-found`, `auth/unauthorized-domain`, `auth/popup-blocked`. Firebase Analytics initialized on load. **User must enable providers + add authorized domain in Firebase Console** — see `/app/memory/firebase_setup.md`.
- **PWA basics** — manifest.json, SVG favicon, custom title & OG tags
- **README.md** — full PromptWars-ready submission doc with architecture, prompt flow, evaluation-framework fit, demo script
- Global sonner toasts, `data-testid` on all interactive elements
- Code quality: backend `random` → `secrets.SystemRandom`, `AuthContext` `useMemo`, stable keys everywhere, `Crowd` useMemo, extracted `_rule_classify` / `_gemini_recommendation` helpers

## API Surface (all `/api`)
`GET /health` · `GET /dashboard/kpis` · `GET /dashboard/attendance-series` · `GET /dashboard/activity` · `GET /crowd/heatmap` · `GET /crowd/forecast` · `GET /transport/options` · `GET /sustainability/metrics` · `GET/POST /incidents` · `PATCH /incidents/{id}` · `GET /volunteers/tasks` · `GET /matches` · `GET /announcements` · `GET /ai/suggestions` · `POST /ai/chat/stream` (SSE) · `GET /ai/chat/history` · `POST /ai/translate`

## Testing
- Backend: 18/18 endpoints passing (iteration_1.json) — including SSE streaming and Gemini incident classification.
- Frontend: visually verified Landing, Login, Dashboard, Navigator, Crowd, Sustainability, Transport, AI Assistant.

## Backlog (P1/P2)
- P1: Real Firebase Auth + Firestore migration (currently role-select localStorage + Mongo)
- P1: Google Maps embed for outside-stadium transport
- P1: Firebase Cloud Messaging real-time push announcements
- P2: Multiplayer volunteer real-time task board (websocket)
- P2: PWA (offline), Lighthouse >95, PDF export of ops report
- P2: Sign language interpreter video connect
- P2: Sponsor pack (logos on landing) & PromptWars submission collateral (arch diagram, demo script, pitch deck, README, video)

## Next Actions
1. Add Firebase Auth + Firestore migration (if user wants full Firebase)
2. Build architecture / Gemini prompt-flow diagram PNGs for PromptWars submission
3. PWA + Lighthouse tune-up
