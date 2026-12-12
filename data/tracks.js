// 四大篇：共同篇是前置，完成門檻後解鎖其他三篇（只是建議順序，仍可直接點開）
window.TRACKS = [
  {
    id: "common", name: "共同篇", short: "共同",
    goal: "看懂 Palantir 五大平台怎麼咬合，親手做出本體論核心引擎",
    who: "架構師、資料與 AI 工程師、轉型主管",
    docs: ["pre", "ch01", "ch02", "ch03", "ch04", "ch05", "ch06", "ch15", "appA", "appB", "lab01"],
    kit: "common_core",
    unlock: null,
    deliver: [
      "說得出 Gotham、Foundry、Apollo、AIP、OSDK 各自解決什麼問題",
      "用 JSON Schema 定義物件、關聯、動作，跑通事件溯源與雜湊鏈稽核",
      "畫出五層開源堆疊，替每一層挑出主選與備選工具",
      "把隱私與法遵規則寫成 OPA 策略，而不是寫在簡報上"
    ],
    badges: [
      { id: "b-c1", name: "本體論入門", need: { docs: ["ch03"], skills: 3 } },
      { id: "b-c2", name: "五層堆疊繪圖師", need: { docs: ["ch02", "ch04"], skills: 8 } },
      { id: "b-c3", name: "核心引擎建造者", need: { labSteps: ["lab01", 7] } }
    ]
  },
  {
    id: "sme", name: "打造中小企業篇", short: "中小企業",
    goal: "用百萬元以內的單機或微叢集，五天做出缺料預警與急單模擬",
    who: "製造、供應鏈、零售企業主與 1–3 人 IT 團隊",
    docs: ["ch07", "ch08", "lab02"],
    kit: "sme_micro_ontology",
    unlock: { track: "common", pct: 40 },
    deliver: [
      "把 Big5 老 ERP 匯出檔清洗成可查詢的訂單、BOM、庫存物件",
      "用遞迴查詢展開多階 BOM，算出急單會缺哪些料",
      "做出 What-If 模擬，由生管人工核准後才寫回 ERP",
      "建立 3-2-1 不可變備份，演練勒索病毒復原"
    ],
    badges: [
      { id: "b-s1", name: "ERP 馴獸師", need: { labSteps: ["lab02", 2] } },
      { id: "b-s2", name: "急單指揮官", need: { labSteps: ["lab02", 5] } }
    ]
  },
  {
    id: "mil", name: "打造軍隊指揮決策篇", short: "軍隊指揮",
    goal: "在斷網、降頻的戰場環境下維持指管，並把人類實質控制寫進程式",
    who: "國防指管架構師、軍方研發單位、國防新創",
    docs: ["ch09", "ch10", "ch11", "lab03"],
    kit: "military_ddil_fusion",
    unlock: { track: "common", pct: 60 },
    deliver: [
      "說明 DDIL 三層邊緣自治，用 CRDT 讓斷網節點復聯後零衝突合併",
      "以卡爾曼濾波＋Dempster-Shafer 融合多源情資並偵測欺騙訊號",
      "用 Zarf 打包氣隙部署套件並附 SBOM 與簽章",
      "實作 IHL 地理圍欄與雙人電子簽核，任何行動都要人類核准"
    ],
    badges: [
      { id: "b-m1", name: "斷網不斷線", need: { labSteps: ["lab03", 2] } },
      { id: "b-m2", name: "人在迴路守門人", need: { labSteps: ["lab03", 4] } }
    ]
  },
  {
    id: "gov", name: "打造臺灣政府篇", short: "臺灣政府",
    goal: "資料不動、語意互通、權限聯邦：跨部會協作又守住憲法紅線",
    who: "中央與地方資訊官、政策制定者、GovTech 團隊",
    docs: ["ch12", "ch13", "ch14", "lab04"],
    kit: "gov_federated_demo",
    unlock: { track: "common", pct: 60 },
    deliver: [
      "設計三機關聯邦本體論，查詢走授權閘道而不是把資料集中",
      "推演關鍵基礎設施連鎖失效，排出發電車優先順序",
      "以差分隱私與 PSI 做跨機構反詐，且嚴禁自動凍帳",
      "產出演算法影響評估（AIA）與公民覆核紀錄"
    ],
    badges: [
      { id: "b-g1", name: "聯邦本體論設計師", need: { labSteps: ["lab04", 2] } },
      { id: "b-g2", name: "公民信任守護者", need: { labSteps: ["lab04", 5] } }
    ]
  }
];

window.LAYERS = [
  { id: "L1", name: "資料接入與 Lakehouse", palantir: "Foundry 資料整合、Pipeline Builder" },
  { id: "L2", name: "本體論與行動引擎", palantir: "Ontology、Actions、Functions、OSDK" },
  { id: "L3", name: "主權 AI 與代理", palantir: "AIP Logic、AIP Agent Studio、Evals" },
  { id: "L4", name: "零信任治理與血緣", palantir: "Markings、Purpose-based access、Lineage" },
  { id: "L5", name: "部署、邊緣與呈現", palantir: "Apollo、Rubix、Gotham 地圖與工作臺" },
  { id: "ORG", name: "組織、法制與交付", palantir: "FDE、Bootcamp、FedStart" }
];

window.LEVELS = [
  { xp: 0, name: "資料學徒" },
  { xp: 300, name: "本體論工匠" },
  { xp: 900, name: "前線部署工程師" },
  { xp: 1800, name: "平台架構師" },
  { xp: 3000, name: "技術總監" }
];

// 三機實作平台：每台機器的角色與服務（對應入門課 EP01–EP08）
window.MACHINES = [
  { id: "m6", name: "M6 主控", spec: "Mac mini M6 · 32 GB", role: "核心資料、本體論、治理",
    services: ["postgresql", "postgis", "neo4j", "iceberg", "duckdb", "keycloak", "opa", "temporal", "fastapi", "qdrant", "grafana"] },
  { id: "m5", name: "M5 主權 AI", spec: "MacBook Pro M5 Max · 36 GB", role: "地端大語言模型與代理",
    services: ["ollama", "langgraph", "mcp", "langfuse"] },
  { id: "m4", name: "M4 邊緣", spec: "Mac mini M4 · 16 GB", role: "前線收料、斷網自治",
    services: ["n8n", "nats", "automerge"] }
];

window.FLOW = [
  { id: "f1", name: "資料接入", host: "m4", ep: 2, layer: "L1", text: "n8n 從 ERP、感測器、公開資料收料" },
  { id: "f2", name: "Lakehouse", host: "m6", ep: 2, layer: "L1", text: "原始資料落地成有版本的資料表" },
  { id: "f3", name: "本體論", host: "m6", ep: 3, layer: "L2", text: "把資料表映射成物件、關聯與動作" },
  { id: "f4", name: "權限與稽核", host: "m6", ep: 4, layer: "L4", text: "身分、屬性式授權、雜湊鏈稽核" },
  { id: "f5", name: "AI 代理", host: "m5", ep: 5, layer: "L3", text: "地端模型透過 MCP 查本體論、提出建議" },
  { id: "f6", name: "人工核准寫回", host: "m6", ep: 6, layer: "L2", text: "工作流把核准過的行動寫回來源系統" },
  { id: "f7", name: "邊緣同步", host: "m4", ep: 7, layer: "L5", text: "斷網照常運作，復聯後自動合併" },
  { id: "f8", name: "戰情儀表板", host: "m6", ep: 8, layer: "L5", text: "決策者看到同一份即時圖像" }
];
