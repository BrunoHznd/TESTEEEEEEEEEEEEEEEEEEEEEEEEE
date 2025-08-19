import os
import uvicorn
from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel
from pathlib import Path
import subprocess
import platform
import json as _json
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone, timedelta
import socket
import re

# Importa funções existentes do script do usuário
from download_users import login_to_auvo, get_users

load_dotenv()

app = FastAPI(title="Auvo Users API", version="1.0.0")

# CORS
react_port = os.getenv("REACT_PORT", "9002")
allowed_origins = [
    f"http://localhost:{react_port}",
    f"http://127.0.0.1:{react_port}",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if os.getenv("ALLOW_ALL_CORS", "1") == "1" else allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==============================
# Armazenamento e utilitários
# ==============================

# Relatórios de agentes por site (memória)
LAST_REPORTS: Dict[str, Dict[str, Any]] = {}

_DATA_DIR = Path(__file__).parent / "data"
_DATA_DIR.mkdir(exist_ok=True)
_LAST_REPORTS_PATH = _DATA_DIR / "last_reports.json"

def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()

def _load_last_reports() -> None:
    if _LAST_REPORTS_PATH.exists():
        try:
            data = _json.loads(_LAST_REPORTS_PATH.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                LAST_REPORTS.update(data)
        except Exception:
            pass

def _save_last_reports() -> None:
    try:
        _LAST_REPORTS_PATH.write_text(
            _json.dumps(LAST_REPORTS, ensure_ascii=False, indent=2), encoding="utf-8"
        )
    except Exception:
        pass

def _parse_agent_tokens() -> Dict[str, str]:
    """Lê tokens do .env.
    Opções:
      - AGENT_TOKENS no formato "galpao=abc;rancho=def;escritorio=ghi" (separador ; ou ,)
      - AGENT_TOKEN único (token global)
    """
    tokens: Dict[str, str] = {}
    raw = os.getenv("AGENT_TOKENS", "").strip()
    if raw:
        for pair in re.split(r"[;,]", raw):
            if not pair.strip():
                continue
            if "=" in pair:
                k, v = pair.split("=", 1)
                k = k.strip().lower()
                v = v.strip()
                if k and v:
                    tokens[k] = v
    global_token = os.getenv("AGENT_TOKEN", "").strip()
    if global_token:
        tokens["*"] = global_token
    return tokens

AGENT_TOKENS_MAP = _parse_agent_tokens()

def _validate_agent_token(site: str, token: Optional[str]) -> bool:
    site_key = (site or "").strip().lower()
    # Se nenhum token estiver configurado, libera em dev
    if not AGENT_TOKENS_MAP:
        return True
    if not token:
        return False
    expected = AGENT_TOKENS_MAP.get(site_key) or AGENT_TOKENS_MAP.get("*")
    return expected == token

def _sites_from_cameras(cameras: List["Camera"]) -> List[str]:
    sites = []
    seen = set()
    for c in cameras:
        s = (c.site or "default").strip()
        key = s.lower()
        if key not in seen:
            seen.add(key)
            sites.append(s)
    return sites

_load_last_reports()

@app.get("/health")
def health() -> Dict[str, Any]:
    return {"status": "ok"}

@app.get("/api/users")
def list_users() -> List[Dict[str, Any]]:
    try:
        token, base_url = login_to_auvo()
        users = get_users(token, base_url)
        # Normaliza e retorna os campos necessários para o dashboard
        normalized = []
        for u in users:
            if not isinstance(u, dict):
                continue
            user_id = u.get("userId") or u.get("userID") or u.get("userid")
            if not user_id:
                continue
            # Alguns retornos trazem userType como objeto { id, description }
            user_type = u.get("userType") or {}
            utd = (user_type.get("description") or u.get("userTypeDescription") or "").strip()
            utid = user_type.get("id") if isinstance(user_type, dict) else None
            if utid is None:
                utid = u.get("userTypeId")
            is_admin_flag = bool(u.get("isAdmin", False))
            # Considera também descrições típicas para admin em PT/EN e variações
            utd_lower = utd.lower()
            is_admin_from_desc = "admin" in utd_lower or "administr" in utd_lower
            is_admin_from_id = (str(utid).isdigit() and int(utid) == 1)
            normalized.append({
                "userId": int(user_id),
                "name": u.get("name", ""),
                "email": u.get("email", ""),
                "login": u.get("login", ""),
                "jobPosition": u.get("jobPosition", ""),
                "active": True,
                "isAdmin": bool(is_admin_flag or is_admin_from_desc or is_admin_from_id),
                "userTypeDescription": utd,
                "userTypeId": int(utid) if str(utid).isdigit() else None,
                "pictureUrl": u.get("pictureUrl", ""),
            })
        return normalized
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class Camera(BaseModel):
    id: int
    name: str
    ip: str
    site: Optional[str] = None

def _load_cameras(site: Optional[str] = None) -> list[Camera]:
    cfg_path = Path(__file__).parent / "cameras.json"
    if not cfg_path.exists():
        return []
    try:
        data = _json.loads(cfg_path.read_text(encoding="utf-8"))
        cams = []
        for idx, c in enumerate(data):
            if not isinstance(c, dict):
                continue
            name = c.get("name") or f"Camera {idx+1}"
            ip = c.get("ip")
            if not ip:
                continue
            site_val = c.get("site")
            # Normaliza site vazio para "default"
            site_norm = (str(site_val).strip() if site_val is not None else "default") or "default"
            cam = Camera(id=int(c.get("id", idx+1)), name=name, ip=ip, site=site_norm)
            if site is None:
                cams.append(cam)
            else:
                # Filtro por site (case-insensitive)
                if site_norm.lower() == str(site).strip().lower():
                    cams.append(cam)
        return cams
    except Exception:
        return []

@app.get("/api/cameras")
def list_cameras():
    return [c.dict() for c in _load_cameras()]

@app.get("/api/cameras/{cam_id}/health")
def camera_health(cam_id: int):
    cams = _load_cameras()
    cam = next((c for c in cams if c.id == cam_id), None)
    if not cam:
        raise HTTPException(status_code=404, detail="Camera not found")
    os_name = platform.system().lower()
    if "windows" in os_name:
        cmd = ["ping", "-n", "1", "-w", "1000", cam.ip]
    else:
        cmd = ["ping", "-c", "1", "-W", "1", cam.ip]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=5)
        output = proc.stdout + proc.stderr
        reachable = proc.returncode == 0
        return {"id": cam.id, "name": cam.name, "ip": cam.ip, "reachable": reachable, "output": output[-500:]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ping failed: {e}")

# ==============================
# Endpoints de agentes (sites)
# ==============================

class CameraReport(BaseModel):
    name: Optional[str] = None
    ip: str
    status: str  # 'up' | 'down'
    latency_ms: Optional[float] = None
    packet_loss: Optional[float] = None

class NetworkReport(BaseModel):
    ping_1_1_1_1_ms: Optional[float] = None
    ping_8_8_8_8_ms: Optional[float] = None
    dns_ok: Optional[bool] = None
    http_ok: Optional[bool] = None

class AgentMeta(BaseModel):
    version: Optional[str] = None
    interval_sec: Optional[int] = None

class AgentReportIn(BaseModel):
    site: Optional[str] = None
    host: Optional[str] = None
    timestamp: Optional[str] = None
    network: Optional[NetworkReport] = None
    cameras: List[CameraReport] = []
    agent: Optional[AgentMeta] = None

def _compute_site_status(report: Dict[str, Any], offline_minutes: int) -> Dict[str, Any]:
    now = datetime.now(timezone.utc)
    ts = report.get("timestamp")
    last_dt: Optional[datetime] = None
    try:
        if ts:
            last_dt = datetime.fromisoformat(ts)
            if last_dt.tzinfo is None:
                last_dt = last_dt.replace(tzinfo=timezone.utc)
    except Exception:
        last_dt = None
    stale = True
    if last_dt:
        stale = (now - last_dt) > timedelta(minutes=offline_minutes)
    cams = report.get("cameras") or []
    up = sum(1 for c in cams if str(c.get("status")).lower() == "up")
    total = len(cams)
    down = total - up
    net = report.get("network") or {}
    dns_ok = bool(net.get("dns_ok", True))
    http_ok = bool(net.get("http_ok", True))
    network_ok = dns_ok and http_ok
    if stale:
        status = "offline"
    else:
        status = "ok" if (down == 0 and network_ok) else "degraded"
    return {
        "site": report.get("site"),
        "host": report.get("host"),
        "last_report_at": ts,
        "camera_up": up,
        "camera_total": total,
        "status": status,
    }

@app.get("/api/sites")
def list_sites() -> List[Dict[str, Any]]:
    cams = _load_cameras()
    by_site: Dict[str, List[Camera]] = {}
    for c in cams:
        s = (c.site or "default").strip()
        by_site.setdefault(s, []).append(c)
    # Inclui sites que já reportaram mesmo sem câmeras cadastradas
    for s in list(LAST_REPORTS.keys()):
        if s not in by_site:
            by_site[s] = []
    offline_minutes = int(os.getenv("AGENT_OFFLINE_MINUTES", "3"))
    out: List[Dict[str, Any]] = []
    for s, cam_list in sorted(by_site.items(), key=lambda x: x[0].lower()):
        rep = LAST_REPORTS.get(s, {"site": s, "cameras": []})
        if "site" not in rep:
            rep["site"] = s
        summary = _compute_site_status(rep, offline_minutes)
        summary["camera_total"] = len(cam_list)
        out.append(summary)
    return out

@app.get("/api/agents/{site}/config")
def agent_config(site: str, x_agent_token: Optional[str] = Header(default=None)) -> Dict[str, Any]:
    if not _validate_agent_token(site, x_agent_token):
        raise HTTPException(status_code=401, detail="Invalid agent token")
    interval = int(os.getenv("AGENT_INTERVAL_SEC", "60"))
    cams = _load_cameras(site)
    return {
        "site": site,
        "interval_sec": interval,
        "thresholds": {"offline_minutes": int(os.getenv("AGENT_OFFLINE_MINUTES", "3"))},
        "cameras": [c.dict() for c in cams],
    }

@app.post("/api/agents/{site}/report")
def agent_report(site: str, payload: AgentReportIn, x_agent_token: Optional[str] = Header(default=None)) -> Dict[str, Any]:
    if not _validate_agent_token(site, x_agent_token):
        raise HTTPException(status_code=401, detail="Invalid agent token")
    site_norm = site.strip()
    ts = payload.timestamp or _now_iso()
    rep: Dict[str, Any] = {
        "site": site_norm,
        "host": payload.host,
        "timestamp": ts,
        "network": payload.network.dict() if payload.network else {},
        "cameras": [c.dict() for c in (payload.cameras or [])],
        "agent": payload.agent.dict() if payload.agent else {},
    }
    LAST_REPORTS[site_norm] = rep
    _save_last_reports()
    return {"ok": True, "stored": True, "site": site_norm, "camera_count": len(rep["cameras"]) }

@app.get("/api/status")
def status_summary() -> List[Dict[str, Any]]:
    offline_minutes = int(os.getenv("AGENT_OFFLINE_MINUTES", "3"))
    # Conjunto de sites conhecidos (câmeras + relatórios)
    known_sites = set(_sites_from_cameras(_load_cameras())) | set(LAST_REPORTS.keys())
    out: List[Dict[str, Any]] = []
    for s in sorted(known_sites, key=lambda x: x.lower()):
        rep = LAST_REPORTS.get(s, {"site": s, "cameras": []})
        if "site" not in rep:
            rep["site"] = s
        summary = _compute_site_status(rep, offline_minutes)
        # incluir total de câmeras cadastradas para o site
        summary["camera_total"] = len(_load_cameras(s))
        out.append(summary)
    return out

@app.get("/api/status/{site}")
def status_site(site: str) -> Dict[str, Any]:
    offline_minutes = int(os.getenv("AGENT_OFFLINE_MINUTES", "3"))
    rep = LAST_REPORTS.get(site)
    if not rep:
        # ainda retorna status offline com info básica
        return {
            "site": site,
            "host": None,
            "last_report_at": None,
            "camera_up": 0,
            "camera_total": len(_load_cameras(site)),
            "status": "offline",
            "report": None,
        }
    summary = _compute_site_status(rep, offline_minutes)
    summary["report"] = rep
    return summary

class Bot(BaseModel):
    id: int
    name: str
    kind: str  # 'whatsapp' | 'instagram'

def _load_bots() -> list[Bot]:
    bots: list[Bot] = []
    # WhatsApp bot (Meta Cloud)
    bots.append(Bot(id=1, name="WhatsApp", kind="whatsapp"))
    # Instagram bot (Graph)
    bots.append(Bot(id=2, name="Instagram", kind="instagram"))
    return bots

@app.get("/api/bots")
def list_bots():
    return [b.dict() for b in _load_bots()]

@app.get("/api/bots/{bot_id}/health")
def bot_health(bot_id: int):
    bots = _load_bots()
    bot = next((b for b in bots if b.id == bot_id), None)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    if bot.kind == "whatsapp":
        token = os.getenv("WHATSAPP_TOKEN")
        phone_id = os.getenv("WHATSAPP_PHONE_NUMBER_ID")
        configured = bool(token and phone_id)
        return {"id": bot.id, "name": bot.name, "kind": bot.kind, "configured": configured}
    if bot.kind == "instagram":
        page_token = os.getenv("FB_PAGE_TOKEN") or os.getenv("INSTAGRAM_PAGE_TOKEN")
        ig_id = os.getenv("IG_BUSINESS_ID") or os.getenv("INSTAGRAM_USER_ID")
        configured = bool(page_token and ig_id)
        return {"id": bot.id, "name": bot.name, "kind": bot.kind, "configured": configured}
    return {"id": bot.id, "name": bot.name, "kind": bot.kind, "configured": False}

if __name__ == "__main__":
    port = int(os.getenv("FAST_API_PORT", "9000"))
    uvicorn.run("api_server:app", host="0.0.0.0", port=port, reload=True)
