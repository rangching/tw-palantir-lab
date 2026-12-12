// 能力清單：track（篇）× role（director 技術總監／engineer 工程師）× layer（L1–L5、ORG）
// 狀態在進度裡記為 0 未開始、1 學習中（+10 XP）、2 已會（+30 XP）；tools 對應 tools.js 的 id；ref 對應書稿 slug
window.SKILLS = [
  // ===================== 共同篇：技術總監 =====================
  { id: "c-d1", track: "common", role: "director", layer: "ORG", title: "說清楚 Palantir 賣的是決策作業系統", desc: "能用五大平台（Gotham、Foundry、Apollo、AIP、OSDK）講出資料到決策的閉環，分辨看板與決策系統的差別。", ref: ["ch01", "ch02"] },
  { id: "c-d2", track: "common", role: "director", layer: "L2", title: "以本體論為核心規劃系統邊界", desc: "決定哪些業務實體要成為物件、哪些行為要成為受控動作，避免做成另一個資料湖。", ref: ["ch03"] },
  { id: "c-d3", track: "common", role: "director", layer: "L5", title: "五層開源堆疊選型與替代方案", desc: "替每一層選主選與備選工具，評估授權、原產國、社群活躍度與退場成本。", ref: ["ch04", "appB"], tools: ["iceberg", "neo4j", "ollama", "opa", "zarf"] },
  { id: "c-d4", track: "common", role: "director", layer: "L4", title: "把法規要求轉成可驗證的技術控制", desc: "對接《人工智慧基本法》《資通安全管理法》《個資法》與 PDPC，列出每條要求對應的程式控制與證據。", ref: ["ch05"] },
  { id: "c-d5", track: "common", role: "director", layer: "ORG", title: "建立前線部署工程師（FDE）制度", desc: "設計 Echo／Delta 雙軌、Five Whys 根因文化與 1–5 天 Bootcamp 驗收，取代規格書外包。", ref: ["ch06"] },
  { id: "c-d6", track: "common", role: "director", layer: "ORG", title: "三年路線圖、KPI 與熔斷退場", desc: "訂出分階段里程碑、量化 KPI 與四大熔斷條件，失敗時能及早停損。", ref: ["ch15"] },
  { id: "c-d7", track: "common", role: "director", layer: "ORG", title: "總擁有成本與人力配置", desc: "估算軟體、硬體、維運與人力成本，知道何時該從單機擴成叢集。", ref: ["ch04", "ch07"] },
  { id: "c-d8", track: "common", role: "director", layer: "L4", title: "供應鏈安全與潔淨室開發原則", desc: "要求 SBOM、簽章與授權稽核，確保不複製商業產品程式碼，也不引入有疑慮的元件。", ref: ["ch04", "appA"], tools: ["syft", "cosign", "trivy"] },

  // ===================== 共同篇：工程師 =====================
  { id: "c-e1", track: "common", role: "engineer", layer: "L5", title: "容器化開發環境", desc: "用 Docker Compose 起停多服務、管理 volume 與 .env，看懂連接埠只綁 127.0.0.1 的原因。", ref: ["lab01", "appB"], tools: ["docker", "colima"] },
  { id: "c-e2", track: "common", role: "engineer", layer: "L1", title: "SQL 與 PostgreSQL 基本功", desc: "建表、索引、交易、JSONB、遞迴 CTE，能讀懂查詢計畫。", ref: ["lab01", "lab02"], tools: ["postgresql"] },
  { id: "c-e3", track: "common", role: "engineer", layer: "L1", title: "Lakehouse 與時間旅行快照", desc: "用 Iceberg 表格式管理版本，能查任一時間點的資料並回滾。", ref: ["ch04", "lab01"], tools: ["iceberg", "duckdb", "lakekeeper"] },
  { id: "c-e4", track: "common", role: "engineer", layer: "L1", title: "資料接入與自動化流程", desc: "用 n8n 串 API、CSV、Webhook，處理重試、去重與錯誤通知。", ref: ["lab02"], tools: ["n8n"] },
  { id: "c-e5", track: "common", role: "engineer", layer: "L2", title: "本體論契約：物件、關聯、動作", desc: "用 JSON Schema 定義物件型別與屬性、關聯基數、動作參數與前置條件。", ref: ["ch03", "lab01"], tools: ["json-schema", "pydantic"] },
  { id: "c-e6", track: "common", role: "engineer", layer: "L2", title: "圖資料庫與 Cypher", desc: "把物件與關聯載入 Neo4j，寫多跳查詢、最短路徑與影響範圍分析。", ref: ["ch03"], tools: ["neo4j", "cytoscape-js"] },
  { id: "c-e7", track: "common", role: "engineer", layer: "L2", title: "事件溯源與受控寫回狀態機", desc: "所有變更都是事件，動作走「提出 → 核准 → 執行 → 稽核」狀態機。", ref: ["ch03", "lab01"], tools: ["temporal", "fastapi"] },
  { id: "c-e8", track: "common", role: "engineer", layer: "L4", title: "雜湊鏈稽核與竄改偵測", desc: "用 SHA-256 串起事件紀錄，任何一筆被改都能被驗出。", ref: ["lab01"] },
  { id: "c-e9", track: "common", role: "engineer", layer: "L4", title: "身分與屬性式授權（ABAC）", desc: "Keycloak 管身分，OPA Rego 判斷「誰、為了什麼目的、能看哪一格資料」。", ref: ["ch05", "lab01"], tools: ["keycloak", "opa", "openfga"] },
  { id: "c-e10", track: "common", role: "engineer", layer: "L3", title: "地端大語言模型推論", desc: "用 Ollama 在本機跑 TAIDE、Llama、Gemma，量測速度與記憶體，知道量化的取捨。", ref: ["ch04", "lab01"], tools: ["ollama", "llama-cpp", "mlx", "taide"] },
  { id: "c-e11", track: "common", role: "engineer", layer: "L3", title: "RAG 與 GraphRAG", desc: "向量檢索加圖譜鄰域，回答時附上可追溯的來源引用。", ref: ["ch08"], tools: ["qdrant", "pgvector", "llamaindex"] },
  { id: "c-e12", track: "common", role: "engineer", layer: "L3", title: "AI 代理與 MCP 工具", desc: "用 LangGraph 寫代理流程，透過 MCP 讓模型查本體論、提出（但不直接執行）動作。", ref: ["ch02"], tools: ["langgraph", "mcp"] },
  { id: "c-e13", track: "common", role: "engineer", layer: "L3", title: "AI 評測（Evals）", desc: "建立黃金測試集，量測正確率、引用率與幻覺率，每次換模型都重跑。", ref: ["lab01"], tools: ["langfuse"] },
  { id: "c-e14", track: "common", role: "engineer", layer: "L4", title: "資料血緣", desc: "記錄每份資料從哪來、經過哪些轉換，出問題時能回溯。", ref: ["ch04"], tools: ["openlineage", "marquez", "openmetadata"] },
  { id: "c-e15", track: "common", role: "engineer", layer: "L5", title: "監控與可觀測性", desc: "Prometheus 收指標、Grafana 畫儀表板，替關鍵流程設告警。", tools: ["prometheus", "grafana"] },
  { id: "c-e16", track: "common", role: "engineer", layer: "L5", title: "多機網路與服務互通", desc: "三台機器間設定固定 IP、防火牆與服務發現，只開必要的連接埠。", tools: ["wireguard"] },

  // ===================== 中小企業篇 =====================
  { id: "s-d1", track: "sme", role: "director", layer: "ORG", title: "找出最值錢的第一個場景", desc: "從急單插單、缺料、效期損耗、老師傅經驗中挑一個五天內能看到成果的場景。", ref: ["ch07", "ch08"] },
  { id: "s-d2", track: "sme", role: "director", layer: "ORG", title: "TCO 與 ROI 試算", desc: "用三種規模級距估成本與回收期，知道財務與技術的擴容斷點。", ref: ["ch07"] },
  { id: "s-d3", track: "sme", role: "director", layer: "L4", title: "中小企業資安底線", desc: "網路分段、最小權限、3-2-1 不可變備份，對接數位部中小企業資安指引。", ref: ["ch07", "lab02"] },
  { id: "s-d4", track: "sme", role: "director", layer: "ORG", title: "五日 Bootcamp 主持", desc: "安排每天的交付物與驗收人，讓現場主管親眼看到自家資料跑出結果。", ref: ["ch08"] },
  { id: "s-d5", track: "sme", role: "director", layer: "ORG", title: "避開導入反模式", desc: "辨識只買看板、資料不清就上 AI、沒有寫回權責等常見失敗。", ref: ["ch08"] },
  { id: "s-e1", track: "sme", role: "engineer", layer: "L1", title: "老 ERP 匯出檔清洗", desc: "處理 Big5／CP950、千分位、全形字與日期格式，寫入 UTF-8 資料表。", ref: ["lab02"], tools: ["duckdb", "postgresql", "n8n"] },
  { id: "s-e2", track: "sme", role: "engineer", layer: "L2", title: "微本體論五大物件", desc: "訂單、BOM、庫存、機台、維修知識五種物件與關聯。", ref: ["lab02"], tools: ["neo4j", "json-schema"] },
  { id: "s-e3", track: "sme", role: "engineer", layer: "L2", title: "多階 BOM 展開與缺料計算", desc: "用遞迴 CTE 或圖查詢展開多階 BOM，算出每個料號的缺口。", ref: ["lab02"], tools: ["postgresql", "neo4j"] },
  { id: "s-e4", track: "sme", role: "engineer", layer: "L2", title: "急單 What-If 與核准寫回", desc: "在沙盒模擬插單影響，生管核准後才寫回 ERP 佇列。", ref: ["lab02"], tools: ["temporal"] },
  { id: "s-e5", track: "sme", role: "engineer", layer: "L3", title: "老師傅知識 GraphRAG", desc: "把維修紀錄整理成知識圖譜，問答必須引用原始紀錄。", ref: ["lab02", "ch08"], tools: ["ollama", "qdrant", "neo4j"] },
  { id: "s-e6", track: "sme", role: "engineer", layer: "L5", title: "3-2-1 不可變備份與復原演練", desc: "物件鎖定備份、離線副本、定期還原測試。", ref: ["lab02"], tools: ["garage", "minio"] },
  { id: "s-e7", track: "sme", role: "engineer", layer: "L5", title: "給現場看的儀表板", desc: "用 Grafana 或 Metabase 做缺料、交期、產能儀表板。", tools: ["grafana", "metabase", "superset"] },

  // ===================== 軍隊指揮決策篇 =====================
  { id: "m-d1", track: "mil", role: "director", layer: "ORG", title: "軟體定義作戰的採購教訓", desc: "從 DCGS-A 訴訟、商業現貨優先條款到 MSS、TITAN，看懂軟體採購怎麼改。", ref: ["ch09"] },
  { id: "m-d2", track: "mil", role: "director", layer: "L5", title: "DDIL 三層邊緣架構規劃", desc: "決定哪些能力放在指揮所、哪些放在前線節點，斷網時各自能做什麼。", ref: ["ch10"] },
  { id: "m-d3", track: "mil", role: "director", layer: "L4", title: "跨密等隔離與資料二極體", desc: "Bell-LaPadula 強制存取控制、單向傳輸與跨域方案的設計原則。", ref: ["ch10"] },
  { id: "m-d4", track: "mil", role: "director", layer: "L4", title: "人類實質控制與 IHL 護欄", desc: "把國際人道法與 DoD 3000.09 精神寫成不可關閉的工程控制。", ref: ["ch11"] },
  { id: "m-d5", track: "mil", role: "director", layer: "ORG", title: "國防創新採購與 TRL 退場門檻", desc: "軟體獨立計價、開放介面、分階段 TRL 驗證與明確的退場條件。", ref: ["ch11"] },
  { id: "m-e1", track: "mil", role: "engineer", layer: "L5", title: "氣隙部署打包", desc: "用 Zarf 把映像檔、模型、設定打成離線套件，在沒有網路的環境安裝。", ref: ["lab03"], tools: ["zarf", "k3s", "rke2"] },
  { id: "m-e2", track: "mil", role: "engineer", layer: "L4", title: "SBOM 與簽章驗證", desc: "產生 SBOM、掃描弱點、簽章並在部署端驗章。", ref: ["lab03"], tools: ["syft", "grype", "cosign", "trivy"] },
  { id: "m-e3", track: "mil", role: "engineer", layer: "L5", title: "CRDT 斷網同步", desc: "用 OR-Set、PN-Counter 等資料型別，讓斷網節點各自寫入，復聯後零衝突合併。", ref: ["ch10", "lab03"], tools: ["automerge", "yjs", "nats"] },
  { id: "m-e4", track: "mil", role: "engineer", layer: "L3", title: "多源情資融合", desc: "JDL Level 0–4 分層，卡爾曼濾波追蹤＋Dempster-Shafer 證據融合偵測欺騙。", ref: ["ch10", "lab03"] },
  { id: "m-e5", track: "mil", role: "engineer", layer: "L5", title: "地理空間戰情圖", desc: "用 PostGIS 存空間資料，MapLibre 或 CesiumJS 畫態勢圖。", tools: ["postgis", "maplibre", "cesium", "qgis"] },
  { id: "m-e6", track: "mil", role: "engineer", layer: "L4", title: "雙人簽核與黑盒子紀錄", desc: "高風險行動要兩人電子簽核，所有判斷過程寫入不可竄改的紀錄。", ref: ["lab03"], tools: ["opa"] },
  { id: "m-e7", track: "mil", role: "engineer", layer: "L3", title: "兵推與後勤模擬", desc: "把 COA 方案轉成可計算模型，比較補給與時程。", ref: ["ch11"] },

  // ===================== 臺灣政府篇 =====================
  { id: "g-d1", track: "gov", role: "director", layer: "L4", title: "憲政紅線與資料治理", desc: "從 111 年憲判字第 13 號與 PDPC 出發，劃出不能做的事。", ref: ["ch12"] },
  { id: "g-d2", track: "gov", role: "director", layer: "L2", title: "資料不動的聯邦架構", desc: "T-Road、MyData 與聯邦本體論：語意互通、權限聯邦，絕不建單一超級資料庫。", ref: ["ch12"] },
  { id: "g-d3", track: "gov", role: "director", layer: "ORG", title: "政府採購改革與 TW-FedStart", desc: "沙盒驗證先導、核心開源標準、價值里程碑付款與雲端合規加速器。", ref: ["ch14"] },
  { id: "g-d4", track: "gov", role: "director", layer: "ORG", title: "演算法影響評估與公民監督", desc: "高風險 AI 公開登記、實質人工覆核與獨立外部稽核。", ref: ["ch14"] },
  { id: "g-d5", track: "gov", role: "director", layer: "ORG", title: "四大公共決策場景排序", desc: "防衛韌性、複合天災、智慧公衛、金融反詐，依效益與風險決定先後。", ref: ["ch13"] },
  { id: "g-e1", track: "gov", role: "engineer", layer: "L2", title: "跨機關聯邦查詢", desc: "三個機關各自保有資料，查詢經授權閘道、只回傳最小必要結果。", ref: ["lab04"], tools: ["fastapi", "opa", "keycloak"] },
  { id: "g-e2", track: "gov", role: "engineer", layer: "L2", title: "關鍵基礎設施連鎖失效推演", desc: "以圖模型推演電力、通訊、供水的相依失效，排發電車優先順序。", ref: ["ch13", "lab04"], tools: ["neo4j"] },
  { id: "g-e3", track: "gov", role: "engineer", layer: "L4", title: "差分隱私統計", desc: "依隱私預算 ε 加雜訊發布統計，知道預算怎麼分配。", ref: ["ch13", "lab04"] },
  { id: "g-e4", track: "gov", role: "engineer", layer: "L4", title: "隱私集合交集（PSI）反詐", desc: "跨機構比對可疑帳戶而不交出名單，結果只供人工調查、嚴禁自動凍帳。", ref: ["lab04"] },
  { id: "g-e5", track: "gov", role: "engineer", layer: "L4", title: "公民退出權與目的限制", desc: "把退出與目的限制寫成策略，查詢時自動排除。", ref: ["lab04"], tools: ["opa"] },
  { id: "g-e6", track: "gov", role: "engineer", layer: "L5", title: "災害調度地圖", desc: "用 PostGIS 與 MapLibre 整合避難所、道路、物資。", ref: ["ch13"], tools: ["postgis", "maplibre"] },
  { id: "g-e7", track: "gov", role: "engineer", layer: "L4", title: "AIA 自動化檢核", desc: "從系統設定與日誌自動產出演算法影響評估報告。", ref: ["lab04"] }
];
