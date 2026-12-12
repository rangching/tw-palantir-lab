"""
台灣自主本體論核心引擎（Taiwan Sovereign Ontology Core Engine）
==============================================================
採 Clean-Room 潔淨室設計，以 Python 標準函式庫實作專書第 3–5 章定義之核心原語：
1. Schema Registry：ObjectType / LinkType / ActionType 註冊與契約驗證
2. Event Sourcing 狀態庫：SQLite 儲存不可變事件流與物件快照（正式環境可切換至 PostgreSQL + Apache Iceberg）
3. 受控寫回狀態機：PROPOSED -> REVIEWED -> APPROVED -> EXECUTED（或 REJECTED）
4. SHA-256 Hash-Chain 不可竄改稽核日誌與全域鏈結驗真
5. Scenario 記憶體沙盒：隔離複製物件狀態進行反事實推演，不汙染正式營運庫
6. 策略評估閘道：支援 OPA 語意對齊之 ABAC、目的限制（Purpose Limitation）與人類覆核檢查
"""

from __future__ import annotations

import copy
import hashlib
import json
import sqlite3
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Callable, Dict, List, Optional, Tuple


def utc_now_iso() -> str:
    """回傳標準 UTC ISO-8601 時間戳記。"""
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


@dataclass
class ObjectType:
    type_id: str
    display_name: str
    primary_key: str
    classification: str  # PUBLIC | INTERNAL | SENSITIVE | RESTRICTED
    allowed_purposes: List[str]
    required_fields: List[str]


@dataclass
class LinkType:
    link_id: str
    source_type: str
    target_type: str
    cardinality: str  # ONE_TO_MANY | MANY_TO_MANY | ONE_TO_ONE


@dataclass
class ActionType:
    action_id: str
    target_object_type: str
    requires_hitl: bool
    allowed_roles: List[str]
    allowed_purposes: List[str]


@dataclass
class PolicyRequest:
    actor_id: str
    actor_role: str
    clearance: str  # PUBLIC < INTERNAL < SENSITIVE < RESTRICTED
    purpose: str
    action_id: str
    object_classification: str
    allowed_purposes: List[str]
    is_human_verified: bool
    ai_proposed: bool = False


CLEARANCE_RANK = {
    "PUBLIC": 1,
    "INTERNAL": 2,
    "SENSITIVE": 3,
    "RESTRICTED": 4,
}


class PolicyGate:
    """對齊 policy_rules.rego 之本地策略評估器（生產環境建議改接 OPA REST API /v1/data）。"""

    @staticmethod
    def evaluate(req: PolicyRequest, action_def: ActionType) -> Tuple[bool, str]:
        if CLEARANCE_RANK.get(req.clearance, 0) < CLEARANCE_RANK.get(req.object_classification, 99):
            return False, f"DENY: 安全機敏等級不足（需要 {req.object_classification}，請求者為 {req.clearance}）"

        if req.actor_role not in action_def.allowed_roles:
            return False, f"DENY: 角色 {req.actor_role} 無權執行動作 {action_def.action_id}"

        if req.purpose not in req.allowed_purposes or req.purpose not in action_def.allowed_purposes:
            return False, f"DENY: 違反目的限制（Purpose '{req.purpose}' 未獲本體論契約授權）"

        if action_def.requires_hitl and not req.is_human_verified:
            return False, "DENY: 違反《人工智慧基本法》人類自主原則，受控寫回必須完成實質人工覆核"

        if req.ai_proposed and not req.is_human_verified:
            return False, "DENY: AI 生成提案未經自然人簽核，禁止直接變更正式狀態"

        return True, "ALLOW: 通過 ABAC 權限、目的限制與 HITL 策略檢查"


class ImmutableAuditLog:
    """SHA-256 Hash-Chain 不可竄改稽核黑盒子（正式環境搭配 S3 Object Lock WORM）。"""

    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn
        self.conn.execute(
            """
            CREATE TABLE IF NOT EXISTS audit_log (
                seq INTEGER PRIMARY KEY AUTOINCREMENT,
                event_id TEXT NOT NULL,
                timestamp TEXT NOT NULL,
                actor_id TEXT NOT NULL,
                action TEXT NOT NULL,
                target_key TEXT NOT NULL,
                payload_json TEXT NOT NULL,
                prev_hash TEXT NOT NULL,
                entry_hash TEXT NOT NULL
            )
            """
        )
        self.conn.commit()

    def _compute_hash(
        self,
        event_id: str,
        timestamp: str,
        actor_id: str,
        action: str,
        target_key: str,
        payload_json: str,
        prev_hash: str,
    ) -> str:
        raw = f"{event_id}|{timestamp}|{actor_id}|{action}|{target_key}|{payload_json}|{prev_hash}"
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def append(self, actor_id: str, action: str, target_key: str, payload: Dict[str, Any]) -> str:
        cur = self.conn.execute("SELECT entry_hash FROM audit_log ORDER BY seq DESC LIMIT 1")
        row = cur.fetchone()
        prev_hash = row[0] if row else "0" * 64
        event_id = str(uuid.uuid4())
        timestamp = utc_now_iso()
        payload_json = json.dumps(payload, ensure_ascii=False, sort_keys=True)
        entry_hash = self._compute_hash(event_id, timestamp, actor_id, action, target_key, payload_json, prev_hash)
        self.conn.execute(
            """
            INSERT INTO audit_log (event_id, timestamp, actor_id, action, target_key, payload_json, prev_hash, entry_hash)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (event_id, timestamp, actor_id, action, target_key, payload_json, prev_hash, entry_hash),
        )
        self.conn.commit()
        return entry_hash

    def verify_chain(self) -> Tuple[bool, str]:
        cur = self.conn.execute(
            "SELECT seq, event_id, timestamp, actor_id, action, target_key, payload_json, prev_hash, entry_hash "
            "FROM audit_log ORDER BY seq ASC"
        )
        expected_prev = "0" * 64
        count = 0
        for row in cur.fetchall():
            seq, event_id, ts, actor, action, target_key, payload_json, prev_hash, entry_hash = row
            if prev_hash != expected_prev:
                return False, f"CHAIN_BROKEN at seq={seq}: prev_hash 不相符（疑似紀錄被刪除或插隊）"
            recomputed = self._compute_hash(event_id, ts, actor, action, target_key, payload_json, prev_hash)
            if recomputed != entry_hash:
                return False, f"TAMPER_DETECTED at seq={seq}: SHA-256 雜湊值不符（內容遭事後竄改）"
            expected_prev = entry_hash
            count += 1
        return True, f"VERIFIED: 共 {count} 筆稽核紀錄完整無竄改"


class OntologyEngine:
    """整合狀態庫、受控寫回狀態機與 Scenario 沙盒之本體論引擎。"""

    VALID_TRANSITIONS = {
        "PROPOSED": {"REVIEWED", "REJECTED"},
        "REVIEWED": {"APPROVED", "REJECTED"},
        "APPROVED": {"EXECUTED", "REJECTED"},
        "EXECUTED": set(),
        "REJECTED": set(),
    }

    def __init__(self, db_path: str = ":memory:") -> None:
        self.conn = sqlite3.connect(db_path)
        self.object_types: Dict[str, ObjectType] = {}
        self.link_types: Dict[str, LinkType] = {}
        self.action_types: Dict[str, ActionType] = {}
        self.audit = ImmutableAuditLog(self.conn)
        self._init_tables()

    def _init_tables(self) -> None:
        self.conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS objects (
                type_id TEXT NOT NULL,
                object_id TEXT NOT NULL,
                data_json TEXT NOT NULL,
                version INTEGER NOT NULL DEFAULT 1,
                updated_at TEXT NOT NULL,
                PRIMARY KEY (type_id, object_id)
            );
            CREATE TABLE IF NOT EXISTS links (
                link_id TEXT NOT NULL,
                source_type TEXT NOT NULL,
                source_id TEXT NOT NULL,
                target_type TEXT NOT NULL,
                target_id TEXT NOT NULL,
                metadata_json TEXT NOT NULL,
                PRIMARY KEY (link_id, source_id, target_id)
            );
            CREATE TABLE IF NOT EXISTS action_requests (
                request_id TEXT PRIMARY KEY,
                action_id TEXT NOT NULL,
                target_type TEXT NOT NULL,
                target_id TEXT NOT NULL,
                patch_json TEXT NOT NULL,
                proposer_id TEXT NOT NULL,
                reviewer_id TEXT,
                approver_id TEXT,
                state TEXT NOT NULL,
                reason TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )
        self.conn.commit()

    def register_object_type(self, obj_type: ObjectType) -> None:
        self.object_types[obj_type.type_id] = obj_type

    def register_link_type(self, link_type: LinkType) -> None:
        self.link_types[link_type.link_id] = link_type

    def register_action_type(self, action_type: ActionType) -> None:
        self.action_types[action_type.action_id] = action_type

    def upsert_object(self, type_id: str, object_id: str, data: Dict[str, Any], actor_id: str = "system") -> None:
        if type_id not in self.object_types:
            raise ValueError(f"未註冊之 ObjectType: {type_id}")
        schema = self.object_types[type_id]
        missing = [f for f in schema.required_fields if f not in data]
        if missing:
            raise ValueError(f"物件 {type_id}:{object_id} 缺少必要欄位: {missing}")

        cur = self.conn.execute(
            "SELECT version FROM objects WHERE type_id = ? AND object_id = ?",
            (type_id, object_id),
        )
        row = cur.fetchone()
        next_ver = (row[0] + 1) if row else 1
        now = utc_now_iso()
        self.conn.execute(
            """
            INSERT INTO objects (type_id, object_id, data_json, version, updated_at)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(type_id, object_id) DO UPDATE SET
                data_json = excluded.data_json,
                version = excluded.version,
                updated_at = excluded.updated_at
            """,
            (type_id, object_id, json.dumps(data, ensure_ascii=False), next_ver, now),
        )
        self.conn.commit()
        self.audit.append(actor_id, "UPSERT_OBJECT", f"{type_id}:{object_id}", {"version": next_ver, "data": data})

    def get_object(self, type_id: str, object_id: str) -> Optional[Dict[str, Any]]:
        cur = self.conn.execute(
            "SELECT data_json, version, updated_at FROM objects WHERE type_id = ? AND object_id = ?",
            (type_id, object_id),
        )
        row = cur.fetchone()
        if not row:
            return None
        obj = json.loads(row[0])
        obj["_version"] = row[1]
        obj["_updated_at"] = row[2]
        return obj

    def list_objects(self, type_id: str) -> Dict[str, Dict[str, Any]]:
        cur = self.conn.execute("SELECT object_id, data_json FROM objects WHERE type_id = ?", (type_id,))
        return {oid: json.loads(djson) for oid, djson in cur.fetchall()}

    def add_link(
        self,
        link_id: str,
        source_type: str,
        source_id: str,
        target_type: str,
        target_id: str,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> None:
        if link_id not in self.link_types:
            raise ValueError(f"未註冊之 LinkType: {link_id}")
        self.conn.execute(
            """
            INSERT OR REPLACE INTO links (link_id, source_type, source_id, target_type, target_id, metadata_json)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (link_id, source_type, source_id, target_type, target_id, json.dumps(metadata or {}, ensure_ascii=False)),
        )
        self.conn.commit()

    def propose_action(
        self,
        action_id: str,
        target_type: str,
        target_id: str,
        patch: Dict[str, Any],
        proposer_id: str,
        reason: str,
    ) -> str:
        if action_id not in self.action_types:
            raise ValueError(f"未註冊之 ActionType: {action_id}")
        req_id = f"ACT-{uuid.uuid4().hex[:8].upper()}"
        self.conn.execute(
            """
            INSERT INTO action_requests
            (request_id, action_id, target_type, target_id, patch_json, proposer_id, state, reason, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, 'PROPOSED', ?, ?)
            """,
            (req_id, action_id, target_type, target_id, json.dumps(patch, ensure_ascii=False), proposer_id, reason, utc_now_iso()),
        )
        self.conn.commit()
        self.audit.append(proposer_id, "PROPOSE_ACTION", req_id, {"action_id": action_id, "target": f"{target_type}:{target_id}", "patch": patch})
        return req_id

    def transition_action(self, request_id: str, next_state: str, actor_id: str) -> None:
        cur = self.conn.execute("SELECT state FROM action_requests WHERE request_id = ?", (request_id,))
        row = cur.fetchone()
        if not row:
            raise ValueError(f"找不到 Action 請求: {request_id}")
        curr_state = row[0]
        if next_state not in self.VALID_TRANSITIONS[curr_state]:
            raise ValueError(f"非法狀態轉移: {curr_state} -> {next_state}")

        col_update = ""
        if next_state == "REVIEWED":
            col_update = ", reviewer_id = ?"
        elif next_state == "APPROVED":
            col_update = ", approver_id = ?"

        if col_update:
            self.conn.execute(
                f"UPDATE action_requests SET state = ?, updated_at = ? {col_update} WHERE request_id = ?",
                (next_state, utc_now_iso(), actor_id, request_id),
            )
        else:
            self.conn.execute(
                "UPDATE action_requests SET state = ?, updated_at = ? WHERE request_id = ?",
                (next_state, utc_now_iso(), request_id),
            )
        self.conn.commit()
        self.audit.append(actor_id, f"TRANSITION_{next_state}", request_id, {"from": curr_state, "to": next_state})

    def execute_action(self, request_id: str, policy_req: PolicyRequest) -> Tuple[bool, str]:
        cur = self.conn.execute(
            "SELECT action_id, target_type, target_id, patch_json, state FROM action_requests WHERE request_id = ?",
            (request_id,),
        )
        row = cur.fetchone()
        if not row:
            return False, f"找不到請求 {request_id}"
        action_id, target_type, target_id, patch_json, state = row
        if state != "APPROVED":
            return False, f"DENY: 狀態為 {state}，必須先完成 REVIEWED -> APPROVED 簽核始可執行"

        action_def = self.action_types[action_id]
        allowed, msg = PolicyGate.evaluate(policy_req, action_def)
        if not allowed:
            self.audit.append(policy_req.actor_id, "EXECUTE_BLOCKED", request_id, {"reason": msg})
            return False, msg

        obj = self.get_object(target_type, target_id)
        if not obj:
            return False, f"目標物件 {target_type}:{target_id} 不存在"
        obj.pop("_version", None)
        obj.pop("_updated_at", None)
        patch = json.loads(patch_json)
        obj.update(patch)

        self.upsert_object(target_type, target_id, obj, actor_id=policy_req.actor_id)
        self.conn.execute(
            "UPDATE action_requests SET state = 'EXECUTED', updated_at = ? WHERE request_id = ?",
            (utc_now_iso(), request_id),
        )
        self.conn.commit()
        self.audit.append(policy_req.actor_id, "EXECUTE_ACTION", request_id, {"applied_patch": patch})
        return True, f"EXECUTED: {request_id} 已寫回 {target_type}:{target_id}"

    def create_scenario_sandbox(self, type_id: str) -> "ScenarioSandbox":
        """建立隔離記憶體沙盒（不修改正式 SQLite 狀態庫）。"""
        return ScenarioSandbox(type_id, copy.deepcopy(self.list_objects(type_id)))


class ScenarioSandbox:
    """支援 What-If 反事實模擬之本體論沙盒。"""

    def __init__(self, type_id: str, snapshot: Dict[str, Dict[str, Any]]) -> None:
        self.type_id = type_id
        self.state = snapshot

    def apply_virtual_patch(self, object_id: str, patch: Dict[str, Any]) -> None:
        if object_id not in self.state:
            raise KeyError(f"沙盒找不到物件 {object_id}")
        self.state[object_id].update(patch)

    def evaluate(self, scorer: Callable[[Dict[str, Dict[str, Any]]], Dict[str, Any]]) -> Dict[str, Any]:
        return scorer(self.state)
