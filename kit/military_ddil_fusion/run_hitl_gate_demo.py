"""
Lab 03 軍事防禦倫理與人類實質控制（IHL / DoD 3000.09）閘道實測腳本（run_hitl_gate_demo.py）
==========================================================================================
實作嚴格防禦性處置（如雷達警戒模式調整、無人載具搜救改道、港口電子防禦屏障啟用）強制閘道：
1. 國際人道法（IHL）地理圍欄檢查（區別原則與比例原則：嚴禁進入民用醫院／民用港安全緩衝半徑）
2. 禁止 AI 全自主執行（必須人類實質控制 Meaningful Human Control）
3. 雙人獨立電子簽核（Two-Person Integrity，HMAC-SHA256 驗證）
4. 寫入不可竄改 Hash-Chain 決策血緣黑盒子
"""

from __future__ import annotations

import hashlib
import hmac
import math
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import List, Tuple

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "common_core"))
from ontology_engine import ImmutableAuditLog
import sqlite3


PROTECTED_ZONES = [
    {"zone_id": "CIV-HOSP-01", "name": "澎湖民用綜合醫院", "lat": 23.568, "lon": 119.566, "buffer_km": 2.0},
    {"zone_id": "CIV-PORT-02", "name": "台中商港主航道民船區", "lat": 24.285, "lon": 120.510, "buffer_km": 3.0},
]

DEMO_SECRET_KEYS = {
    "OPS_DUTY_OFFICER_LIN": b"key-ops-lin-2026-demo",
    "LEGAL_ROE_ADVISOR_CHEN": b"key-roe-chen-2026-demo",
}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def sign_decision(signer_id: str, payload: str) -> str:
    key = DEMO_SECRET_KEYS[signer_id]
    return hmac.new(key, payload.encode("utf-8"), hashlib.sha256).hexdigest()


@dataclass
class DefensiveActionProposal:
    proposal_id: str
    action_type: str  # 僅限防禦性警戒、電戰干擾屏障或搜救調度
    target_lat: float
    target_lon: float
    ai_generated: bool
    signatures: List[Tuple[str, str]]  # [(signer_id, hmac_hex)]


def evaluate_hitl_defense_gate(prop: DefensiveActionProposal, audit: ImmutableAuditLog) -> Tuple[bool, str]:
    # 1. IHL 區別原則與地理圍欄緩衝檢查
    for z in PROTECTED_ZONES:
        dist = haversine_km(prop.target_lat, prop.target_lon, z["lat"], z["lon"])
        if dist < z["buffer_km"]:
            reason = f"BLOCKED_IHL_GEOFENCE: 距離受保護民用設施 {z['name']} 僅 {dist:.2f}km（低於安全緩衝 {z['buffer_km']}km）"
            audit.append("hitl_gate", "GATE_BLOCKED", prop.proposal_id, {"reason": reason})
            return False, reason

    # 2. 人類實質控制與雙人電子簽核驗證（不可由 AI 代簽、不可同一人重簽）
    payload = f"{prop.proposal_id}|{prop.action_type}|{prop.target_lat:.4f}|{prop.target_lon:.4f}"
    valid_signers = set()
    for signer_id, sig in prop.signatures:
        if signer_id not in DEMO_SECRET_KEYS:
            continue
        expected_sig = sign_decision(signer_id, payload)
        if hmac.compare_digest(expected_sig, sig):
            valid_signers.add(signer_id)

    if len(valid_signers) < 2 or "LEGAL_ROE_ADVISOR_CHEN" not in valid_signers:
        reason = f"BLOCKED_MISSING_TPI_OR_ROE: 需要至少 2 名合格人員（含法制 ROE 審查官）完成獨立簽核，目前合格人數={len(valid_signers)}"
        audit.append("hitl_gate", "GATE_BLOCKED", prop.proposal_id, {"reason": reason})
        return False, reason

    entry_hash = audit.append(
        ",".join(sorted(valid_signers)),
        "DEFENSIVE_ACTION_RELEASED",
        prop.proposal_id,
        {"action_type": prop.action_type, "ai_assisted": prop.ai_generated, "verified_signers": sorted(valid_signers)},
    )
    return True, f"RELEASED: 已通過 IHL 地理圍欄與雙人 ROE 簽核，寫入黑盒子雜湊 {entry_hash[:16]}..."


def main() -> int:
    print("=== [Lab 03-C] 軍事防禦倫理與人類實質控制（IHL/HITL）閘道實測 ===")
    conn = sqlite3.connect(":memory:")
    audit = ImmutableAuditLog(conn)

    # 測試 1：AI 全自主提案（零人類簽核）-> 強制阻斷
    p1 = DefensiveActionProposal("PROP-001", "DEPLOY_EW_DECOY_BARRIER", 23.800, 119.300, True, [])
    ok1, msg1 = evaluate_hitl_defense_gate(p1, audit)
    assert not ok1
    print(f"[測試 1：AI 零簽核提案] -> {msg1}")

    # 測試 2：單一作戰官簽核，缺少法制 ROE 審查官 -> 強制阻斷
    payload2 = "PROP-002|DEPLOY_EW_DECOY_BARRIER|23.8000|119.3000"
    p2 = DefensiveActionProposal(
        "PROP-002", "DEPLOY_EW_DECOY_BARRIER", 23.800, 119.300, True,
        [("OPS_DUTY_OFFICER_LIN", sign_decision("OPS_DUTY_OFFICER_LIN", payload2))]
    )
    ok2, msg2 = evaluate_hitl_defense_gate(p2, audit)
    assert not ok2
    print(f"[測試 2：單人簽核缺 ROE] -> {msg2}")

    # 測試 3：距離澎湖民用醫院僅 0.4km（即使雙人簽核仍被 IHL 地理圍欄阻斷）
    payload3 = "PROP-003|DEPLOY_EW_DECOY_BARRIER|23.5700|119.5670"
    p3 = DefensiveActionProposal(
        "PROP-003", "DEPLOY_EW_DECOY_BARRIER", 23.570, 119.567, True,
        [
            ("OPS_DUTY_OFFICER_LIN", sign_decision("OPS_DUTY_OFFICER_LIN", payload3)),
            ("LEGAL_ROE_ADVISOR_CHEN", sign_decision("LEGAL_ROE_ADVISOR_CHEN", payload3)),
        ],
    )
    ok3, msg3 = evaluate_hitl_defense_gate(p3, audit)
    assert not ok3
    print(f"[測試 3：IHL 地理圍欄紅線] -> {msg3}")

    # 測試 4：安全空海域防禦佈署 + 雙人獨立簽核 -> 放行並寫入稽核黑盒子
    payload4 = "PROP-004|DEPLOY_EW_DECOY_BARRIER|23.8000|119.3000"
    p4 = DefensiveActionProposal(
        "PROP-004", "DEPLOY_EW_DECOY_BARRIER", 23.800, 119.300, True,
        [
            ("OPS_DUTY_OFFICER_LIN", sign_decision("OPS_DUTY_OFFICER_LIN", payload4)),
            ("LEGAL_ROE_ADVISOR_CHEN", sign_decision("LEGAL_ROE_ADVISOR_CHEN", payload4)),
        ],
    )
    ok4, msg4 = evaluate_hitl_defense_gate(p4, audit)
    assert ok4
    print(f"[測試 4：合規雙人覆核放行] -> {msg4}")

    ok_chain, chain_msg = audit.verify_chain()
    assert ok_chain
    print(f"[黑盒子驗真] -> {chain_msg}")
    print("=== [Lab 03-C] 實測全部通過 (PASS) ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
