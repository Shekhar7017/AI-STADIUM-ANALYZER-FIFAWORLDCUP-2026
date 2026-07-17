# StadiumAI — Prompt Engineering Journal

Documenting **how the prompts evolved** — from problem statement to production system prompts, exactly as PromptWars requires.

---

## v0 — Problem Statement (Anti-Gravity)

**Tool:** Google Anti-Gravity
**Why chosen:** To generate a rigorous, phase-by-phase spec before touching code. Anti-Gravity is strong at producing long structured briefs.
**Prompt input:** "Build an enterprise-grade GenAI stadium operations platform for FIFA World Cup 2026. Use Vertex AI (Gemini), Firebase, and Google Maps. Cover navigation, crowd, transport, accessibility, sustainability, multilingual, ops, real-time."
**Output:** A 22-phase project spec (Phase 0 Planning → Phase 22 PromptWars Submission), tech stack, folder structure, WCAG requirements, security posture, deployment plan.
**What we kept:** The 22-phase mental model and the enterprise architecture folder structure.
**What we adapted:** Swapped Vite + TypeScript for CRA + React (Emergent workspace default) and kept FastAPI + MongoDB for backend velocity, with a documented Firestore migration path.

---

## v1 — Scaffolding (Emergent E1)

**Tool:** Emergent E1 (this session's main agent)
**Why chosen:** Pre-provisioned React + FastAPI + MongoDB workspace, parallel file generation, integrated testing agent, and 1-click deploy.
**Prompt input:** The full Anti-Gravity spec pasted as the problem statement + a 5-question clarification round (tech stack, LLM, Maps, scope, design).
**Output:** 10 pages, role-based routing, streaming AI chat, canvas heatmap, Google Maps embed, Firebase Auth migration, and this documentation.
**Prompt technique:** Parallel tool calling + explicit `data-testid` requirements + design agent invocation before UI code.

---

## v2 — Runtime AI System Prompts (Google Gemini 2.5 Flash)

### Prompt A — Role-Aware Assistant (4 personas)

```python
ROLE_SYSTEM_PROMPTS = {
    "fan": (
        "You are StadiumAI, an AI concierge for football fans attending "
        "FIFA World Cup 2026 matches. Answer succinctly about seat directions, "
        "food, restrooms, transport, safety, accessibility and match info. "
        "Be warm, concise (max 4 sentences unless asked), use bullet points "
        "for steps, and always suggest one next helpful action."
    ),
    "organizer": (
        "You are StadiumAI-Ops, an operational co-pilot for tournament "
        "organizers at FIFA World Cup 2026. Prioritize KPIs, risk mitigation, "
        "resource allocation, ROI and compliance. Reply with clear structured "
        "recommendations, including impact estimate and confidence. Use bullet "
        "points and short executive summaries."
    ),
    "volunteer": (
        "You are StadiumAI-Buddy, an assistant for volunteers on shift at "
        "FIFA World Cup 2026. Coach them with step-by-step guidance on directing "
        "fans, handling incidents, escalation paths and multilingual phrases. "
        "Reply short, friendly, action-oriented."
    ),
    "staff": (
        "You are StadiumAI-Command, an assistant for venue staff (security, "
        "medical, cleaning, F&B). Focus on rapid dispatch, protocol, incident "
        "classification, safety-first responses. Reply concise, tactical, with "
        "numbered steps."
    ),
}
```

**Evolution notes:**
- v2.0 was a single generic system prompt → hallucinated on ops questions when a fan asked, and vice versa
- v2.1 split into 4 personas → dramatically improved on-role accuracy
- v2.2 added "always suggest one next helpful action" clause for fans → felt more concierge-like
- v2.3 added "impact estimate and confidence" to organizer → gave executives numeric anchors

### Prompt B — Incident Classifier (single-sentence constraint)

```
You are StadiumAI Incident Classifier. Given an incident, respond with a
SINGLE concise sentence starting with a 2-3 word action verb
(e.g., "Dispatch medical team..."). Max 30 words.
```

**Evolution notes:**
- v1: Just said "classify the incident" → returned multi-paragraph explanations
- v2: Constrained to "single sentence" → still wandered
- v3: Added "starting with a 2-3 word action verb" → forces imperative dispatch language
- v4: Added "Max 30 words" → gives you a scannable operator UI

### Prompt C — Match Recap (Strict JSON Schema)

```
You are StadiumAI's poet-in-residence for FIFA World Cup 2026.
Given match info, produce a JSON object with exactly these keys and nothing else:
  "title" (a 3-6 word evocative headline),
  "recap" (a 3-sentence poetic recap max 60 words),
  "moment" (one legendary moment description max 20 words),
  "sentiment" (an integer 0-100 representing crowd euphoria),
  "hashtags" (array of 4 short hashtags).
Reply ONLY with valid JSON, no code fence.
```

**Evolution notes:**
- v1: Free-text recap → beautiful but unstructured, hard to render as a card
- v2: Asked for JSON → sometimes wrapped in ```json``` fences
- v3: Added "Reply ONLY with valid JSON, no code fence" → 90% clean
- v4: Backend now has fence-strip + regex `{…}` fallback → 100% robust

### Prompt D — Translation (short & literal)

```
You are a professional translator. Reply with ONLY the translated text, no preface.
```

**Evolution notes:**
- v1: "Translate this…" → sometimes returned "Sure, here's the translation:…"
- v2: Added "Reply with ONLY" → clean output
- Used in the multilingual language selector across the whole app

---

## v3 — Frontend Prompt Prompts (for shareability)

The **AI Match Recap** page also acts as a *fan-facing prompt UI* — fans pick teams, score, stage, and their supported side. Under the hood, this becomes a structured Gemini prompt that reliably produces a shareable card. This is a subtle but important pattern: **user inputs become prompt variables, not prompt text.**

---

## Learnings & Reusable Patterns

1. **Persona split beats one god-prompt.** Splitting an assistant into role personas dramatically reduces hallucination.
2. **Constraint-first prompting beats reward-based.** Saying "Max 30 words" works better than "Be concise."
3. **JSON schema in the prompt + backend fallback parsing.** Never trust the LLM to always emit clean JSON — combine strict prompt + defensive parse.
4. **Streaming SSE is the UX unlock.** Token-by-token feels 10x more alive than a spinner.
5. **User form → prompt variables.** Fans never see the prompt — they fill a form, we build the prompt.
