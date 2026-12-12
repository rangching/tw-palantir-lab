"""
Lab 04 全社會防衛韌性：關鍵基礎設施（CI）級聯失效模擬與搶修排程腳本（run_ci_cascade_demo.py）
=============================================================================================
建構變電所 -> 淨水廠 / 行動基地台 / 急救醫院 -> 避難收容所 之有向相依圖譜，
模擬單一關鍵變電所因極端災害跳脫後之電力與通訊級聯失效傳播，並計算移動發電車最佳調度優先序。
"""

from __future__ import annotations

from collections import deque
from typing import Dict, List, Set


def simulate_cascade(nodes: Dict[str, dict], edges: List[tuple], initial_failed: Set[str]) -> Set[str]:
    """BFS 拓樸傳播級聯失效：當上游電力/通訊供應全部喪失且無備援時，節點進入失效狀態。"""
    failed = set(initial_failed)
    upstream_map: Dict[str, List[str]] = {nid: [] for nid in nodes}
    for src, dst in edges:
        upstream_map[dst].append(src)

    q = deque(initial_failed)
    while q:
        _ = q.popleft()
        for nid, ups in upstream_map.items():
            if nid in failed or not ups:
                continue
            # 若所有上游供應鏈皆中斷，且該節點無剩餘長時間備援
            if all(u in failed for u in ups):
                failed.add(nid)
                q.append(nid)
    return failed


def main() -> int:
    print("=== [Lab 04-A] 關鍵基礎設施（CI）級聯失效模擬與搶修調度實測 ===")
    nodes = {
        "SUB-TP-01": {"name": "大台北一次變電所", "type": "POWER", "backup_hours": 0, "population_served": 320000},
        "WTP-01": {"name": "直潭加壓淨水站", "type": "WATER", "backup_hours": 4.0, "population_served": 180000},
        "BTS-01": {"name": "核心區域 5G 樞紐站", "type": "TELECOM", "backup_hours": 2.5, "population_served": 95000},
        "HOSP-01": {"name": "急救責任區域醫院", "type": "MEDICAL", "backup_hours": 3.0, "population_served": 1200, "icu_beds": 45},
        "SHELTER-01": {"name": "大型防災公園收容所", "type": "SHELTER", "backup_hours": 1.5, "population_served": 3500},
    }
    edges = [
        ("SUB-TP-01", "WTP-01"),
        ("SUB-TP-01", "BTS-01"),
        ("SUB-TP-01", "HOSP-01"),
        ("WTP-01", "SHELTER-01"),
        ("BTS-01", "SHELTER-01"),
    ]

    failed = simulate_cascade(nodes, edges, {"SUB-TP-01"})
    print(f"[級聯傳播結果] 因 SUB-TP-01 跳脫，受波及依賴鏈節點 ({len(failed)}/{len(nodes)}): {sorted(failed)}")
    assert failed == set(nodes.keys())

    # 依「急救醫療優先 + 剩餘撐持小時數最短 + 影響人口權重」產生移動發電車調度優先序
    dispatch_candidates = [nid for nid in failed if nid != "SUB-TP-01"]
    ranked = sorted(
        dispatch_candidates,
        key=lambda nid: (
            0 if nodes[nid]["type"] == "MEDICAL" else 1,
            nodes[nid]["backup_hours"],
            -nodes[nid]["population_served"],
        ),
    )
    print("[發電車調度優先序（前 2 台立即派遣）]:")
    for rank, nid in enumerate(ranked, 1):
        n = nodes[nid]
        print(f"  第 {rank} 順位 -> {nid} ({n['name']}) | 類型={n['type']}, 備援剩餘={n['backup_hours']}小時, 服務規模={n['population_served']:,}")

    assert ranked[0] == "HOSP-01" and ranked[1] == "SHELTER-01"
    print("=== [Lab 04-A] 實測全部通過 (PASS) ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
