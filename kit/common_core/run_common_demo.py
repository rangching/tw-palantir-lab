"""
Lab 01 共同篇端到端實測腳本（run_common_demo.py）
=============================================
展示本體論引擎、ABAC/目的限制、Scenario 沙盒、HITL 寫回、
SHA-256 Hash-Chain 竄改偵測與 AI 輸出事實引用 Evals 評測。
"""

import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ontology_engine import ActionType, LinkType, ObjectType, OntologyEngine, PolicyRequest


def run_ai_grounding_eval(ai_summary: str, source_objects: dict) -> dict:
    """簡易 AIP Evals 驗證器：檢查 AI 摘要所引用之物件 ID 與數值是否皆有真實來源憑據。"""
    cited_ids = re.findall(r"\[SRC:([A-Za-z0-9_-]+)\]", ai_summary)
    valid_citations = [cid for cid in cited_ids if cid in source_objects]
    invalid_citations = [cid for cid in cited_ids if cid not in source_objects]
    # 檢查摘要中提到的數字是否在至少一個引用來源中存在
    numbers_in_text = set(re.findall(r"\b\d+\b", ai_summary))
    source_numbers = set()
    for cid in valid_citations:
        source_numbers.update(re.findall(r"\b\d+\b", str(source_objects[cid])))
    ungrounded_numbers = sorted(n for n in numbers_in_text if n not in source_numbers)

    passed = len(valid_citations) > 0 and len(invalid_citations) == 0 and len(ungrounded_numbers) == 0
    return {
        "passed": passed,
        "valid_citations": valid_citations,
        "invalid_citations": invalid_citations,
        "ungrounded_numbers": ungrounded_numbers,
    }


def main() -> int:
    print("=== [Lab 01] 台灣自主本體論核心引擎 端到端實測 ===")
    engine = OntologyEngine(":memory:")

    # 1. 註冊物件、關聯與受控寫回動作契約
    engine.register_object_type(
        ObjectType(
            type_id="WaferLot",
            display_name="晶圓批號",
            primary_key="lot_id",
            classification="SENSITIVE",
            allowed_purposes=["fab_scheduling", "quality_audit"],
            required_fields=["lot_id", "fab_line", "yield_pct", "status"],
        )
    )
    engine.register_link_type(LinkType("ASSIGNED_TO_LINE", "WaferLot", "FabLine", "ONE_TO_MANY"))
    engine.register_action_type(
        ActionType(
            action_id="HOLD_WAFER_LOT",
            target_object_type="WaferLot",
            requires_hitl=True,
            allowed_roles=["yield_engineer", "fab_director"],
            allowed_purposes=["quality_audit"],
        )
    )

    engine.upsert_object("WaferLot", "LOT-2026-A01", {"lot_id": "LOT-2026-A01", "fab_line": "FAB-12A", "yield_pct": 94, "status": "RUNNING"}, actor_id="mes_sync")
    engine.upsert_object("WaferLot", "LOT-2026-B02", {"lot_id": "LOT-2026-B02", "fab_line": "FAB-12B", "yield_pct": 78, "status": "RUNNING"}, actor_id="mes_sync")
    print("[Step 1] 已註冊 ObjectType/ActionType 並寫入 2 筆 WaferLot 物件。")

    # 2. Scenario 沙盒模擬（What-if：假設將 B02 停機檢測後對平均良率之影響）
    sandbox = engine.create_scenario_sandbox("WaferLot")
    sandbox.apply_virtual_patch("LOT-2026-B02", {"status": "HOLD_SIMULATED"})
    sim_result = sandbox.evaluate(
        lambda objs: {
            "active_lots": [k for k, v in objs.items() if v["status"] == "RUNNING"],
            "active_avg_yield": sum(v["yield_pct"] for v in objs.values() if v["status"] == "RUNNING")
            / max(1, sum(1 for v in objs.values() if v["status"] == "RUNNING")),
        }
    )
    assert engine.get_object("WaferLot", "LOT-2026-B02")["status"] == "RUNNING", "沙盒不應汙染正式庫"
    print(f"[Step 2] Scenario 沙盒反事實推演完成（正式庫仍為 RUNNING）: {sim_result}")

    # 3. 提案受控寫回並測試策略閘道阻斷 vs 放行
    req_id = engine.propose_action(
        action_id="HOLD_WAFER_LOT",
        target_type="WaferLot",
        target_id="LOT-2026-B02",
        patch={"status": "ON_HOLD"},
        proposer_id="taide_agent_v1",
        reason="良率 78% 低於警戒線 85%",
    )
    engine.transition_action(req_id, "REVIEWED", "qa_reviewer_chen")
    engine.transition_action(req_id, "APPROVED", "director_lin")

    # 3a. 測試未經人類覆核之 AI 請求（應遭拒絕）
    ok_ai, msg_ai = engine.execute_action(
        req_id,
        PolicyRequest(
            actor_id="taide_agent_v1",
            actor_role="yield_engineer",
            clearance="SENSITIVE",
            purpose="quality_audit",
            action_id="HOLD_WAFER_LOT",
            object_classification="SENSITIVE",
            allowed_purposes=["fab_scheduling", "quality_audit"],
            is_human_verified=False,
            ai_proposed=True,
        ),
    )
    assert not ok_ai
    print(f"[Step 3a] 未覆核 AI 寫回測試 -> {msg_ai}")

    # 3b. 測試目的越界（應遭拒絕）
    ok_purp, msg_purp = engine.execute_action(
        req_id,
        PolicyRequest(
            actor_id="eng_wang",
            actor_role="yield_engineer",
            clearance="SENSITIVE",
            purpose="marketing_analytics",
            action_id="HOLD_WAFER_LOT",
            object_classification="SENSITIVE",
            allowed_purposes=["fab_scheduling", "quality_audit"],
            is_human_verified=True,
        ),
    )
    assert not ok_purp
    print(f"[Step 3b] 目的限制阻斷測試 -> {msg_purp}")

    # 3c. 合法人工覆核寫回（應放行）
    ok_exec, msg_exec = engine.execute_action(
        req_id,
        PolicyRequest(
            actor_id="director_lin",
            actor_role="fab_director",
            clearance="SENSITIVE",
            purpose="quality_audit",
            action_id="HOLD_WAFER_LOT",
            object_classification="SENSITIVE",
            allowed_purposes=["fab_scheduling", "quality_audit"],
            is_human_verified=True,
        ),
    )
    assert ok_exec
    assert engine.get_object("WaferLot", "LOT-2026-B02")["status"] == "ON_HOLD"
    print(f"[Step 3c] 授權人工覆核寫回 -> {msg_exec}")

    # 4. Evals 事實引用評測
    lots = engine.list_objects("WaferLot")
    good_summary = "批號 [SRC:LOT-2026-B02] 良率為 78%，已變更狀態；[SRC:LOT-2026-A01] 良率 94% 維持運作。"
    bad_summary = "批號 [SRC:LOT-9999] 良率跌至 42%，建議全廠停機。"
    eval_good = run_ai_grounding_eval(good_summary, lots)
    eval_bad = run_ai_grounding_eval(bad_summary, lots)
    assert eval_good["passed"] and not eval_bad["passed"]
    print(f"[Step 4] AI Evals 評測 -> 合格摘要={eval_good['passed']} | 幻覺摘要={eval_bad['passed']} (無憑據數字={eval_bad['ungrounded_numbers']})")

    # 5. SHA-256 Hash-Chain 驗真與故意竄改偵測
    ok_chain, chain_msg = engine.audit.verify_chain()
    assert ok_chain
    print(f"[Step 5a] 稽核鏈完整性驗證 -> {chain_msg}")

    # 故意直接竄改 SQLite 第 1 筆紀錄
    engine.conn.execute("UPDATE audit_log SET payload_json = '{\"tampered\":true}' WHERE seq = 1")
    engine.conn.commit()
    ok_tamper, tamper_msg = engine.audit.verify_chain()
    assert not ok_tamper
    print(f"[Step 5b] 模擬事後竄改偵測 -> {tamper_msg}")
    print("=== [Lab 01] 實測全部通過 (PASS) ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
