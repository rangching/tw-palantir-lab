"""
Lab 04 政府跨部會聯邦本體論、反詐 PSI 與差分隱私實測腳本（run_privacy_antifraud_demo.py）
===========================================================================================
對齊憲法法庭 111 年憲判字第 13 號判決、2026《人工智慧基本法》與 PDPC 個資規範：
1. 三座獨立 SQLite 機關節點（健保公衛庫、金融聯防庫、電信異常庫），不複製集中原始個資
2. 強制執行公民退出權（Opt-out）過濾
3. Salted SHA-256 隱私集合交集（PSI）跨機構人頭帳戶關聯評分，並強制嚴禁 AI 自動凍帳
4. epsilon-差分隱私（Laplace Mechanism）公衛區域統計與誤差量化
"""

from __future__ import annotations

import hashlib
import math
import random
import sqlite3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "common_core"))
from ontology_engine import ActionType, ObjectType, OntologyEngine, PolicyRequest


def salted_psi_token(national_id: str, session_salt: str) -> str:
    return hashlib.sha256(f"{session_salt}:{national_id}".encode("utf-8")).hexdigest()


def laplace_noise(scale: float, rng: random.Random) -> float:
    u = rng.uniform(-0.5, 0.5)
    return -scale * math.copysign(1.0, u) * math.log(1.0 - 2.0 * abs(u))


def main() -> int:
    print("=== [Lab 04-B] 跨部會聯邦本體論、PSI 反詐與差分隱私實測 ===")
    # 1. 建立三座獨立機關資料庫（模擬資料留存原地、不集中複製）
    db_health = sqlite3.connect(":memory:")
    db_bank = sqlite3.connect(":memory:")
    db_telecom = sqlite3.connect(":memory:")

    db_health.execute("CREATE TABLE cases (citizen_id TEXT, district TEXT, opt_out INT)")
    db_health.executemany(
        "INSERT INTO cases VALUES (?, ?, ?)",
        [
            ("A123456789", "信義區", 0),
            ("B223456789", "信義區", 1),  # 已行使退出權
            ("C123456789", "大安區", 0),
            ("D223456789", "信義區", 0),
        ],
    )

    db_bank.execute("CREATE TABLE accounts (acct_id TEXT, owner_id TEXT, rapid_outflow_cnt INT)")
    db_bank.executemany(
        "INSERT INTO accounts VALUES (?, ?, ?)",
        [
            ("ACCT-881", "X999000111", 18),
            ("ACCT-882", "Y888000222", 2),
        ],
    )

    db_telecom.execute("CREATE TABLE sim_alerts (phone TEXT, owner_id TEXT, fraud_reports INT)")
    db_telecom.executemany(
        "INSERT INTO sim_alerts VALUES (?, ?, ?)",
        [
            ("0912-000-111", "X999000111", 9),
            ("0922-000-222", "Z777000333", 5),
        ],
    )

    # 2. 聯邦智慧公衛查詢：尊重公民退出權 + epsilon-差分隱私（epsilon = 1.0）
    rows = db_health.execute("SELECT district, COUNT(*) FROM cases WHERE opt_out = 0 GROUP BY district").fetchall()
    excluded = db_health.execute("SELECT COUNT(*) FROM cases WHERE opt_out = 1").fetchone()[0]
    assert excluded == 1
    rng = random.Random(2026)
    epsilon = 1.0
    sensitivity = 1.0
    dp_results = {}
    for district, true_cnt in rows:
        noisy = max(0.0, true_cnt + laplace_noise(sensitivity / epsilon, rng))
        dp_results[district] = (true_cnt, round(noisy, 2))
    print(f"[聯邦公衛與退出權] 已排除 {excluded} 筆行使退出權資料；差分隱私區域統計(epsilon=1.0): {dp_results}")

    # 3. 跨機構 PSI 反詐（不交換明文身分證字號）
    session_salt = "T-ROAD-SESSION-20261212"
    bank_tokens = {
        salted_psi_token(r[1], session_salt): (r[0], r[2])
        for r in db_bank.execute("SELECT acct_id, owner_id, rapid_outflow_cnt FROM accounts").fetchall()
    }
    tel_tokens = {
        salted_psi_token(r[1], session_salt): (r[0], r[2])
        for r in db_telecom.execute("SELECT phone, owner_id, fraud_reports FROM sim_alerts").fetchall()
    }
    matched_tokens = set(bank_tokens) & set(tel_tokens)
    assert len(matched_tokens) == 1
    tok = next(iter(matched_tokens))
    acct_id, outflow_cnt = bank_tokens[tok]
    phone, reports = tel_tokens[tok]
    risk_score = min(1.0, round((outflow_cnt * 0.035) + (reports * 0.04), 2))
    print(f"[PSI 跨機構交集] 去識別代幣命中 1 筆關聯 ({acct_id} <-> {phone}), 風險分數={risk_score}")

    # 4. 反詐處置閘道：嚴禁 AI 自動凍帳，必須經過 165/金融審查官實質覆核
    engine = OntologyEngine(":memory:")
    engine.register_object_type(
        ObjectType("SuspiciousAccount", "高風險警示帳戶", "acct_id", "RESTRICTED", ["anti_fraud_review"], ["acct_id", "risk_score", "status"])
    )
    engine.register_action_type(
        ActionType("FLAG_TEMPORARY_HOLD", "SuspiciousAccount", True, ["cib_165_officer", "bank_aml_officer"], ["anti_fraud_review"])
    )
    engine.upsert_object("SuspiciousAccount", acct_id, {"acct_id": acct_id, "risk_score": risk_score, "status": "UNDER_MONITORING"}, actor_id="psi_gateway")

    req_id = engine.propose_action("FLAG_TEMPORARY_HOLD", "SuspiciousAccount", acct_id, {"status": "PENDING_BANK_VERIFICATION"}, "gnn_fraud_model", "PSI交集+高頻轉出異常")
    engine.transition_action(req_id, "REVIEWED", "bank_aml_reviewer")
    engine.transition_action(req_id, "APPROVED", "cib_165_officer_wu")

    # 嘗試 AI 直接自動凍帳 -> 必須失敗
    ok_auto, msg_auto = engine.execute_action(
        req_id,
        PolicyRequest("gnn_fraud_model", "bank_aml_officer", "RESTRICTED", "anti_fraud_review", "FLAG_TEMPORARY_HOLD", "RESTRICTED", ["anti_fraud_review"], is_human_verified=False, ai_proposed=True),
    )
    assert not ok_auto
    print(f"[反詐 AI 自動凍帳攔截] -> {msg_auto}")

    # 經由人工實質覆核 -> 允許進入銀行人工照會狀態
    ok_human, msg_human = engine.execute_action(
        req_id,
        PolicyRequest("cib_165_officer_wu", "cib_165_officer", "RESTRICTED", "anti_fraud_review", "FLAG_TEMPORARY_HOLD", "RESTRICTED", ["anti_fraud_review"], is_human_verified=True),
    )
    assert ok_human
    print(f"[人工實質覆核放行] -> {msg_human}")
    print("=== [Lab 04-B] 實測全部通過 (PASS) ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
