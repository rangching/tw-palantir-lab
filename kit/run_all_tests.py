"""
台灣版 Palantir Starter Kit 一鍵自動化全測腳本（run_all_tests.py）
==================================================================
依序執行共同篇、中小企業篇、軍隊指揮決策篇、臺灣政府篇共 7 支端到端實測程式，
並彙總每支程式的執行狀態與耗時；任一腳本失敗即回傳非零退出碼。
"""

import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent

TESTS = [
    ("Lab 01：共同篇本體論核心引擎", ROOT / "common_core" / "run_common_demo.py"),
    ("Lab 02：中小企業微本體論實戰", ROOT / "sme_micro_ontology" / "run_sme_demo.py"),
    ("Lab 03-A：軍隊 DDIL 斷網 CRDT 同步", ROOT / "military_ddil_fusion" / "run_ddil_crdt_demo.py"),
    ("Lab 03-B：軍隊 JDL 多源融合與抗欺騙", ROOT / "military_ddil_fusion" / "run_jdl_fusion_demo.py"),
    ("Lab 03-C：軍事 IHL 與人類實質控制閘道", ROOT / "military_ddil_fusion" / "run_hitl_gate_demo.py"),
    ("Lab 04-A：政府 CI 級聯失效與防災調度", ROOT / "gov_federated_demo" / "run_ci_cascade_demo.py"),
    ("Lab 04-B：政府聯邦本體論、PSI 反詐與差分隱私", ROOT / "gov_federated_demo" / "run_privacy_antifraud_demo.py"),
]


def main() -> int:
    print("=================================================================")
    print("  台灣版 Palantir Starter Kit 全套端到端驗證（7 項測試）")
    print("=================================================================\n")
    failures = 0
    for name, script in TESTS:
        t0 = time.perf_counter()
        proc = subprocess.run([sys.executable, str(script)], capture_output=True, text=True)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        status = "PASS" if proc.returncode == 0 else "FAIL"
        print(f"[{status}] {name} ({elapsed_ms:.1f} ms)")
        print(proc.stdout.strip())
        if proc.stderr.strip():
            print("  [STDERR]", proc.stderr.strip())
        print("-" * 65)
        if proc.returncode != 0:
            failures += 1

    print(f"\n總結：{len(TESTS) - failures}/{len(TESTS)} 項通過，失敗={failures}")
    return 1 if failures > 0 else 0


if __name__ == "__main__":
    raise SystemExit(main())
