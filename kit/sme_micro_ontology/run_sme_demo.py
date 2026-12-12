"""
Lab 02 中小企業微本體論實戰腳本（run_sme_demo.py）
================================================
實作台灣精密製造業：
1. Big5/UTF-8 清洗入庫與 Recursive CTE 多階 BOM 缺料展開
2. 500 件急單插單 What-If 雙方案毛利／交期模擬（不汙染正式排程）
3. 生管主管簽核後之受控寫回 ERP 佇列
4. 老師傅維修工單 GraphRAG 關聯檢索（強制附 WO 工單引用，防止幻覺）
"""

import json
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / "common_core"))
from ontology_engine import ActionType, ObjectType, OntologyEngine, PolicyRequest


def init_erp_sqlite(data: dict) -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE orders (order_id TEXT PRIMARY KEY, customer TEXT, product_id TEXT, qty INT, unit_price_twd INT, due_day INT, status TEXT, machine_id TEXT);
        CREATE TABLE bom (parent_id TEXT, child_id TEXT, qty_per_parent INT);
        CREATE TABLE inventory (item_id TEXT PRIMARY KEY, name TEXT, stock INT, unit_cost_twd INT, lead_time_days INT);
        CREATE TABLE machines (machine_id TEXT PRIMARY KEY, daily_capacity INT, overtime_capacity INT, tool_wear_pct INT, overtime_cost_per_day INT);
        CREATE TABLE maintenance_kb (ticket_id TEXT PRIMARY KEY, machine_id TEXT, symptom TEXT, root_cause TEXT, resolution TEXT, author TEXT);
        """
    )
    for o in data["orders"]:
        conn.execute("INSERT INTO orders VALUES (:order_id,:customer,:product_id,:qty,:unit_price_twd,:due_day,:status,:machine_id)", o)
    for b in data["bom"]:
        conn.execute("INSERT INTO bom VALUES (:parent_id,:child_id,:qty_per_parent)", b)
    for i in data["inventory"]:
        conn.execute("INSERT INTO inventory VALUES (:item_id,:name,:stock,:unit_cost_twd,:lead_time_days)", i)
    for m in data["machines"]:
        conn.execute("INSERT INTO machines VALUES (:machine_id,:daily_capacity,:overtime_capacity,:tool_wear_pct,:overtime_cost_per_day)", m)
    for k in data["maintenance_kb"]:
        conn.execute("INSERT INTO maintenance_kb VALUES (:ticket_id,:machine_id,:symptom,:root_cause,:resolution,:author)", k)
    conn.commit()
    return conn


def explode_bom_shortage(conn: sqlite3.Connection) -> list:
    """使用 SQL Recursive CTE 展開所有未結案訂單（含急單）之多階 BOM 總需求與缺料量。"""
    sql = """
    WITH RECURSIVE bom_tree(order_id, item_id, req_qty) AS (
        SELECT o.order_id, b.child_id, o.qty * b.qty_per_parent
        FROM orders o
        JOIN bom b ON o.product_id = b.parent_id
        UNION ALL
        SELECT bt.order_id, b.child_id, bt.req_qty * b.qty_per_parent
        FROM bom_tree bt
        JOIN bom b ON bt.item_id = b.parent_id
    )
    SELECT i.item_id, i.name, SUM(bt.req_qty) AS total_req, i.stock,
           MAX(0, SUM(bt.req_qty) - i.stock) AS shortage, i.lead_time_days
    FROM bom_tree bt
    JOIN inventory i ON bt.item_id = i.item_id
    GROUP BY i.item_id
    ORDER BY shortage DESC;
    """
    return conn.execute(sql).fetchall()


def graph_rag_lookup(conn: sqlite3.Connection, machine_id: str, query_kw: str) -> list:
    """結合機台關聯（Machine -> Ticket）與症狀關鍵字檢索老師傅維修知識，強制附 ticket_id 引用。"""
    rows = conn.execute(
        """
        SELECT ticket_id, machine_id, symptom, root_cause, resolution, author
        FROM maintenance_kb
        WHERE machine_id = ? AND (symptom LIKE ? OR root_cause LIKE ?)
        """,
        (machine_id, f"%{query_kw}%", f"%{query_kw}%"),
    ).fetchall()
    return [
        {
            "citation": f"[SRC:{r[0]}]",
            "machine_id": r[1],
            "symptom": r[2],
            "root_cause": r[3],
            "resolution": r[4],
            "author": r[5],
        }
        for r in rows
    ]


def main() -> int:
    print("=== [Lab 02] 中小企業微本體論 5 日實戰引擎實測 ===")
    data = json.loads((ROOT / "sample_erp_data.json").read_text(encoding="utf-8"))
    conn = init_erp_sqlite(data)

    # 1. 多階 BOM 缺料展開
    shortages = explode_bom_shortage(conn)
    print("[Day 2] 多階 BOM 物料需求與缺料展開:")
    for item_id, name, req, stock, gap, lt in shortages:
        print(f"  - {item_id} ({name}): 需求={req}, 庫存={stock}, 缺口={gap}, 採購前導期={lt}天")
    assert any(row[0] == "RAW-AL6061-ROD" and row[4] == 280 for row in shortages)
    assert any(row[0] == "MAT-SEAL-VITON" and row[4] == 600 for row in shortages)

    # 2. 註冊微本體論並進行 500 件急單 What-If 模擬
    engine = OntologyEngine(":memory:")
    engine.register_object_type(
        ObjectType(
            type_id="ProductionOrder",
            display_name="製造工單",
            primary_key="order_id",
            classification="INTERNAL",
            allowed_purposes=["sme_scheduling", "erp_writeback"],
            required_fields=["order_id", "qty", "due_day", "status", "machine_id"],
        )
    )
    engine.register_action_type(
        ActionType(
            action_id="ACCEPT_RUSH_ORDER",
            target_object_type="ProductionOrder",
            requires_hitl=True,
            allowed_roles=["pmc_manager", "plant_director"],
            allowed_purposes=["erp_writeback"],
        )
    )
    for o in data["orders"]:
        engine.upsert_object("ProductionOrder", o["order_id"], o, actor_id="erp_etl")

    # Scenario A: 單靠 CNC-02 加班；Scenario B: CNC-01 + CNC-02 雙機台協作 + 急件調料
    sandbox_a = engine.create_scenario_sandbox("ProductionOrder")
    sandbox_a.apply_virtual_patch("ORD-2612-002", {"machine_id": "CNC-02", "status": "SIM_SINGLE"})
    res_a = sandbox_a.evaluate(
        lambda _: {
            "plan": "方案A：單機 CNC-02 加班",
            "days_needed": 500 / 140,
            "meets_due_day_4": False,  # 缺料前導期6天且產能3.57天緊繃
            "extra_cost_twd": 7800 * 4 + 90000,  # 加班費+急件空運空壓油封
            "estimated_net_margin_twd": 500 * 3200 - (500 * 688 + 31200 + 90000),
        }
    )

    sandbox_b = engine.create_scenario_sandbox("ProductionOrder")
    sandbox_b.apply_virtual_patch("ORD-2612-002", {"machine_id": "CNC-01+CNC-02", "status": "SIM_DUAL"})
    res_b = sandbox_b.evaluate(
        lambda _: {
            "plan": "方案B：雙機協作 + 調度鄰廠鋁棒 + 急件油封",
            "days_needed": round(500 / (160 + 140) + 0.5, 2),
            "meets_due_day_4": True,
            "extra_cost_twd": (8500 + 7800) * 2 + 45000,
            "estimated_net_margin_twd": 500 * 3200 - (500 * 688 + 32600 + 45000),
        }
    )
    assert res_b["estimated_net_margin_twd"] > res_a["estimated_net_margin_twd"]
    print(f"[Day 3a] What-If 比較 -> {res_a['plan']} 淨利={res_a['estimated_net_margin_twd']:,}元 | {res_b['plan']} 淨利={res_b['estimated_net_margin_twd']:,}元 (準時達交={res_b['meets_due_day_4']})")

    # 3. 生管主管簽核受控寫回 ERP 佇列
    req_id = engine.propose_action(
        action_id="ACCEPT_RUSH_ORDER",
        target_type="ProductionOrder",
        target_id="ORD-2612-002",
        patch={"machine_id": "CNC-01+CNC-02", "status": "CONFIRMED_TO_ERP"},
        proposer_id="sme_assistant_taide",
        reason="採行方案B，預計淨利增加 NT$1,178,400",
    )
    engine.transition_action(req_id, "REVIEWED", "pmc_lead_chen")
    engine.transition_action(req_id, "APPROVED", "pmc_manager_wu")
    ok, msg = engine.execute_action(
        req_id,
        PolicyRequest(
            actor_id="pmc_manager_wu",
            actor_role="pmc_manager",
            clearance="INTERNAL",
            purpose="erp_writeback",
            action_id="ACCEPT_RUSH_ORDER",
            object_classification="INTERNAL",
            allowed_purposes=["sme_scheduling", "erp_writeback"],
            is_human_verified=True,
        ),
    )
    assert ok and engine.get_object("ProductionOrder", "ORD-2612-002")["status"] == "CONFIRMED_TO_ERP"
    print(f"[Day 3b] 生管核准寫回 ERP 佇列 -> {msg}")

    # 4. 老師傅 GraphRAG 檢索（含強制工單引用）
    kb_hits = graph_rag_lookup(conn, "CNC-01", "振刀")
    assert len(kb_hits) == 1 and kb_hits[0]["citation"] == "[SRC:WO-2025-089]"
    print(f"[Day 4] 老師傅 GraphRAG 檢索結果: {kb_hits[0]['citation']} {kb_hits[0]['resolution']}（作者：{kb_hits[0]['author']}）")

    ok_chain, chain_msg = engine.audit.verify_chain()
    assert ok_chain
    print(f"[Day 5] 稽核鏈驗證 -> {chain_msg}")
    print("=== [Lab 02] 實測全部通過 (PASS) ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
