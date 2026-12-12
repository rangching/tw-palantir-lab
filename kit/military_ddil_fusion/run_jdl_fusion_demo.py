"""
Lab 03 多源情資融合（JDL Level 0–4）與抗欺騙實測腳本（run_jdl_fusion_demo.py）
==========================================================================
1. 2D 簡化卡爾曼濾波（Kalman Filter）對含雜訊雷達／衛星座標進行軌跡平滑估計
2. Dempster-Shafer 證據理論計算目標身分 Belief/Plausibility 與衝突係數 K
3. 注入 AIS 訊號欺騙（Spoofing）：當物理感測器與商業 AIS 嚴重矛盾時，
   驗證系統計算出 K > 0.70 並強制觸發「欺騙風險警報與人工複核」，不盲信單一來源。
"""

from __future__ import annotations

from typing import Dict, Tuple


def kalman_2d_step(
    x: float, y: float, p: float, z_x: float, z_y: float, q: float = 0.05, r: float = 0.8
) -> Tuple[float, float, float]:
    """一階位置融合之純 Python 標量卡爾曼濾波器（避免外部矩陣套件相依）。"""
    p_pred = p + q
    k_gain = p_pred / (p_pred + r)
    x_new = x + k_gain * (z_x - x)
    y_new = y + k_gain * (z_y - y)
    p_new = (1.0 - k_gain) * p_pred
    return x_new, y_new, p_new


def dempster_combine(m1: Dict[frozenset, float], m2: Dict[frozenset, float]) -> Tuple[Dict[frozenset, float], float]:
    """Dempster-Shafer 證據合成法則，回傳 (合成後 mass, 衝突係數 K)。"""
    conflict_k = 0.0
    unnormalized: Dict[frozenset, float] = {}
    for a, va in m1.items():
        for b, vb in m2.items():
            inter = a & b
            prod = va * vb
            if not inter:
                conflict_k += prod
            else:
                unnormalized[inter] = unnormalized.get(inter, 0.0) + prod

    if conflict_k >= 0.999999:
        raise ValueError("感測器完全衝突（K=1.0），無法自動融合")
    norm = 1.0 - conflict_k
    combined = {k: v / norm for k, v in unnormalized.items()}
    return combined, conflict_k


def belief_and_plausibility(mass: Dict[frozenset, float], hyp: frozenset) -> Tuple[float, float]:
    bel = sum(v for s, v in mass.items() if s.issubset(hyp))
    pl = sum(v for s, v in mass.items() if s & hyp)
    return bel, pl


def main() -> int:
    print("=== [Lab 03-B] JDL 多源情資融合與抗欺騙（Spoofing）實測 ===")
    # 辨識框架 Theta = {CIVILIAN_CARGO, MIL_AUXILIARY}
    CIV = frozenset({"CIVILIAN_CARGO"})
    MIL = frozenset({"MIL_AUXILIARY"})
    UNK = frozenset({"CIVILIAN_CARGO", "MIL_AUXILIARY"})

    # 1. 卡爾曼軌跡濾波（模擬3個時間步含雜訊雷達與 SAR 觀測）
    x, y, p = 24.50, 119.80, 1.0
    observations = [(24.55, 119.83), (24.58, 119.85), (24.61, 119.88)]
    for step, (zx, zy) in enumerate(observations, 1):
        x, y, p = kalman_2d_step(x, y, p, zx, zy)
        print(f"[JDL L1 軌跡平滑 t={step}] 觀測=({zx:.2f},{zy:.2f}) -> 估計=({x:.3f},{y:.3f}), 協方差P={p:.3f}")

    # 2. 正常一致情境：岸際雷達微偏民船特徵 + AIS 播報民用貨輪
    m_radar_ok = {CIV: 0.70, MIL: 0.10, UNK: 0.20}
    m_ais_ok = {CIV: 0.85, MIL: 0.05, UNK: 0.10}
    comb_ok, k_ok = dempster_combine(m_radar_ok, m_ais_ok)
    bel_civ, pl_civ = belief_and_plausibility(comb_ok, CIV)
    assert k_ok < 0.30 and bel_civ > 0.90
    print(f"[情境 1：正常一致] 衝突係數 K={k_ok:.3f} (<0.70), 民船信度 Bel={bel_civ:.3f}, Pl={pl_civ:.3f} -> 狀態：正常監控")

    # 3. AIS 欺騙注入情境：SAR 衛星外型與電磁特徵強烈指向非民用輔艦，但 AIS 廣播「民用漁船」
    m_sar_alert = {MIL: 0.90, CIV: 0.02, UNK: 0.08}
    m_ais_spoof = {CIV: 0.88, MIL: 0.02, UNK: 0.10}
    comb_spoof, k_spoof = dempster_combine(m_sar_alert, m_ais_spoof)
    spoof_alert = k_spoof > 0.70
    assert spoof_alert
    print(f"[情境 2：AIS 欺騙注入] 衝突係數 K={k_spoof:.3f} (>0.70) -> SPOOFING_ALERT=True，降級交由情資官人工複核！")
    print("=== [Lab 03-B] 實測全部通過 (PASS) ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
