"""Regression + new-endpoint tests for StadiumAI FIFA WC 2026 backend (post-refactor)."""
import json
import os
import time
import uuid

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://stadium-ai-4.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Regression: dashboards & static feeds ----------

class TestHealthAndDashboards:
    def test_health(self, client):
        r = client.get(f"{API}/health", timeout=30)
        assert r.status_code == 200
        j = r.json()
        assert j.get("status") == "ok"
        assert j.get("ai") is True

    def test_kpis(self, client):
        r = client.get(f"{API}/dashboard/kpis", params={"role": "organizer"}, timeout=30)
        assert r.status_code == 200
        j = r.json()
        for key in ["attendance", "transport_ontime", "active_alerts", "carbon_score", "ai_status", "live_match"]:
            assert key in j, f"missing key {key}"

    def test_attendance_series(self, client):
        r = client.get(f"{API}/dashboard/attendance-series", timeout=30)
        assert r.status_code == 200
        j = r.json()
        assert isinstance(j.get("series"), list)
        assert len(j["series"]) > 0
        assert "time" in j["series"][0] and ("value" in j["series"][0] or "attendance" in j["series"][0])

    def test_activity(self, client):
        r = client.get(f"{API}/dashboard/activity", timeout=30)
        assert r.status_code == 200
        j = r.json()
        items = j.get("items") or j.get("feed") or []
        assert isinstance(items, list) and len(items) > 0
        item = items[0]
        assert any(k in item for k in ("actor", "title", "action"))
        assert any(k in item for k in ("level", "priority", "severity"))

    def test_crowd_heatmap(self, client):
        r = client.get(f"{API}/crowd/heatmap", timeout=30)
        assert r.status_code == 200
        j = r.json()
        zones = j.get("zones") or []
        assert isinstance(zones, list) and len(zones) > 0
        z0 = zones[0]
        assert "density" in z0
        assert "risk" in z0 or "level" in z0

    def test_crowd_forecast(self, client):
        r = client.get(f"{API}/crowd/forecast", timeout=30)
        assert r.status_code == 200
        j = r.json()
        forecast = j.get("forecast") or j.get("points") or []
        assert isinstance(forecast, list) and len(forecast) > 0
        p0 = forecast[0]
        assert "time" in p0 and "density" in p0

    def test_transport_options(self, client):
        r = client.get(f"{API}/transport/options", timeout=30)
        assert r.status_code == 200
        j = r.json()
        options = j.get("options") or []
        assert isinstance(options, list) and len(options) > 0
        o = options[0]
        for key in ("mode", "eta_min", "capacity_pct", "status"):
            assert key in o, f"missing option key {key}"

    def test_sustainability(self, client):
        r = client.get(f"{API}/sustainability/metrics", timeout=30)
        assert r.status_code == 200
        j = r.json()
        for key in ["carbon_kg_today", "energy_kwh", "solar_kwh", "water_liters", "waste_recycled_pct", "breakdown"]:
            assert key in j, f"missing key {key}"
        assert isinstance(j["breakdown"], list) and len(j["breakdown"]) > 0


# ---------- Regression: incidents (refactored helpers) ----------

class TestIncidents:
    def test_get_incidents_seeded(self, client):
        r = client.get(f"{API}/incidents", timeout=30)
        assert r.status_code == 200
        j = r.json()
        items = j.get("items") if isinstance(j, dict) else j
        assert isinstance(items, list) and len(items) > 0
        first = items[0]
        assert "id" in first
        assert "ai_recommendation" in first
        assert isinstance(first["ai_recommendation"], str) and len(first["ai_recommendation"]) > 0

    def test_create_incident_autoclassifies(self, client):
        payload = {
            "title": "Crowd surge near Gate C",
            "description": "Large crowd building rapidly, risk of crush at turnstiles",
            "zone": "Gate C",
        }
        r = client.post(f"{API}/incidents", json=payload, timeout=60)
        assert r.status_code == 200, r.text
        j = r.json()
        assert "id" in j
        # Refactored _rule_classify must still infer 'crowd' category from title/desc
        assert j.get("category") == "crowd", f"expected crowd, got {j.get('category')}"
        assert j.get("severity") in ("low", "medium", "high", "critical")
        # Refactored _gemini_recommendation must return a non-empty string
        assert isinstance(j.get("ai_recommendation"), str) and len(j["ai_recommendation"]) > 5
        # persist id for next test
        TestIncidents.created_id = j["id"]

    def test_patch_incident_resolve(self, client):
        cid = getattr(TestIncidents, "created_id", None)
        if not cid:
            pytest.skip("no incident id from previous test")
        r = client.patch(f"{API}/incidents/{cid}", params={"status": "resolved"}, timeout=30)
        assert r.status_code == 200, r.text
        j = r.json()
        assert j.get("ok") is True or j.get("status") == "resolved"


# ---------- Regression: AI chat + translate ----------

class TestAIChatAndTranslate:
    def test_chat_stream_and_history(self, client):
        session_id = f"pytest-{uuid.uuid4()}"
        with client.post(
            f"{API}/ai/chat/stream",
            json={"session_id": session_id, "role": "fan", "message": "Say hi in one short sentence."},
            stream=True,
            timeout=60,
        ) as r:
            assert r.status_code == 200
            got_delta = False
            got_done = False
            full = ""
            for raw_line in r.iter_lines():
                if not raw_line:
                    continue
                line = raw_line.decode("utf-8") if isinstance(raw_line, bytes) else raw_line
                if not line.startswith("data:"):
                    continue
                payload = line[5:].strip()
                try:
                    obj = json.loads(payload)
                except Exception:
                    continue
                if "delta" in obj:
                    got_delta = True
                    full += obj["delta"]
                if obj.get("done"):
                    got_done = True
                    break
            assert got_delta, "no delta events in SSE stream"
            assert got_done, "no done event in SSE stream"

        # Persistence
        time.sleep(1.0)
        h = client.get(f"{API}/ai/chat/history", params={"session_id": session_id}, timeout=30)
        assert h.status_code == 200
        hj = h.json()
        msgs = hj.get("messages") or hj.get("items") or []
        assert isinstance(msgs, list) and len(msgs) >= 2
        roles = [m.get("role") for m in msgs]
        assert "user" in roles and "assistant" in roles

    def test_translate(self, client):
        r = client.post(
            f"{API}/ai/translate",
            json={"text": "Welcome to the stadium", "target_language": "es"},
            timeout=60,
        )
        # Some impls use different keys; try alt if 422
        if r.status_code == 422:
            r = client.post(f"{API}/ai/translate", json={"text": "Welcome to the stadium", "target": "es"}, timeout=60)
        assert r.status_code == 200, r.text
        j = r.json()
        tr = j.get("translation") or j.get("translated") or j.get("text") or ""
        assert isinstance(tr, str) and len(tr) > 0
        # Should contain some Spanish-ish characters or expected token
        assert any(tok in tr.lower() for tok in ("bien", "estadio", "hola"))


# ---------- NEW: /api/ai/recap ----------

class TestAIRecap:
    def _validate_shape(self, j, home, away, score, stage):
        for key in ("title", "recap", "moment", "sentiment", "hashtags", "_meta"):
            assert key in j, f"missing key {key} in recap response"
        assert isinstance(j["title"], str) and len(j["title"]) > 0
        assert isinstance(j["recap"], str) and len(j["recap"]) > 0
        assert isinstance(j["moment"], str) and len(j["moment"]) > 0
        # sentiment int 0-100
        s = j["sentiment"]
        assert isinstance(s, (int, float)), f"sentiment not numeric: {type(s)}"
        assert 0 <= int(s) <= 100, f"sentiment out of range: {s}"
        # hashtags array
        assert isinstance(j["hashtags"], list) and len(j["hashtags"]) > 0
        for h in j["hashtags"]:
            assert isinstance(h, str)
        # _meta
        meta = j["_meta"]
        assert meta.get("home") == home
        assert meta.get("away") == away
        assert meta.get("score") == score
        assert meta.get("stage") == stage
        assert "stadium" in meta

    def test_recap_english(self, client):
        payload = {
            "home": "Argentina",
            "away": "France",
            "score": "3-2",
            "stage": "Semi-Final",
            "fan_side": "Argentina",
            "highlights": "Messi opener, Mbappe brace, late winner",
            "language": "en",
        }
        r = client.post(f"{API}/ai/recap", json=payload, timeout=90)
        assert r.status_code == 200, r.text
        j = r.json()
        self._validate_shape(j, "Argentina", "France", "3-2", "Semi-Final")

    def test_recap_spanish(self, client):
        payload = {
            "home": "Brazil",
            "away": "Germany",
            "score": "2-1",
            "stage": "Semi-Final",
            "fan_side": "Brazil",
            "highlights": "Vinicius solo goal, Neymar assist, Musiala equaliser",
            "language": "es",
        }
        r = client.post(f"{API}/ai/recap", json=payload, timeout=90)
        assert r.status_code == 200, r.text
        j = r.json()
        self._validate_shape(j, "Brazil", "Germany", "2-1", "Semi-Final")

    def test_recap_minimal_defaults(self, client):
        # Ensure defaults (stadium, stage) hold when omitted
        payload = {"home": "Spain", "away": "Portugal", "score": "1-0"}
        r = client.post(f"{API}/ai/recap", json=payload, timeout=90)
        assert r.status_code == 200, r.text
        j = r.json()
        assert j["_meta"]["stadium"] == "MetLife Stadium"
        assert j["_meta"]["stage"] == "Semi-Final"
