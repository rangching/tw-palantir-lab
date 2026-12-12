# 台灣版 Palantir 可執行參考程式套件（Starter Kit）

> **設計原則**：潔淨室（Clean-Room）開源架構 × 零外部相依立即可跑（Python 3.10+ 標準函式庫）× 正式環境一對一對應

本程式套件將專書第一至第四篇的核心技術原理轉化為可在本機直接執行、驗證與修改的參考程式碼，涵蓋**共同本體論引擎與策略閘道**、**中小企業微本體論**、**軍隊 DDIL 邊緣自治與防禦倫理閘道**，以及**政府跨部會聯邦本體論與全社會防衛韌性**。

---

## 一、環境需求與一鍵全測

- **最低需求**：`Python 3.10+`（僅使用 `sqlite3`、`json`、`hashlib`、`hmac`、`math`、`dataclasses` 等標準函式庫）。
- **選配正式元件**（供手冊生產環境對照用）：Docker / Docker Compose、OPA CLI、Zarf CLI、DuckDB / Apache Iceberg、PostgreSQL / pgvector、Ollama（TAIDE 模型）。

### 一鍵執行全套 7 支實測腳本

```bash
cd "/Users/wuruiqing/Documents/47./taiwan-palantir-book/starter-kit"
python3 run_all_tests.py
```

---

## 二、套件模組與實作手冊對照表

| 模組路徑 | 對應實作手冊 | 核心技術實作內容 |
| :--- | :--- | :--- |
| `common_core/ontology_engine.py`<br>`common_core/policy_rules.rego`<br>`common_core/run_common_demo.py` | [Lab 01：共同篇](../labs/lab01_共同篇_從零建置台灣版Palantir核心引擎.md) | 物件／關聯／動作契約、SQLite 事件溯源、HITL 狀態機、SHA-256 Hash-Chain 竄改偵測、ABAC 策略評估、Scenario 沙盒、AI Evals |
| `sme_micro_ontology/sample_erp_data.json`<br>`sme_micro_ontology/run_sme_demo.py` | [Lab 02：中小企業篇](../labs/lab02_中小企業篇_五日實戰建置手冊.md) | Recursive CTE 多階 BOM 缺料展開、500 件急單 What-If 模擬、生管核准寫回 ERP 佇列、老師傅維修 GraphRAG 引用驗證 |
| `military_ddil_fusion/run_ddil_crdt_demo.py`<br>`military_ddil_fusion/run_jdl_fusion_demo.py`<br>`military_ddil_fusion/run_hitl_gate_demo.py` | [Lab 03：軍隊指揮決策篇](../labs/lab03_軍隊指揮決策篇_DDIL邊緣指管與情資融合實作手冊.md) | DDIL 三節點 CRDT（OR-Set / PN-Counter）斷網復聯合併、2D 卡爾曼濾波 + Dempster-Shafer 抗 AIS 欺騙警報、IHL 地理圍欄 + 雙人電子簽核黑盒子 |
| `gov_federated_demo/run_ci_cascade_demo.py`<br>`gov_federated_demo/run_privacy_antifraud_demo.py` | [Lab 04：臺灣政府篇](../labs/lab04_臺灣政府篇_跨部會聯邦本體論與反詐防災實作手冊.md) | 關鍵基礎設施（CI）級聯失效推演與發電車調度、三機關聯邦查詢、公民退出權、Salted Hash PSI 跨行反詐（嚴禁自動凍帳）、$\epsilon$-差分隱私統計 |
