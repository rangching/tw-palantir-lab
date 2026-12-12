"""
Lab 03 軍隊 DDIL 斷網自治 CRDT 同步實測腳本（run_ddil_crdt_demo.py）
===================================================================
實作防禦性指管之：
1. OR-Set（Observed-Remove Set）：共同作戰圖像實體增刪不衝突
2. PN-Counter（Positive-Negative Counter）：彈藥與油料庫存加減不衝突
3. 驗證數學收斂性質：交換律（Commutativity）、結合律（Associativity）與冪等律（Idempotency）
"""

from __future__ import annotations

import copy
import uuid
from dataclasses import dataclass, field
from typing import Dict, Set, Tuple


@dataclass
class ORSet:
    adds: Dict[str, Set[str]] = field(default_factory=dict)
    removes: Dict[str, Set[str]] = field(default_factory=dict)

    def add(self, elem: str) -> str:
        tag = uuid.uuid4().hex[:8]
        self.adds.setdefault(elem, set()).add(tag)
        return tag

    def remove(self, elem: str) -> None:
        if elem in self.adds:
            self.removes.setdefault(elem, set()).update(self.adds[elem])

    def value(self) -> Set[str]:
        res = set()
        for elem, add_tags in self.adds.items():
            rem_tags = self.removes.get(elem, set())
            if add_tags - rem_tags:
                res.add(elem)
        return res

    def merge(self, other: "ORSet") -> "ORSet":
        merged = ORSet()
        for k in set(self.adds) | set(other.adds):
            merged.adds[k] = self.adds.get(k, set()) | other.adds.get(k, set())
        for k in set(self.removes) | set(other.removes):
            merged.removes[k] = self.removes.get(k, set()) | other.removes.get(k, set())
        return merged


@dataclass
class PNCounter:
    p: Dict[str, int] = field(default_factory=dict)
    n: Dict[str, int] = field(default_factory=dict)

    def increment(self, node_id: str, amount: int) -> None:
        self.p[node_id] = self.p.get(node_id, 0) + amount

    def decrement(self, node_id: str, amount: int) -> None:
        self.n[node_id] = self.n.get(node_id, 0) + amount

    def value(self) -> int:
        return sum(self.p.values()) - sum(self.n.values())

    def merge(self, other: "PNCounter") -> "PNCounter":
        merged = PNCounter()
        for k in set(self.p) | set(other.p):
            merged.p[k] = max(self.p.get(k, 0), other.p.get(k, 0))
        for k in set(self.n) | set(other.n):
            merged.n[k] = max(self.n.get(k, 0), other.n.get(k, 0))
        return merged


def main() -> int:
    print("=== [Lab 03-A] DDIL 斷網邊緣自治 CRDT 無衝突同步實測 ===")
    # 初始共同狀態（連線時同步完成）
    hq_tracks = ORSet()
    hq_tracks.add("TRACK-UAV-01")
    hq_tracks.add("TRACK-SHIP-09")

    hq_fuel = PNCounter()
    hq_fuel.increment("HQ", 10000)  # 初始 10,000 公升油料

    # 進入 DDIL 斷網狀態：複製狀態至 Tactical Node-A 與 Node-B
    node_a_tracks = copy.deepcopy(hq_tracks)
    node_b_tracks = copy.deepcopy(hq_tracks)
    node_a_fuel = copy.deepcopy(hq_fuel)
    node_b_fuel = copy.deepcopy(hq_fuel)

    # 斷網期間各節點自治操作
    hq_tracks.add("TRACK-SAT-12")
    hq_fuel.increment("HQ", 2000)  # 後勤補入 2,000L

    node_a_tracks.remove("TRACK-UAV-01")  # A節點確認 UAV-01 已降落移除
    node_a_tracks.add("TRACK-RADAR-03")   # A節點新增雷達情資
    node_a_fuel.decrement("NODE_A", 1500) # A節點消耗 1,500L

    node_b_tracks.add("TRACK-AIS-77")     # B節點新增船舶目標
    node_b_fuel.decrement("NODE_B", 800)  # B節點消耗 800L

    print(f"[斷網期間自治] HQ目標數={len(hq_tracks.value())}, A油料={node_a_fuel.value()}L, B油料={node_b_fuel.value()}L")

    # 復聯後依不同順序合併，驗證 CRDT 交換律、結合律與冪等律
    m1_tracks = hq_tracks.merge(node_a_tracks).merge(node_b_tracks)
    m2_tracks = node_b_tracks.merge(hq_tracks.merge(node_a_tracks))
    m3_tracks = m1_tracks.merge(node_a_tracks)  # 重複接收（冪等測試）

    m1_fuel = hq_fuel.merge(node_a_fuel).merge(node_b_fuel)
    m2_fuel = node_b_fuel.merge(hq_fuel.merge(node_a_fuel))
    m3_fuel = m1_fuel.merge(node_b_fuel)

    assert m1_tracks.value() == m2_tracks.value() == m3_tracks.value()
    assert m1_tracks.value() == {"TRACK-SHIP-09", "TRACK-SAT-12", "TRACK-RADAR-03", "TRACK-AIS-77"}
    assert m1_fuel.value() == m2_fuel.value() == m3_fuel.value() == 9700

    print(f"[復聯合併完成] 最終無衝突目標集合: {sorted(m1_tracks.value())}")
    print(f"[復聯合併完成] 最終精確油料總存量: {m1_fuel.value()} L (交換律/結合律/冪等律驗證通過)")
    print("=== [Lab 03-A] 實測全部通過 (PASS) ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
