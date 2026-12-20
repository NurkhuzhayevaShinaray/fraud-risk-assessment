"""HTTP contract tests for the ML service (docs/architecture.md 7.6)."""
import glob
import os
import tempfile

import pytest
from fastapi.testclient import TestClient

from service.main import app
from service.stt import STTUnavailable, get_transcriber

client = TestClient(app)
ERR_KEYS = {"code", "message", "details"}


class FakeSTT:
    def __init__(self, text="Назовите код из сообщения, срочно", lang="ru", boom=None):
        self.text, self.lang, self.boom, self.seen_path = text, lang, boom, None

    def transcribe(self, path, language):
        self.seen_path = path
        assert os.path.exists(path)
        if self.boom:
            raise self.boom
        return self.text, self.lang


@pytest.fixture
def use_stt():
    def _set(fake):
        app.dependency_overrides[get_transcriber] = lambda: fake
        return fake

    yield _set
    app.dependency_overrides.clear()


def test_health():
    r = client.get("/ml/health")
    assert r.status_code == 200 and r.json()["status"] == "ok"


def test_text_ok_matches_contract():
    r = client.post("/ml/analyze/text", json={"text": "Срочно назовите код из смс", "language": "ru"})
    assert r.status_code == 200
    body = r.json()
    assert {"risk_level", "indicators", "explanation", "language"} <= set(body)
    assert body["risk_level"] in ("medium", "high")


def test_text_language_optional():
    r = client.post("/ml/analyze/text", json={"text": "Сәлем, ертең кездесеміз"})
    assert r.status_code == 200 and r.json()["language"] == "kk"


@pytest.mark.parametrize("payload", [{"text": ""}, {"text": "   "}, {}, {"text": "x" * 6000}])
def test_text_validation_errors(payload):
    r = client.post("/ml/analyze/text", json=payload)
    assert r.status_code == 400
    err = r.json()["error"]
    assert set(err) == ERR_KEYS and err["code"] == "VALIDATION_ERROR"


def test_unsupported_language():
    r = client.post("/ml/analyze/text", json={"text": "bonjour", "language": "fr"})
    assert r.status_code == 400 and r.json()["error"]["code"] == "UNSUPPORTED_LANGUAGE"


def test_errors_do_not_echo_user_text():
    secret = "SECRET-MESSAGE-123"
    r = client.post("/ml/analyze/text", json={"text": secret, "language": "zz"})
    assert secret not in r.text


def test_unknown_route_uses_error_format():
    r = client.get("/nope")
    assert r.status_code == 404 and set(r.json()["error"]) == ERR_KEYS


def test_audio_ok_and_temp_file_removed(use_stt):
    fake = use_stt(FakeSTT())
    r = client.post("/ml/analyze/audio", files={"file": ("a.wav", b"RIFFfake", "audio/wav")}, data={"language": "ru"})
    assert r.status_code == 200
    body = r.json()
    assert body["transcript"] and body["risk_level"] in ("medium", "high")
    assert not os.path.exists(fake.seen_path)  # FR-25


def test_audio_temp_file_removed_after_failure(use_stt):
    fake = use_stt(FakeSTT(boom=RuntimeError("decode failed")))
    r = client.post("/ml/analyze/audio", files={"file": ("a.mp3", b"junk", "audio/mpeg")})
    assert r.status_code == 422 and r.json()["error"]["code"] == "UNPROCESSABLE_AUDIO"
    assert not os.path.exists(fake.seen_path)


def test_audio_silent_recording(use_stt):
    use_stt(FakeSTT(text="   "))
    r = client.post("/ml/analyze/audio", files={"file": ("a.wav", b"RIFFfake", "audio/wav")})
    assert r.status_code == 422 and r.json()["error"]["code"] == "UNPROCESSABLE_AUDIO"


def test_audio_bad_extension_and_empty_file(use_stt):
    use_stt(FakeSTT())
    r = client.post("/ml/analyze/audio", files={"file": ("a.txt", b"hello", "text/plain")})
    assert r.status_code == 415 and r.json()["error"]["code"] == "UNSUPPORTED_MEDIA_TYPE"
    r = client.post("/ml/analyze/audio", files={"file": ("a.wav", b"", "audio/wav")})
    assert r.status_code == 422


def test_audio_too_large(use_stt, monkeypatch):
    use_stt(FakeSTT())
    monkeypatch.setattr("service.main.MAX_AUDIO_BYTES", 10)
    r = client.post("/ml/analyze/audio", files={"file": ("a.wav", b"x" * 50, "audio/wav")})
    assert r.status_code == 413 and r.json()["error"]["code"] == "FILE_TOO_LARGE"


def test_audio_stt_not_installed(use_stt):
    use_stt(FakeSTT(boom=STTUnavailable("no backend")))
    r = client.post("/ml/analyze/audio", files={"file": ("a.wav", b"RIFFfake", "audio/wav")})
    assert r.status_code == 503 and r.json()["error"]["code"] == "STT_UNAVAILABLE"


def test_no_leftover_temp_files(use_stt):
    use_stt(FakeSTT())
    before = set(glob.glob(os.path.join(tempfile.gettempdir(), "tmp*.wav")))
    client.post("/ml/analyze/audio", files={"file": ("a.wav", b"RIFFfake", "audio/wav")})
    after = set(glob.glob(os.path.join(tempfile.gettempdir(), "tmp*.wav")))
    assert after <= before
