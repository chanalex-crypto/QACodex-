import io
import sqlite3
from uuid import uuid4

import httpx
import pytest
from app.domain import Plan, Story, scaffold
from app.generator import local, remote
from app.main import create_app
from fastapi.testclient import TestClient
from openpyxl import load_workbook

url = "/api/generations"
data = {
    "story": "As a customer I want secure login",
    "criteria": "Lock after 5 attempts\nValid users see orders",
}


@pytest.fixture
def client(tmp_path):
    return TestClient(create_app(tmp_path / "test.db", local))


def test_plan():
    plan = local(Story(**data))
    assert len(plan.cases) == 10
    assert "4, 5 and 6" in plan.cases[2].steps[-1]
    with pytest.raises(ValueError):
        Plan(cases=[plan.cases[0]] * 5)
    plan.cases[0].title = '";break;\n'
    plan.cases[0].steps = ["a\nthrow new Error()"]
    script = scaffold(plan)
    assert "\nthrow" not in script and script.count("test.fixme(") == 10


def test_flow(client):
    assert client.get("/api/health").json()["status"] == "ok"
    response = client.post(url, json=data)
    assert response.status_code == 201
    result = response.json()
    path = url + "/" + result["id"]
    assert client.get(path).json() == result
    assert client.get(url).json()[0]["story"] == data["story"]
    assert client.get(url + "?offset=1").json() == []
    for ext in ["csv", "xlsx", "md", "spec.ts"]:
        file = client.get(path + "/export/" + ext)
        assert file.status_code == 200 and ext in file.headers["content-disposition"]
        if ext == "xlsx":
            assert load_workbook(io.BytesIO(file.content)).active.max_row == 11
        else:
            assert "TC-001" in file.text


def test_invalid(client):
    for body in [{}, dict(data, story="     "), dict(data, criteria="a" * 6001)]:
        assert client.post(url, json=body).status_code == 422
    assert client.get(url + "/invalid").status_code == 422
    assert client.get(url + "/" + str(uuid4())).status_code == 404
    assert client.get(url).json() == []


def test_remote(monkeypatch, tmp_path):
    monkeypatch.setenv("OPENAI_API_KEY", "dummy")
    plan = local(Story(**data))
    plan.cases[0].title = "=SUM(A1:A5)"

    def fake(endpoint, headers, json, timeout):
        assert headers["Authorization"] == "Bearer dummy"
        return httpx.Response(
            200,
            request=httpx.Request("POST", endpoint),
            json={"choices": [{"message": {"content": plan.model_dump_json()}}]},
        )

    monkeypatch.setattr(httpx, "post", fake)
    client = TestClient(create_app(tmp_path / "db", remote))
    item = client.post(url, json=data).json()
    assert item["source"] == "AI"
    assert "'=SUM" in client.get(url + "/" + item["id"] + "/export/csv").text
    monkeypatch.setattr(
        httpx,
        "post",
        lambda *a, **kw: httpx.Response(
            200, request=httpx.Request("POST", "https://example.org"), json={}
        ),
    )
    assert client.post(url, json=data).status_code == 502
    assert len(client.get(url).json()) == 1


def test_storage_failure(tmp_path):
    def broken(_):
        raise sqlite3.OperationalError()

    assert (
        TestClient(create_app(tmp_path / "db", broken)).post(url, json=data).status_code
        == 503
    )


def test_public_demo(tmp_path, monkeypatch):
    monkeypatch.setenv("PUBLIC_DEMO", "1")
    monkeypatch.setenv("OPENAI_API_KEY", "unused")
    app = create_app(tmp_path / "demo.db")
    first = TestClient(app, base_url="https://testserver")
    other = TestClient(app, base_url="https://testserver")
    saved = first.post(url, json=data).json()
    assert saved["source"] == "Local templates"
    path = url + "/" + saved["id"]
    assert first.get(path).status_code == 200
    assert len(first.get(url).json()) == 1
    assert other.get(url).json() == []
    assert other.get(path).status_code == 404
    assert other.get(path + "/export/csv").status_code == 404
