import sys, types
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app as A

ORIGIN = "https://www.goldstrategyinspector.com"


def client():
    A._ip_hits.clear(); A._day.update(key="", n=0)
    return A.app.test_client()


class _Resp:
    stop_reason = "end_turn"
    content = [types.SimpleNamespace(type="text", text="Hello from the stub")]


def test_blocks_other_origins_and_missing_origin():
    c = client()
    assert c.post("/chat", json={"messages": [{"role": "user", "content": "hi"}]}).status_code == 403
    assert c.post("/chat", headers={"Origin": "https://evil.example"}, json={"messages": [{"role": "user", "content": "hi"}]}).status_code == 403


def test_preflight_only_for_allowed_origin():
    c = client()
    r = c.options("/chat", headers={"Origin": ORIGIN})
    assert r.status_code == 204 and r.headers["Access-Control-Allow-Origin"] == ORIGIN
    assert "Access-Control-Allow-Origin" not in c.options("/chat", headers={"Origin": "https://evil.example"}).headers


def test_off_until_key_set(monkeypatch):
    monkeypatch.delenv("ANTHROPIC_API_KEY", raising=False)
    r = client().post("/chat", headers={"Origin": ORIGIN}, json={"messages": [{"role": "user", "content": "hi"}]})
    assert r.status_code == 200 and "not switched on" in r.get_json()["answer"]


def test_bad_payloads(monkeypatch):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "x")
    c = client()
    for bad in (None, [], "x", [{"role": "system", "content": "hi"}], [{"role": "user", "content": 5}],
                [{"role": "assistant", "content": "only assistant"}]):
        assert c.post("/chat", headers={"Origin": ORIGIN}, json={"messages": bad}).status_code == 400


def test_answer_and_prompt_shape(monkeypatch):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "x")
    seen = {}

    class Fake:
        def __init__(self, **k): pass
        class messages:
            @staticmethod
            def create(**kw):
                seen.update(kw); return _Resp()
    fake = types.SimpleNamespace(Anthropic=Fake, RateLimitError=Exception, AuthenticationError=Exception,
                                 APIConnectionError=Exception, APIStatusError=Exception)
    monkeypatch.setitem(sys.modules, "anthropic", fake)
    long = "x" * 5000
    r = client().post("/chat", headers={"Origin": ORIGIN}, json={"messages": [{"role": "user", "content": long}]})
    assert r.get_json()["answer"] == "Hello from the stub"
    assert seen["model"] == A.MODEL and seen["max_tokens"] == A.MAX_OUTPUT_TOKENS
    assert len(seen["messages"][-1]["content"]) <= A.MAX_USER_CHARS
    assert "<website>" in seen["system"] and "No trade signals" in seen["system"]
    assert "gmail" not in seen["system"].lower()


def test_per_ip_limit(monkeypatch):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "x")
    monkeypatch.setattr(A, "PER_IP_PER_HOUR", 2)
    monkeypatch.setattr(A, "ask_claude", lambda m: "ok")
    c = client()
    outs = [c.post("/chat", headers={"Origin": ORIGIN}, json={"messages": [{"role": "user", "content": "hi"}]}).get_json()["answer"] for _ in range(3)]
    assert outs[:2] == ["ok", "ok"] and "last hour" in outs[2]


def test_daily_limit(monkeypatch):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "x")
    monkeypatch.setattr(A, "DAILY_LIMIT", 1)
    monkeypatch.setattr(A, "ask_claude", lambda m: "ok")
    c = client()
    a = [c.post("/chat", headers={"Origin": ORIGIN}, json={"messages": [{"role": "user", "content": "hi"}]}).get_json()["answer"] for _ in range(2)]
    assert a[0] == "ok" and "daily limit" in a[1]


def test_kb_has_no_contact_details():
    import re
    assert not re.search(r"gmail|639205|wa\.me", A.KB)
