// ============================================================
//  課程內容：《台灣版 Palantir 入門實作課》EP1–EP8
//  欄位說明見 learning-series-pipeline references/site_build.md
//  指令與數字全部取自 platform/transcripts/epXX/ 的實際執行紀錄（2026-12-12，M4＋M5＋M6）。
//  由 course/intro/_site_parts/ 組裝產生：改內容請改分檔後重跑 assemble.py。
// ============================================================
const R = String.raw;

window.SERIES = {
  title: "台灣版 Palantir 入門實作課",
  short: "TW-Palantir 入門",
  brand: "TW-Palantir<span class=\"long\"> 入門實作課</span>",
  storeKey: "twpl-intro",
  heroTitle: "用三台 Mac，親手搭出一套<span class=\"hl\">看得懂、管得住、斷網也能用</span>的決策平台",
  lead: "八集帶你從一張急單出發，把資料、本體論、權限、地端 AI 與人工核准串成一條會動的流程。",
  heroLabel: "本體論影響範圍動畫：供應商出問題時，影響沿著關聯一路傳到訂單與客戶",
  description: "《台灣版 Palantir 入門實作課》學習網頁：八集實作，用 M4＋M5＋M6 三台 Mac 與開源工具搭出本體論、零信任權限、地端 AI、人工核准寫回與斷網同步。",
  footer: "台灣版 Palantir 入門實作課｜示範資料全為模擬資料，工具一律不用中國產製",
  symLabel: "指令／程式",
  phases: [
    { id: 1, name: "第一階段｜看懂藍圖、接進資料", range: "EP1–EP2", desc: "先知道要蓋什麼，再把散在 ERP 匯出檔裡的資料乾淨地接進湖倉。" },
    { id: 2, name: "第二階段｜本體論、權限、地端 AI", range: "EP3–EP5", desc: "把資料變成「物件＋關聯＋動作」，加上誰能看什麼的規則，再讓地端 AI 透過工具查它。" },
    { id: 3, name: "第三階段｜決策寫回、斷網、端到端", range: "EP6–EP8", desc: "AI 只能提案、人來核准；前線斷網照常記錄、復聯自動合併；最後把整條急單流程跑完一次。" }
  ],
  routeIntro: "每集先答三題、看影片，再照「筆記」裡的指令在自己的機器上跑一次，最後做練習與測驗。指令輸出和影片畫面都來自同一套平台的實際執行紀錄，跑出來的數字應該和影片一致。",
  sourceLinks: [
    { label: "入口網站：能力清單與工具包", url: "https://rangching.github.io/tw-palantir-lab/" }
  ],
  beforeTitle: "開始之前",
  before: [
    { h: "三台機器各做什麼", b: "<p><b>M6</b>（指揮所）：PostgreSQL、Neo4j、Garage、Keycloak、OPA、Qdrant、Grafana 七個容器，加上 Temporal、NATS、本體論 API。<br><b>M5</b>（主權 AI）：Ollama 跑 llama3.1:8b、gemma3:12b 與 nomic-embed-text。<br><b>M4</b>（前線）：n8n 收料、NATS leaf 邊緣節點。</p>" },
    { h: "只有一台 Mac 也能學", b: "<p>先用入口網站的 <code>kit/</code>（Python 標準函式庫、零相依）跑本體論、策略與斷網合併的縮小版；三台機器的部分看影片理解架構，之後再擴充。</p>" },
    { h: "三個指令走遍全課", b: "<p><code>make up</code> 叫起三台機器的服務，<code>make status</code> 看誰在跑，<code>make test</code> 跑 8 項跨機驗收。全部示範資料都是模擬的中小企業資料。</p>" }
  ]
};

window.UNITS = [
  // ---------------------------------------------------------- EP1
  {
    no: 1, id: "u01", phase: 1, tier: "定位｜先看懂要蓋什麼",
    title: "台灣版 Palantir 是什麼：一張急單與三機藍圖",
    hook: "德商客戶要你 4 天內多交 500 個氣動閥，你的系統能在 10 分鐘內回答「能不能接」嗎？",
    tags: "本體論、五層主權堆疊、三機架構、make up、make test",
    status: "planned", estDur: "約 15 分", segWord: "小節",
    sections: [
      { t: 0, title: "一張急單把工廠逼到牆角" },
      { t: 95, title: "Palantir 真正賣的是什麼" },
      { t: 210, title: "為什麼要台灣版：主權、斷網、法遵" },
      { t: 330, title: "五層主權開源堆疊" },
      { t: 450, title: "三機藍圖：指揮所、主權 AI、前線" },
      { t: 575, title: "一個指令叫起整個平台" },
      { t: 690, title: "make test：8 道跨機關卡" },
      { t: 815, title: "八集路線與下一步" }
    ],
    formula: "",
    code: `make up       # M6 核心 → M5 主權 AI → M4 前線邊緣
make status   # 5 個原生服務 + 7 個容器
make test     # 8 passed：跨三機端到端驗收`,
    pre: [
      { q: "Palantir 這類平台和一般 BI 報表最大的差別是什麼？", a: "報表只回答「發生了什麼」；Palantir 把資料建成物件與關聯（本體論），再接上「動作」，讓人能在同一個畫面上模擬、決定並把決定寫回 ERP，而且每一步都有權限與稽核。" },
      { q: "為什麼台灣的工廠、軍隊、政府需要「自己的版本」，不能直接買國外 SaaS？", a: "資料主權與法遵（個資法、資安法、機敏資料不能出境）、戰時或災時可能斷網、供應鏈信任（排除中國產製元件），以及預算：中小企業買不起授權，需要開源堆疊。" },
      { q: "如果只能用三台 Mac，你會怎麼分配工作？", a: "一台當指揮所放核心資料、本體論與治理（M6）；一台記憶體大的跑地端 AI 模型（M5）；一台模擬前線節點負責收料與斷網（M4）。本課就是這樣分。" }
    ],
    terms: [
      { zh: "本體論", en: "Ontology", c: "Supplier → Item → Order", d: "把資料表變成業務世界的物件、關聯與可執行的動作，讓人和 AI 用同一套語言看事情。" },
      { zh: "動作契約", en: "Action Type", c: "approve_rush_order", d: "規定一個決策可以由誰提出、誰核准、帶哪些參數、寫回哪裡的正式定義。" },
      { zh: "主權開源堆疊", en: "Sovereign Open-Source Stack", c: "", d: "資料接入、本體論、AI、治理、部署五層全部用可自架、非中國產製的開源工具組成。" },
      { zh: "人在迴路", en: "Human-in-the-Loop (HITL)", c: "", d: "AI 可以查資料、做模擬、提出建議，但會改動真實世界的動作一定要由有權限的人核准。" },
      { zh: "指揮所", en: "Command Post (M6)", c: "make up-m6", d: "放核心資料、本體論 API、權限與稽核的主機；本課是 Mac mini M6。" },
      { zh: "前線節點", en: "Edge Node (M4)", c: "make up-m4", d: "靠近現場的小機器，負責收料，斷網時照常記錄，復聯後自動合併。" },
      { zh: "端到端測試", en: "End-to-End Test", c: "make test", d: "從收料到寫回、稽核、斷網合併一路走完的自動驗收，本課共 8 項。" }
    ],
    practice: {
      intro: "以下數字都來自本集實際執行的指令輸出（make status、Ollama 模型清單、make test）。",
      items: [
        { q: "M5 上的三個模型 gemma3:12b（8.2 GB）、llama3.1:8b（4.9 GB）、nomic-embed-text（0.3 GB）合計占多少 GB？", a: 13.4, tol: 0.05, hint: "直接相加：8.2＋4.9＋0.3。" },
        { q: "make status 列出 5 個原生服務與 7 個容器，指揮所 M6 上一共有幾個服務在跑？", a: 12, tol: 0, hint: "原生服務（api、edge-hub、nats-hub、temporal、worker）加上容器（garage、grafana、keycloak、neo4j、opa、postgres、qdrant）。" },
        { q: "make test 共 8 項。第一次錄製時只有「斷網合併」那一項沒過，通過率是幾 %？", a: 87.5, tol: 0.05, hint: "7 ÷ 8 × 100。修好上行閘道設定後就回到 8 passed。" }
      ]
    },
    notes: [
      { h: "一句話記住", b: "台灣版 Palantir＝把資料建成<b>物件與關聯</b>，再接上<b>有權限、有稽核、要人核准</b>的動作，全部跑在自己的機器上。" },
      { h: "這門課要解的那張急單", b: "<p>德商自動化 Tier1 下了 <code>ORD-2612-002</code>：500 個 500 型氣動閥，第 4 天要交。生管想排到 <code>CNC-02</code> 並加班 2 天。後面每一集都在回答同一個問題：<b>能不能接？如果接，要先處理什麼？誰來拍板？</b></p>" },
      { h: "五層主權堆疊對到本課工具", b: "<ul><li><b>L1 資料接入與湖倉</b>：n8n、PostgreSQL、Apache Iceberg（PyIceberg）、Garage 物件儲存（EP02）</li><li><b>L2 本體論與動作</b>：JSON Schema 定義、Neo4j 圖譜、Temporal 工作流（EP03、EP06）</li><li><b>L3 主權 AI</b>：Ollama、Qdrant、LangGraph、MCP（EP05）</li><li><b>L4 零信任治理</b>：Keycloak、OPA、雜湊鏈稽核（EP04）</li><li><b>L5 部署與邊緣</b>：Colima、NATS leaf、CRDT、Grafana（EP07、EP08）</li></ul>" },
      { h: "三機分工一覽", b: "<pre class=\"cy plain\" data-raw>M6 指揮所  PostgreSQL:25432  Neo4j:27474  Garage:23900  Keycloak:28080\n           OPA:28181  Qdrant:26333  Grafana:23000  Temporal:7233  NATS:4222\n           本體論 API :8000（只綁 127.0.0.1、10.0.4.1、10.0.5.1）\nM5 主權 AI  Ollama 10.0.5.2:11434（llama3.1:8b、gemma3:12b、nomic-embed-text）\nM4 前線    n8n 127.0.0.1:5678、NATS leaf 127.0.0.1:4222 → 上行閘道 → M6:7422</pre><p>三台只在 Thunderbolt 區網互連，對外不開埠；密碼都在 <code>platform/.env</code>（權限 600，不進 git），M5、M4 只拿到自己需要的那幾把。</p>" },
      { h: "實際輸出：make status", b: "<pre class=\"cy plain\" data-raw>$ make -s status\n● api 執行中\n● edge-hub 執行中\n● nats-hub 執行中\n● temporal 執行中\n● worker 執行中\ngarage    Up 17 minutes\ngrafana   Up 17 minutes\nkeycloak  Up 17 minutes\nneo4j     Up 17 minutes\nopa       Up 12 minutes\npostgres  Up 17 minutes (healthy)\nqdrant    Up 17 minutes</pre>" },
      { h: "make test 的 8 道關卡", b: "<ol><li>收料後重建本體論：19 個物件、0 個錯誤（EP02、EP03）</li><li>湖倉時光回溯：每次寫入都留快照（EP02）</li><li>影響範圍與物件層遮蔽：技術員看不到客戶（EP03、EP04）</li><li>目的限制：業務用「行銷」目的讀客戶 → 403（EP04）</li><li>急單模擬數字：油封缺 820、不準時（EP03）</li><li>AI 不能核准、採購不能核准、生管核准後寫回 ERP 佇列（EP06）</li><li>稽核雜湊鏈：改一個字就抓得到（EP04）</li><li>M4 斷網照常記錄、復聯後兩邊合併一致（EP07）</li></ol><pre class=\"cy plain\" data-raw>$ .venv/bin/python -m pytest -q tests\n........                                                     [100%]\n8 passed in 5.73s</pre>" },
      { h: "踩過的坑：斷網示範為什麼一度「斷不掉」", b: "<p>第一次錄 <code>make test</code> 時第 8 項失敗：停掉 M4 的上行閘道後，邊緣節點仍回報 <code>online: true</code>。原因是 NATS 指揮所會把自己的直連位址「廣播」給 leaf，閘道一斷 leaf 就自動改走直連。解法是在指揮所的 leafnodes 設定加上 <code>no_advertise: true</code>。<b>做斷網演練時，要確認流量真的只有你以為的那一條路。</b></p>" }
    ],
    quiz: [
      { q: "本課的「本體論」最接近下列哪一個？", o: ["一張彙整所有欄位的大寬表", "物件、關聯與可執行動作的定義", "一套 BI 儀表板", "資料庫的備份機制"], a: 1, w: "本體論把資料變成業務物件（供應商、料號、訂單…）、它們之間的關聯，以及可以對它們做的動作。" },
      { q: "三台 Mac 中，哪一台負責跑地端大型語言模型？", o: ["M4", "M5", "M6", "三台平均分擔"], a: 1, w: "M5（MacBook Pro M5 Max）記憶體最大，跑 Ollama；M6 是指揮所，M4 是前線節點。" },
      { q: "AI 代理在本平台上可以做哪件事？", o: ["核准急單插單", "讀取客戶個資", "提出動作申請並附模擬結果", "修改稽核紀錄"], a: 2, w: "AI 只能查詢與「提出」，核准必須是有權限的人；客戶資料對 AI 一律封鎖；稽核紀錄任何人改了都會被雜湊鏈抓到。" },
      { q: "為什麼 Apache ECharts、Milvus、Qwen 不在本課工具包裡？", o: ["授權不是開源", "效能不夠", "發起組織在中國，依收錄規則排除", "不支援 macOS"], a: 2, w: "本課以發起組織／公司總部認定原產地，中國產製一律排除，改用 Grafana、Qdrant、Llama／Gemma 等替代品。" },
      { q: "make test 失敗時，第一件該做的事是？", o: ["重灌三台機器", "看是哪一項失敗，對照它屬於哪一集的元件", "直接跳過那一項", "把測試改成永遠通過"], a: 1, w: "8 項測試各對應一集的元件，先定位到元件再查設定，例如第 8 項就去看 M4 的 NATS 與上行閘道。" }
    ],
    next: "EP02：把 ERP 吐出來的 CP950 編碼 CSV，經 M4 的 n8n 收進來、清乾淨，落地成可以時光回溯的 Iceberg 湖倉表。"
  },
  // ---------------------------------------------------------- EP2
  {
    no: 2, id: "u02", phase: 1, tier: "接入｜把亂資料變成可回溯的湖倉表",
    title: "ERP 匯出檔怎麼乾淨地進湖倉，還能回到任何一次寫入",
    hook: "ERP 匯出的 CSV 是 CP950 編碼、數字帶千分位還有全形字，你要怎麼收進來，而且事後查得到「當時資料長怎樣」？",
    tags: "n8n、CP950、清洗、PostgreSQL raw、Iceberg、時光回溯",
    status: "planned", estDur: "約 15 分", segWord: "小節",
    sections: [
      { t: 0, title: "老 ERP 吐出來的檔案長怎樣" },
      { t: 95, title: "make seed：把匯出檔放進 M4 收件匣" },
      { t: 210, title: "n8n 三個節點：看到新檔、讀檔、送出" },
      { t: 330, title: "為什麼要多一道邊緣閘道 relay" },
      { t: 450, title: "清洗：編碼、千分位、全形數字" },
      { t: 575, title: "寫進 PostgreSQL raw 表" },
      { t: 690, title: "PyIceberg：每次寫入一個快照" },
      { t: 815, title: "時光回溯與下一步" }
    ],
    formula: "",
    code: `make seed                  # 產生 8 個 CP950 CSV，複製到 M4 收件匣
# n8n：收件匣有新檔 → 讀取 CSV → POST M6 /ingest/<表名>
lakehouse.snapshot("items")    # raw.items → Iceberg lake.items 新快照
lakehouse.time_travel("items") # 列出每個快照的時間與列數`,
    pre: [
      { q: "ERP 匯出的 CSV 為什麼常常直接用 UTF-8 開會變亂碼？", a: "老 ERP 多半輸出 Big5／CP950 編碼，用 UTF-8 解讀就會亂碼；程式要先嘗試 UTF-8，失敗再改用 CP950 解碼。" },
      { q: "資料已經進了資料庫，為什麼還要再寫一份 Iceberg 表？", a: "資料庫的 upsert 會蓋掉舊值；Iceberg 每次寫入都留一個快照，能回到過去任何一次寫入的內容，用來追查「當時的庫存是多少」。" },
      { q: "n8n 放在前線的 M4，資料卻要送到指揮所 M6，中間可能出什麼事？", a: "網路可能斷、指揮所可能忙。所以送出的節點要設重試，斷網時先留在收件匣、復聯後再補送。" }
    ],
    terms: [
      { zh: "CP950", en: "Code Page 950", c: "data.decode(\"cp950\")", d: "繁體中文 Windows 與老 ERP 常用的 Big5 擴充編碼；用 UTF-8 讀會亂碼。" },
      { zh: "資料清洗", en: "Data Cleaning", c: "unicodedata.normalize(\"NFKC\", v)", d: "把全形數字轉半形、去掉千分位逗號與前後空白，再依欄位型別轉成整數或小數。" },
      { zh: "收件匣流程", en: "Inbox Workflow (n8n)", c: "localFileTrigger → readWriteFile → httpRequest", d: "n8n 監看資料夾，有新檔就讀進來、帶著 token 用 HTTP 送給 M6 的 /ingest。" },
      { zh: "邊緣閘道", en: "Edge Relay", c: "python -m twpl.relay", d: "M4 本機的小型轉送程式，把 127.0.0.1:18000 轉到指揮所 API；容器只要連本機，不必直接連區網。" },
      { zh: "原始表", en: "Raw Table", c: "raw.items、raw.orders", d: "PostgreSQL 的 raw schema，放清洗後、尚未建模的資料；有主鍵的表做 upsert。" },
      { zh: "資料湖倉", en: "Lakehouse (Iceberg)", c: "lake.items", d: "用開放表格式把資料存成檔案放在物件儲存上，同時提供資料表的交易與快照。" },
      { zh: "快照", en: "Snapshot", c: "t.history()", d: "Iceberg 每次寫入產生的一個版本記錄，可以指定快照編號回頭讀當時的資料。" },
      { zh: "時光回溯", en: "Time Travel", c: "t.scan(snapshot_id=…)", d: "指定某個快照讀取，得到當時的資料列，不必另外備份。" }
    ],
    practice: {
      intro: "以下數字來自 seed.json 與本集 make seed、lakehouse 的實際輸出。",
      items: [
        { q: "make seed 產生 8 個 CSV。seed.json 的列數是：suppliers 3、supplies 3、customers 3、items 5、bom 4、machines 2、orders 3、maintenance 3。8 張表一共有幾列資料？", a: 26, tol: 0, hint: "全部相加：3＋3＋3＋5＋4＋2＋3＋3。" },
        { q: "items 表 5 個料號的庫存分別是 40、120、620、4000、1200。清洗掉千分位之後，庫存合計是多少？", a: 5980, tol: 0, hint: "「4,000」去掉逗號就是 4000，五個數字相加。" },
        { q: "lake.items 目前有 17 個快照。第一次建表 append 產生 1 個快照，之後每次 overwrite 都產生 2 個（先清成 0 列、再寫入 5 列）。一共 overwrite 過幾次？", a: 8, tol: 0, hint: "(17－1) ÷ 2。對照輸出：倒數第二個快照 rows 是 0，最後一個是 5。" }
      ]
    },
    notes: [
      { h: "一句話記住", b: "進湖倉的順序是<b>收檔 → 清洗 → raw 表 → Iceberg 快照</b>，前兩步在邊緣、後兩步在指揮所，每一步都留得下紀錄。" },
      { h: "M4 到 M6 的資料路徑", b: "<ul><li>M4：n8n 容器監看 <code>hosts/m4/inbox</code>，有新檔就讀進來。</li><li>n8n 把檔案 POST 到 <code>host.docker.internal:18000/ingest/&lt;表名&gt;</code>，帶 <code>X-Ingest-Token</code>。</li><li>M4 原生執行的 relay 把 18000 轉到 M6 的 <code>10.0.4.1:8000</code>。</li><li>M6 的 API 清洗後寫入 PostgreSQL <code>raw.&lt;表名&gt;</code>，並在 <code>raw.ingest_log</code> 記一筆。</li></ul>" },
      { h: "清洗規則（ingest.py）", b: "<pre class=\"cy plain\" data-raw># 先試 UTF-8，不行就當 CP950\ntry:    text = data.decode(\"utf-8-sig\")\nexcept UnicodeDecodeError:\n        text = data.decode(\"cp950\")\n\n# 全形轉半形、去千分位，再依型別轉換\nv = unicodedata.normalize(\"NFKC\", v).strip()\nv = v.replace(\",\", \"\")   # \"4,000\" → 4000</pre>" },
      { h: "實際輸出：make seed", b: "<pre class=\"cy plain\" data-raw>$ make -s seed && ls ~/twpl-data/erp_export\nbom.csv\ncustomers.csv\nitems.csv\nmachines.csv\nmaintenance.csv\norders.csv\nsuppliers.csv\nsupplies.csv</pre><p>8 個檔案，檔名就是 raw 表名，所以 n8n 只要把檔名去掉 <code>.csv</code> 接在 <code>/ingest/</code> 後面。</p>" },
      { h: "實際輸出：Iceberg 快照", b: "<pre class=\"cy plain\" data-raw>{\"table\": \"lake.items\", \"rows\": 5, \"snapshots\": 17,\n \"current\": 5643288504002369965}\n# time_travel 最後三筆\n2283684335157064916  rows 5\n2429936451033153077  rows 0   ← overwrite 先清空\n5643288504002369965  rows 5   ← 再寫入，成為目前快照</pre>" },
      { h: "Iceberg 的目錄與存檔放哪", b: "<p>表格式用 PyIceberg 的 <code>SqlCatalog</code>：<b>目錄（哪張表指向哪個快照）存在 PostgreSQL</b>，<b>資料檔存在 Garage 的 S3 相容桶</b>（<code>s3://…/warehouse</code>）。兩邊都是自架，不碰雲端服務。</p>" },
      { h: "踩過的坑：CP950、全形數字與 Docker 網路", b: "<ul><li><b>編碼</b>：模擬匯出檔刻意用 <code>encode(\"cp950\")</code> 寫出，並加上千分位與全形數字，不能直接用 UTF-8 讀。</li><li><b>網路</b>：M4 上的 Docker 容器沒有區域網路權限，只連得到本機，所以 n8n 不直連 M6，而是經 M4 原生執行的 relay（<code>twpl.relay</code>）轉送。</li><li><b>斷網</b>：relay 連不上 M6 時，n8n 的 HTTP 節點設了重試（最多 5 次、間隔 3 秒）。</li></ul>" }
    ],
    quiz: [
      { q: "讀 ERP 匯出的 CSV 出現亂碼，最可能的原因是？", o: ["檔案太大", "檔案是 CP950 編碼卻用 UTF-8 解讀", "網路太慢", "資料庫壞了"], a: 1, w: "老 ERP 常用 Big5／CP950，程式要先試 UTF-8，失敗再用 cp950 解碼。" },
      { q: "n8n 為什麼不直接連 M6，而要經過 M4 本機的 relay？", o: ["relay 比較快", "M4 的 Docker 容器沒有區域網路權限，只連得到本機", "M6 不接受 HTTP", "為了加密"], a: 1, w: "容器只連得到本機，所以讓原生執行的 relay 代為轉送到 M6 的 API。" },
      { q: "Iceberg 表的「目錄」和「資料檔」分別存在哪裡？", o: ["都在 Neo4j", "目錄在 PostgreSQL，資料檔在 Garage 的 S3 桶", "都在 n8n", "目錄在 Garage，資料檔在 Qdrant"], a: 1, w: "SqlCatalog 用 PostgreSQL 記錄表與快照，資料檔寫進 Garage。" },
      { q: "對 lake.items 做 overwrite，在快照清單裡會看到什麼？", o: ["只多一個快照", "先多一個 0 列快照，再多一個含新資料的快照", "舊快照被刪掉", "沒有任何變化"], a: 1, w: "輸出裡倒數第二個快照 rows 是 0、最後一個是 5，舊快照仍可回溯。" },
      { q: "時光回溯最適合用來回答哪種問題？", o: ["現在庫存多少", "上週某次匯入後的庫存是多少", "誰有權限看客戶", "AI 用哪個模型"], a: 1, w: "快照保存每次寫入的內容，可以指定快照編號讀回當時的資料。" }
    ],
    next: "EP03：把這些乾淨的資料建成本體論：6 種物件、6 種關聯、2 種動作，再在圖譜上查「供應商出事，影響到誰」。"
  },
  // ---------------------------------------------------------- EP3
  {
    no: 3, id: "u03", phase: 2, tier: "建模｜把資料變成物件、關聯與動作",
    title: "供應商出事時，影響會傳到哪些訂單：本體論與急單 What-If",
    hook: "日商油封供應商 SUP-JP-03 出狀況，你能用一句查詢說出會牽連哪些料號、訂單和客戶，再算出急單接不接得下來嗎？",
    tags: "本體論、JSON Schema、Neo4j、IMPACTS、多階 BOM、What-If",
    status: "planned", estDur: "約 15 分", segWord: "小節",
    sections: [
      { t: 0, title: "資料表不會告訴你誰被牽連" },
      { t: 95, title: "6 種物件、6 種關聯、2 種動作" },
      { t: 210, title: "JSON Schema：一份定義管三件事" },
      { t: 330, title: "重建：19 個物件、Neo4j 圖譜" },
      { t: 450, title: "IMPACTS 邊與供應商影響範圍" },
      { t: 575, title: "多階 BOM 展開成毛需求" },
      { t: 690, title: "急單 What-If：排 CNC-02 加班 2 天" },
      { t: 815, title: "讀懂模擬結果與下一步" }
    ],
    formula: "",
    code: `POST /ontology/rebuild      # 19 個物件、Neo4j 圖譜、errors 為空
GET  /impact/Supplier:SUP-JP-03   # 沿 IMPACTS 邊往下游走
POST /simulate/rush  {"order_id":"ORD-2612-002",
     "machine_id":"CNC-02","overtime_days":2}  # 沙盒，不寫入資料`,
    pre: [
      { q: "供應商 A 的油封晚到，用資料表要怎麼找出受影響的客戶？", a: "要先查供應關係表找料號、再查 BOM 找上層產品、再查訂單、再查客戶，等於手動串四五次 JOIN；本體論把這些關聯存成圖，一句查詢就能沿著走。" },
      { q: "「多階 BOM」是什麼意思？為什麼不能只看第一層？", a: "產品由半成品組成，半成品又由原料組成。500 個閥要的油封在第一層，螺絲與鋁棒卻在第二層；只看第一層會漏掉缺料。" },
      { q: "急單試算為什麼要在「沙盒」裡做、不能直接改排程？", a: "試算只是回答「能不能接」，真正排進去要經人核准；沙盒不寫入任何資料，才能放心反覆試不同加班天數。" }
    ],
    terms: [
      { zh: "物件類型", en: "Object Type", c: "Supplier、Item、Machine、Customer、Order、MaintenanceRecord", d: "本體論定義的 6 種業務物件，每種有主鍵、機敏等級、允許目的與欄位 Schema。" },
      { zh: "關聯類型", en: "Link Type", c: "SUPPLIES、COMPONENT_OF、ORDERS、PLACED_BY、RUNS_ON、ABOUT", d: "物件之間的 6 種關係，定義起點、終點與多對多或多對一。" },
      { zh: "動作類型", en: "Action Type", c: "approve_rush_order、create_purchase_request", d: "2 種可執行的決策：規定誰能做、帶哪些參數、要不要人核准、寫回哪裡。" },
      { zh: "JSON Schema", en: "JSON Schema", c: "sme.ontology.json", d: "用同一份 JSON 描述欄位型別、必填與範圍，建模時拿來檢查資料，不合格就記進 errors。" },
      { zh: "影響邊", en: "IMPACTS Edge", c: "(a)-[:IMPACTS]->(b)", d: "為每條關聯另建一條方向一致的邊，表示出問題時影響往哪裡傳。" },
      { zh: "影響範圍查詢", en: "Impact Query", c: "-[:IMPACTS*1..8]->", d: "從某個物件沿 IMPACTS 邊往下游走最多 8 步，列出所有被牽連的物件。" },
      { zh: "毛需求", en: "Gross Requirement", c: "with recursive explode", d: "把訂單數量沿 BOM 一路乘開，得到每個料號各層需要多少，還沒扣庫存。" },
      { zh: "淨需求", en: "Net Requirement", c: "short_qty", d: "毛需求扣掉可用庫存（先扣掉已排程訂單占用的）後仍缺的數量。" }
    ],
    practice: {
      intro: "以下數字來自 sme.ontology.json、seed.json 與 /simulate/rush 的實際輸出，可以自己用計算機驗算。",
      items: [
        { q: "油封（MAT-SEAL-VITON）毛需求 1000，已排程訂單占用後可用庫存只剩 180。油封淨需求（缺口）是多少？", a: 820, tol: 0, hint: "1000－180。對照輸出 shortages 裡油封的 short_qty。" },
        { q: "CNC-02 日產能 100、加班日產能 140。交期第 4 天、加班 2 天，產能 = 100×2＋140×2，共幾個？", a: 480, tol: 0, hint: "正常班 4－2＝2 天，加班 2 天。" },
        { q: "急單 500 個，產能只有 480，缺幾個？", a: 20, tol: 0, hint: "500－480。所以 free_capacity 480 < make_qty 500。" }
      ]
    },
    notes: [
      { h: "一句話記住", b: "本體論是<b>一份 JSON 定義</b>：物件、關聯、動作寫在同一處；資料進來先驗證、再投影成圖，查影響範圍就是沿邊走。" },
      { h: "6 種物件、6 種關聯、2 種動作", b: "<ul><li><b>物件</b>：Supplier、Item、Machine、Customer、Order、MaintenanceRecord</li><li><b>關聯</b>：<code>SUPPLIES</code>（供應商→料號）、<code>COMPONENT_OF</code>（料號→上層料號，帶 qty_per_parent）、<code>ORDERS</code>（訂單→料號）、<code>PLACED_BY</code>（訂單→客戶）、<code>RUNS_ON</code>（訂單→機台）、<code>ABOUT</code>（維修紀錄→機台）</li><li><b>動作</b>：<code>approve_rush_order</code>（需人核准、限 planner、寫回 ERP 佇列）、<code>create_purchase_request</code></li></ul>" },
      { h: "實際輸出：重建本體論", b: "<pre class=\"cy plain\" data-raw>POST /ontology/rebuild\nHTTP 200\n{ \"objects\": 19, \"links\": 18, \"errors\": [],\n  \"nodes\": 19, \"relationships\": 33 }</pre><p><code>errors</code> 為空代表 19 個物件都通過 JSON Schema 驗證。</p>" },
      { h: "影響範圍：一句 Cypher", b: "<pre class=\"cy\" data-raw>MATCH (s:Obj {oid: $oid})-[:IMPACTS*1..8]->(d:Obj)\nRETURN DISTINCT d.oid AS oid, labels(d)[1] AS type, d.label AS label\nORDER BY type, oid</pre><p>查 <code>Supplier:SUP-JP-03</code> 得到 8 個物件：3 位客戶、2 個料號（氣動閥總成、油封）、3 張訂單（ORD-2612-001、-002、-003）。</p>" },
      { h: "多階 BOM 展開（毛需求）", b: "<pre class=\"cy plain\" data-raw>ASM-VALVE-500   500   depth 0\nMAT-SEAL-VITON 1000   depth 1   ← 每個閥 2 個油封\nSUB-BODY-01     500   depth 1\nMAT-BOLT-M6    2000   depth 2   ← 每個閥體 4 顆螺絲\nRAW-AL6061-ROD  500   depth 2</pre><p>用 SQL 遞迴 CTE 沿 BOM 往下乘開，所以第 2 層的螺絲與鋁棒也算得到。</p>" },
      { h: "實際輸出：急單 What-If", b: "<pre class=\"cy plain\" data-raw>POST /simulate/rush\n{\"order_id\":\"ORD-2612-002\",\"machine_id\":\"CNC-02\",\"overtime_days\":2}\n\"shortages\": [\n  { \"item_id\": \"RAW-AL6061-ROD\", \"short_qty\": 270, \"lead_time_days\": 3, \"late\": false },\n  { \"item_id\": \"MAT-SEAL-VITON\", \"short_qty\": 820, \"lead_time_days\": 6, \"late\": true } ],\n\"material_ok\": false,\n\"capacity_units\": 480, \"free_capacity\": 480,\n\"finish_day\": 5, \"due_day\": 4, \"on_time\": false,\n\"overtime_cost_twd\": 15600.0, \"revenue_twd\": 1600000.0</pre>" },
      { h: "怎麼讀這份結果", b: "<ul><li><b>產能</b>：480 &lt; 500，加班 2 天仍差 20 個。</li><li><b>油封</b>：缺 820，補貨要 6 天，交期只有 4 天，所以 <code>late: true</code>，是真正的卡點。</li><li><b>鋁棒</b>：缺 270，補貨 3 天，趕得上。</li><li><b>結果</b>：第 5 天才完成，不準時。加班費 15,600，營收 1,600,000。</li></ul>" },
      { h: "踩過的坑：已排程訂單要先占庫存", b: "<p>試算時，其他狀態是 <code>SCHEDULED</code> 的訂單會先依 BOM 扣走庫存與機台產能，才輪到急單。如果直接拿帳上庫存算，油封會看起來夠用；實際上要先扣掉已排程訂單，缺口才是 820。<b>What-If 的前提是「別人的承諾先算進去」。</b>另外，示範資料全是模擬資料。</p>" }
    ],
    quiz: [
      { q: "IMPACTS 邊的用途是？", o: ["儲存使用者密碼", "表示出問題時影響往哪裡傳，讓影響範圍查詢只要沿邊走", "加速資料庫備份", "記錄稽核雜湊"], a: 1, w: "本體論為每條關聯另建方向一致的 IMPACTS 邊，影響範圍就是一句變長路徑查詢。" },
      { q: "查 SUP-JP-03 的影響範圍，planner1 看到幾個物件？", o: ["2 個", "8 個", "19 個", "0 個"], a: 1, w: "輸出有 3 位客戶、2 個料號、3 張訂單，共 8 個，hidden 是 0。" },
      { q: "急單模擬中，真正讓交期不可能達成的缺料是哪一個？", o: ["螺絲", "鋁棒", "油封", "機台刀具"], a: 2, w: "油封缺 820，補貨要 6 天、交期只有 4 天，late 為 true；鋁棒補貨 3 天趕得上。" },
      { q: "為什麼要用遞迴 CTE 展開 BOM？", o: ["為了加密", "BOM 有多階，要沿著父子關係一路把數量乘開", "為了備份", "因為 Neo4j 不支援"], a: 1, w: "500 個閥到螺絲、鋁棒中間隔了半成品，遞迴才能算到第 2 層。" },
      { q: "/simulate/rush 會不會改動排程？", o: ["會，直接排進去", "不會，是沙盒試算，真正排入要走人核准的動作", "只有加班天數大於 0 才會", "會寫進 Iceberg"], a: 1, w: "試算不寫入任何資料；approve_rush_order 才是會寫回 ERP 佇列、需人核准的動作。" }
    ],
    next: "EP04：同樣查 SUP-JP-03，技術員只能看到 2 筆、其餘 6 筆被遮蔽；用 Keycloak、OPA 與雜湊鏈稽核管住誰能看什麼。"
  },
  // ---------------------------------------------------------- EP4
  {
    no: 4, id: "u04", phase: 2, tier: "治理｜誰能看、為了什麼、留下什麼紀錄",
    title: "同一個查詢，不同的人看到不同的結果，而且改不掉紀錄",
    hook: "同一句「SUP-JP-03 影響到誰」，計畫員看到 8 筆、技術員只看到 2 筆；業務拿「行銷」當目的讀客戶會被擋。這些規則寫在哪裡？",
    tags: "Keycloak、JWT、OPA、Rego、ABAC、物件層遮蔽、目的限制、雜湊鏈稽核",
    status: "planned", estDur: "約 15 分", segWord: "小節",
    sections: [
      { t: 0, title: "同一個查詢，兩種答案" },
      { t: 95, title: "Keycloak：JWT 說明你是誰" },
      { t: 210, title: "OPA 與 Rego：機敏等級與目的限制" },
      { t: 330, title: "物件層遮蔽：技術員只見 2 筆" },
      { t: 450, title: "目的限制：業務用「行銷」讀客戶回 403" },
      { t: 575, title: "AI 代理不得讀客戶" },
      { t: 690, title: "雜湊鏈稽核：每一筆都連著前一筆" },
      { t: 815, title: "改一個字，verify 指出哪一筆" }
    ],
    formula: "",
    code: `clearance_rank := {"PUBLIC": 1, "INTERNAL": 2, "SENSITIVE": 3, "RESTRICTED": 4}
allow if { input.op == "read"; has_clearance; purpose_ok }
agent_blocked if { input.actor.role == "ai_agent"; input.resource.type == "Customer" }
# 稽核：entry_hash = sha256(event_id|ts|actor|action|target|payload|prev_hash)`,
    pre: [
      { q: "「登入成功」和「有權限看這筆資料」是同一件事嗎？", a: "不是。登入只證明你是誰（身分）；能不能看某筆資料還要看你的角色、資料的機敏等級，以及你這次查詢的目的。" },
      { q: "為什麼讀取資料時還要帶「目的」？", a: "同一個人在不同目的下合法性不同：計畫員為了生產排程讀客戶可以，為了行銷就不行。目的限制讓資料只用在當初允許的用途上，也符合個資最小化的精神。" },
      { q: "如果有人偷偷改了稽核紀錄裡的一個字，要怎麼發現？", a: "每筆紀錄的雜湊包含前一筆的雜湊，改任何一筆，它自己和後面每一筆的雜湊都對不起來，驗證時就會指出第一筆壞掉的位置。" }
    ],
    terms: [
      { zh: "身分識別", en: "Identity (Keycloak JWT)", c: "preferred_username、realm_access.roles", d: "Keycloak 發出數位簽署的 JWT，API 驗簽後取出使用者與角色；AI 代理用自己的 client 身分，角色是 ai_agent。" },
      { zh: "屬性式存取控制", en: "ABAC", c: "package twpl.authz", d: "決策依「誰、看什麼、為什麼」多個屬性一起判斷，而不是只看角色名單。" },
      { zh: "機敏等級", en: "Classification", c: "PUBLIC＜INTERNAL＜SENSITIVE＜RESTRICTED", d: "資料與角色都有等級，角色等級要大於等於資料等級才讀得到。" },
      { zh: "目的限制", en: "Purpose Limitation", c: "purpose=production_planning", d: "每種物件列出 allowedPurposes，查詢帶的目的不在清單內就拒絕。" },
      { zh: "物件層遮蔽", en: "Object-level Masking", c: "\"hidden\": 6", d: "結果中沒權限的物件直接濾掉，只回報被遮蔽的筆數，不洩漏內容。" },
      { zh: "個資最小化", en: "Data Minimization", c: "agent_blocked", d: "AI 代理不論機敏等級多高，一律不得讀取客戶資料。" },
      { zh: "雜湊鏈", en: "Hash Chain", c: "prev_hash → entry_hash", d: "每筆稽核紀錄的 SHA-256 雜湊含前一筆的雜湊，竄改、刪除、插隊都會斷鏈。" },
      { zh: "拒絕也留紀錄", en: "Audited Denial", c: "DENY_READ", d: "被擋下的請求同樣寫進稽核，記錄誰、為何被拒。" }
    ],
    practice: {
      intro: "以下數字來自 EP04 的實際輸出與 authz.rego 的等級定義。",
      items: [
        { q: "計畫員查 SUP-JP-03 的影響範圍看到全部物件。技術員同一個查詢看到 2 筆、hidden 為 6，計畫員看到的總筆數是多少？", a: 8, tol: 0, hint: "2＋6。對照 EP03 輸出的 8 個物件。" },
        { q: "等級對照：PUBLIC 1、INTERNAL 2、SENSITIVE 3、RESTRICTED 4。稽核員（RESTRICTED）與技術員（INTERNAL）的等級差幾級？", a: 2, tol: 0, hint: "4－2。" },
        { q: "稽核紀錄 seq 59 到 64 都是 n8n 的 INGEST（raw.items 到 raw.supplies）。這段一共有幾筆？", a: 6, tol: 0, hint: "64－59＋1。" }
      ]
    },
    notes: [
      { h: "一句話記住", b: "<b>Keycloak 說你是誰，OPA 說你這次能不能做，結果再被物件層過濾，最後每一步都寫進改不掉的紀錄。</b>" },
      { h: "角色與等級（authz.rego）", b: "<pre class=\"cy plain\" data-raw>role_clearance := {\n  \"planner\": \"SENSITIVE\",  \"buyer\": \"INTERNAL\",\n  \"sales\": \"SENSITIVE\",    \"technician\": \"INTERNAL\",\n  \"auditor\": \"RESTRICTED\", \"ai_agent\": \"SENSITIVE\" }\n\n# AI 代理不論等級，不能讀客戶\nagent_blocked if { input.actor.role == \"ai_agent\"\n                   input.resource.type == \"Customer\" }</pre>" },
      { h: "實際輸出：技術員的影響範圍", b: "<pre class=\"cy plain\" data-raw>$ api.py tech1 GET /impact/Supplier:SUP-JP-03 purpose=production_planning\nHTTP 200\n{ \"affected\": [\n    { \"oid\": \"Item:ASM-VALVE-500\", \"type\": \"Item\" },\n    { \"oid\": \"Item:MAT-SEAL-VITON\", \"type\": \"Item\" } ],\n  \"hidden\": 6 }</pre><p>客戶（個資）與訂單被濾掉，只回報 <code>hidden: 6</code>。</p>" },
      { h: "實際輸出：目的限制與 AI 代理", b: "<pre class=\"cy plain\" data-raw>$ api.py sales1 GET /objects/Customer purpose=marketing\nHTTP 403\n{\"denied\": [\"目的「marketing」不在允許範圍\"]}\n\n$ api.py agent GET /objects/Customer purpose=production_planning\nHTTP 403\n{\"denied\": [\"AI 代理不得讀取客戶資料（個資最小化）\",\n            \"機敏等級不足：ai_agent 需要 SENSITIVE\"]}</pre>" },
      { h: "拒絕的紀錄也在稽核裡", b: "<pre class=\"cy plain\" data-raw>seq 116  agent:service-account-twpl-agent  DENY_READ   Customer\nseq 115  human:sales1                      DENY_READ   Customer\nseq 114  human:tech1                       IMPACT      Supplier:SUP-JP-03\nseq 113  human:planner1                    DENY_AUDIT  -</pre><p>誰、做了什麼、對什麼，連被擋下的都留下（最後一行是生管想查稽核紀錄被拒），而且每筆帶著前一筆的雜湊。</p>" },
      { h: "實際輸出：改一個字，verify 指出哪一筆", b: "<pre class=\"cy plain\" data-raw>$ api.py auditor1 GET /audit/verify\nHTTP 200\n{ \"ok\": true, \"count\": 116, \"head\": \"4d103ccc42d2…\" }\n\n$ .venv/bin/python bin/tamper_demo.py\n竄改 seq 116：在內容裡偷偷加一個欄位\nverify → {\"ok\": false, \"seq\": 116, \"reason\": \"內容雜湊不符：紀錄被事後竄改\"}\n改回原文後 verify → {\"ok\": true, \"count\": 116, …}</pre><p><code>/audit/verify</code> 只有稽核員能呼叫，其他角色會被擋。改內容、刪一筆、插一筆，verify 都會指出第一筆對不上的 <code>seq</code> 與原因。</p>" },
      { h: "踩過的坑：改了 Rego 卻沒生效", b: "<p>OPA 容器的策略檔是從 Colima 掛載進去的，<b>在 macOS 上修改檔案不會觸發 OPA 的檔案監看</b>，所以改完 <code>authz.rego</code> 看起來沒反應。要執行 <code>make policy-reload</code>（重啟 opa 容器）才會載入新策略。另外，稽核寫入前會鎖表，確保雜湊鏈不分岔；示範帳號與資料全是模擬的。</p>" }
    ],
    quiz: [
      { q: "技術員查影響範圍只看到 2 筆，其餘 6 筆怎麼處理？", o: ["顯示但把內容打碼", "濾掉，只回報 hidden: 6", "回 500 錯誤", "改查別的資料庫"], a: 1, w: "物件層遮蔽把沒權限的物件濾掉，只告訴你被遮蔽了幾筆，不洩漏內容。" },
      { q: "業務用 purpose=marketing 讀客戶，結果是？", o: ["200，正常回傳", "403，目的不在允許範圍", "回空清單", "自動改成 production_planning"], a: 1, w: "客戶的 allowedPurposes 不含 marketing，OPA 拒絕，並寫入 DENY_READ 稽核。" },
      { q: "AI 代理的機敏等級是 SENSITIVE，為什麼仍讀不到客戶？", o: ["Keycloak 當機", "Rego 的 agent_blocked 規則：AI 代理不得讀客戶", "客戶資料已刪除", "網路不通"], a: 1, w: "個資最小化：不論等級多高，ai_agent 讀 Customer 一律拒絕。" },
      { q: "稽核雜湊鏈中，某筆內容被改了一個字，會發生什麼？", o: ["什麼都不會", "verify 指出第一筆對不上的 seq", "資料庫自動修復", "只有那一筆被刪除"], a: 1, w: "每筆雜湊含前一筆雜湊，改內容會讓該筆的雜湊不符，verify 回報 ok: false 與 seq。" },
      { q: "改了 authz.rego 但行為沒變，第一步該做什麼？", o: ["重灌 OPA", "執行 make policy-reload", "改用別的資料庫", "清空稽核"], a: 1, w: "Colima 掛載的檔案變動不會觸發 OPA 監看，要重啟 opa 容器載入新策略。" }
    ],
    next: "EP05：讓 M5 上的地端 AI 透過 MCP 工具查這套本體論，並且在這一集的權限規則內回答，不能讀客戶、不能核准。"
  },
  // ---------------------------------------------------------- EP5
  {
    no: 5, id: "u05", phase: 2, tier: "主權 AI｜讓地端模型查資料、不越權",
    title: "主權 AI：讓老師傅的經驗和本體論，變成地端代理查得到的答案",
    hook: "老師傅 28 年的維修經驗只存在他腦袋裡，你能讓 AI 在不連外網、不碰客戶資料的前提下，引用紀錄編號回答嗎？",
    tags: "Ollama、Qdrant、GraphRAG、MCP、LangGraph、ai_agent 身分",
    status: "planned", estDur: "約 15 分", segWord: "小節",
    sections: [
      { t: 0, title: "老師傅退休，經驗跟著走" },
      { t: 96, title: "M5 上的地端模型：Ollama 與嵌入" },
      { t: 201, title: "維修紀錄變向量：Qdrant 檢索" },
      { t: 320, title: "沿著圖譜補上機台與訂單" },
      { t: 426, title: "MCP：把本體論 API 包成 5 個工具" },
      { t: 538, title: "LangGraph 代理：先查資料再回答" },
      { t: 652, title: "代理用自己的身分，查不到客戶" },
      { t: 749, title: "兩個踩過的坑與下一步" }
    ],
    formula: "",
    code: `# 向量檢索：問題嵌入後，到 Qdrant 找最像的維修紀錄
.venv/bin/python bin/api.py planner1 GET /kb/search q='CNC-02 主軸異音怎麼處理' purpose=production_planning
# 代理：在 M5 上用 llama3.1:8b 呼叫 MCP 工具
ssh m5 'cd ~/twpl/platform && .venv/bin/python -m twpl.agent "ORD-2612-002 排 CNC-02 加班 2 天能不能準時？"'`,
    pre: [
      { q: "為什麼維修紀錄要先轉成向量，而不是用關鍵字搜尋？", a: "老師傅寫的是「主軸異音」，問的人可能打「振刀」或「溫升」。向量檢索比的是語意相近程度，字面不同也找得到；關鍵字搜尋只認得一模一樣的字。公平地說，本課只有 3 筆紀錄、k＝3，每次都回傳全部；同義詞查詢「主軸振刀溫升」裡的「溫升」，字面上也出現在 WO-2026-031。差別要在紀錄多的時候才明顯。" },
      { q: "AI 代理和一般登入的使用者，權限上應該怎麼分？", a: "代理要有自己的身分與角色，不借用任何人的帳號，權限由策略決定。這樣它能查什麼、不能查什麼都有稽核紀錄，出了問題也找得到是誰做的。" },
      { q: "如果本機模型不支援工具呼叫，會發生什麼事？", a: "模型不會產生呼叫工具的結構化指令，代理只能憑空回答，數字就不可信。所以選模型時，要先確認它在你用的執行環境（本課是 Ollama）支援工具呼叫。" }
    ],
    terms: [
      { zh: "地端模型", en: "On-prem LLM (Ollama)", c: "ollama serve  # 10.0.5.2:11434", d: "模型跑在自己的機器上，提問內容不出內網；本課放在 M5，只有 M6 連得到。" },
      { zh: "嵌入模型", en: "Embedding Model", c: "nomic-embed-text", d: "把一段文字轉成一串數字（向量），意思相近的文字向量也相近。文件加 search_document、查詢加 search_query 前綴。" },
      { zh: "向量資料庫", en: "Vector Database (Qdrant)", c: "query_points(COLL, query=v, limit=3)", d: "存放向量並找出最相近的幾筆；本課用餘弦相似度，分數越接近 1 越像。" },
      { zh: "圖譜增強檢索", en: "GraphRAG", c: "MATCH (o:Order)-[:RUNS_ON]->(m:Machine)", d: "先用向量找到相關紀錄，再沿本體論圖譜補上這台機台正在跑哪些訂單。" },
      { zh: "模型情境協定", en: "Model Context Protocol (MCP)", c: "@mcp.tool()", d: "讓模型用統一格式呼叫外部工具的協定；本課把本體論 API 包成 5 個工具。" },
      { zh: "ReAct 代理", en: "ReAct Agent (LangGraph)", c: "create_react_agent(llm, tools, prompt=SYSTEM)", d: "模型先決定要呼叫哪個工具、看結果，再決定下一步或直接回答的迴圈。" },
      { zh: "客戶端憑證", en: "Client Credentials", c: "POST /auth/agent-token", d: "沒有人類登入時，服務拿一把金鑰換權杖，以 ai_agent 角色運作。" },
      { zh: "來源引用", en: "Citation", c: "MaintenanceRecord:WO-2026-031", d: "回答裡寫出依據的紀錄編號，讓人能回頭核對，而不是只相信模型。" }
    ],
    practice: {
      intro: "以下數字來自本集實際執行的輸出（M5 的模型清單、/kb/search 的相似度分數）。",
      items: [
        { q: "代理用 llama3.1:8b（4.9 GB），檢索用 nomic-embed-text（0.3 GB）。這兩個模型合計占 M5 幾 GB？", a: 5.2, tol: 0.05, hint: "4.9＋0.3。M5 上共有 4 個模型：taide-lx-8b 9.1、gemma3:12b 8.2、llama3.1:8b 4.9、nomic-embed-text 0.3 GB；支援工具呼叫的是 llama3.1 與 taide，gemma3 不支援。" },
        { q: "搜尋「CNC-02 主軸異音怎麼處理」回傳 3 筆，相似度 0.744、0.667、0.639，平均是多少？（取到小數第 2 位）", a: 0.68, tol: 0.01, hint: "三個分數相加除以 3。" },
        { q: "第 1 名 0.744 與第 3 名 0.639 差多少？（取到小數第 3 位）", a: 0.105, tol: 0.002, hint: "0.744 − 0.639。" },
        { q: "讓 TAIDE 寫急單回答，逐項核對 10 項主張：正確 5、錯誤 3、漏講 2。正確率是幾成？（用小數表示）", a: 0.5, tol: 0.01, hint: "5 ÷ 10。錯誤和漏講都不算正確。" }
      ]
    },
    notes: [
      { h: "一句話記住", b: "地端代理＝<b>自己的模型</b>＋<b>自己的向量庫</b>＋<b>自己的身分</b>。它只能透過 5 個工具碰資料，而且只能「提出」，不能「核准」。" },
      { h: "5 個 MCP 工具", b: "<ul><li><code>search_objects</code>：用關鍵字找本體論物件</li><li><code>impact_of</code>：某物件出問題會影響哪些下游</li><li><code>maintenance_knowledge</code>：查老師傅的維修經驗，回答須引用紀錄編號</li><li><code>simulate_rush_order</code>：模擬急單，不改任何資料</li><li><code>propose_rush_order</code>：提出動作申請，核准一定要人（EP06）</li></ul>" },
      { h: "實際輸出：向量檢索（節錄）", b: "<pre class=\"cy plain\" data-raw>$ .venv/bin/python bin/api.py planner1 GET /kb/search q='CNC-02 主軸異音怎麼處理' purpose=production_planning\nHTTP 200\n[ { \"score\": 0.744,\n    \"source\": \"MaintenanceRecord:WO-2026-014\",\n    \"author\": \"林課長(品保)\",\n    \"machine\": \"Machine:CNC-02\",\n    \"orders_on_machine\": [\"Order:ORD-2612-003\"] },\n  { \"score\": 0.667,\n    \"source\": \"MaintenanceRecord:WO-2026-031\",\n    \"author\": \"陳老師傅(28 年年資)\",\n    \"machine\": \"Machine:CNC-01\" },\n  { \"score\": 0.639,\n    \"source\": \"MaintenanceRecord:WO-2025-089\" } ]</pre><p>節錄省略了 text 欄：第一名 WO-2026-014 寫的是「油封微裂」，和異音無關，它上榜是因為同樣寫著 CNC-02。相似度比的是整段文字，只用來排序，不是機率。</p>" },
      { h: "實際輸出：代理呼叫工具", b: "<pre class=\"cy plain\" data-raw>🔧 simulate_rush_order({'machine_id': 'CNC-02', 'overtime_days': '2', 'order_id': 'ORD-2612-002'})\n\n根據工具回傳的資料，ORD-2612-002 的 CNC-02 加班 2 天仍然無法準時完成。\n目前有兩個物料短缺：6061 航太鋁棒（RAW-AL6061-ROD）和氟橡膠耐油油封（MAT-SEAL-VITON）。\n\n由生管核准後，才能進行下一步驟。</pre><p>模型沒有憑空報數字，而是先呼叫模擬工具；最後一句是系統提示詞要求的「提出後提醒由生管核准」。注意回答裡沒有任何缺料數字；要數字，就在提示詞要求寫出 short_qty，或改用下面的「撰寫模型分工」。</p>" },
      { h: "TAIDE 寫手：查詢和撰寫分給兩個模型", b: "<p>TAIDE 的工具呼叫不穩，所以分工：<code>llama3.1:8b</code> 負責查工具，<code>taide-lx-8b</code> 只依工具結果寫繁中回答。</p><pre class=\"cy plain\" data-raw>TWPL_WRITER_MODEL=taide-lx-8b python -m twpl.agent \"ORD-2612-002 排 CNC-02 加班 2 天能不能準時？\"</pre><p>拿 EP03 <code>/simulate/rush</code> 的原始輸出逐項核對：<b>正確 5</b>（不能準時、產能 480、鋁棒短 270、油封短 820、交期第 4 天）、<b>錯誤 3</b>（說「接近滿載」，實際現有負荷是 0；SUB-BODY-01、MAT-BOLT-M6 其實不缺料）、<b>漏講 2</b>（油封 6 天才到貨會拖交期、加班費 15600 元）。8B 模型要上線，先用評測把這種錯抓出來。</p>" },
      { h: "403 為什麼有兩條理由", b: "<p>代理去查客戶資料時，回傳兩條拒絕理由。第二條「機敏等級不足：ai_agent 需要 SENSITIVE」是連帶訊息：<code>authz.rego</code> 把 <code>not agent_blocked</code> 寫進 has_clearance，所以 AI 代理被擋時兩條都會出現。真正的原因是第一條：AI 代理不得讀客戶資料。</p>" },
      { h: "代理的系統提示詞（四條規則）", b: "<ol><li>一定先用工具查本體論資料，不憑空猜數字。</li><li>引用維修經驗時，寫出來源紀錄編號。</li><li>只能「提出」動作申請，不能核准。</li><li>工具回傳 <code>denied</code> 代表沒有權限，照實說明，不要繞過。</li></ol>" },
      { h: "踩過的坑一：gemma3:12b 不能呼叫工具", b: "<p>M5 上有 gemma3:12b，中文生成不錯，但它在 Ollama 上<b>不支援工具呼叫</b>，用它當代理會直接報錯。實測後代理改用 <code>llama3.1:8b</code>，gemma3 留作中文文字生成比較。<b>選模型先看支援的能力，不要只看參數量。</b></p>" },
      { h: "踩過的坑二：MCP 子程序拿不到金鑰", b: "<p>代理是把 MCP 伺服器當 stdio 子程序帶起來的，子程序不會自動繼承 <code>.env</code>。沒載入時拿不到 <code>TWPL_AGENT_SECRET</code>，換權杖失敗，模型卻把錯誤講成「沒有權限」，看起來像權限設計有問題。解法是在 <code>mcp_server.py</code> 開頭 <code>from . import config</code>，讓子程序自己載入 .env（已修正，現行 <code>mcp_server.py</code> 第 12 行）。<b>錯誤訊息被模型轉述過就不可全信，要回頭看工具的原始回傳。</b></p>" }
    ],
    quiz: [
      { q: "GraphRAG 比單純向量檢索多做了哪一步？", o: ["把文字轉成向量", "沿著本體論圖譜補上機台與訂單等關聯", "用雲端模型重寫答案", "把紀錄翻成英文"], a: 1, w: "向量檢索先找到相關紀錄，再用圖譜補上這台機台上正在跑的訂單，回答才有上下文。" },
      { q: "代理使用的 ai_agent 身分是怎麼取得的？", o: ["借用生管的登入", "用客戶端憑證（金鑰換權杖）", "寫死在程式裡的管理員帳號", "不需要身分"], a: 1, w: "代理用 client credentials 換權杖，角色固定為 ai_agent，所有動作都以自己的身分稽核。" },
      { q: "為什麼要求回答引用維修紀錄編號？", o: ["讓回答看起來比較長", "讓人能回頭核對來源，不只相信模型", "節省 token", "因為模型只認得編號"], a: 1, w: "有編號才能追到原始紀錄與作者，AI 的建議才有可驗證的依據。" },
      { q: "代理的工具回傳 denied 時，系統提示詞要求模型怎麼做？", o: ["換個工具再試", "改用別人的權杖", "照實說明沒有權限，不要繞過", "忽略並繼續回答"], a: 2, w: "規則第 4 條：denied 代表沒有權限，照實說明；繞過權限會讓整套治理失去意義。" },
      { q: "MCP 子程序拿不到代理金鑰時，最可能看到什麼現象？", o: ["模型直接當機", "模型把錯誤講成「沒有權限」", "向量庫自動重建", "M5 重新開機"], a: 1, w: "換權杖失敗的錯誤被模型轉述成權限問題，所以要檢查子程序有沒有載入 .env。" }
    ],
    next: "EP06：代理提出的急單動作，會經過誰的手才能寫回 ERP？看 AI 自己核准被擋下、採購被擋下、生管核准後，Temporal 工作流如何把結果寫進佇列。"
  },
  // ---------------------------------------------------------- EP6
  {
    no: 6, id: "u06", phase: 3, tier: "決策寫回｜AI 提案、人拍板",
    title: "決策寫回：AI 只能提案，人在知情下核准，才會寫進 ERP",
    hook: "AI 代理查完說「加班 2 天仍然無法準時」，並提醒要由生管核准才能進行下一步。誰有資格按下核准？明知來不及，這個動作還能送出去嗎？",
    tags: "動作契約、Temporal 工作流、人工核准、What-If、ERP 寫回佇列",
    status: "planned", estDur: "約 15 分", segWord: "小節",
    sections: [
      { t: 0, title: "建議不等於決定" },
      { t: 100, title: "動作契約：誰能提、誰能核、寫去哪" },
      { t: 215, title: "代理提出申請：PROPOSED" },
      { t: 325, title: "AI 想自己核准：403，兩個理由" },
      { t: 430, title: "採購也不行：角色不對" },
      { t: 540, title: "生管核准：200，工作流醒來" },
      { t: 650, title: "寫進佇列，附上不準時的模擬" },
      { t: 740, title: "72 小時逾時與整條稽核" }
    ],
    formula: "",
    code: `POST /actions                    # 代理提出 → state: PROPOSED
POST /actions/ACT-9B846D43/approve  # agent 403、buyer1 403、planner1 200
# 工作流：simulate → 等人核准（逾 72 小時作廢）→ 寫進 gov.erp_writeback_queue
GET /actions                     # state: WRITTEN_BACK，simulation.on_time: false`,
    pre: [
      { q: "為什麼「AI 提案、人核准」比「AI 全自動」更適合工廠？", a: "急單會牽涉成本、客戶關係與交期承諾，責任必須落在有權限的人身上。AI 負責把資料與模擬整理好，人在知情下拍板，事後也能稽核是誰決定的。" },
      { q: "模擬結果顯示來不及，這個動作還應該讓人核准嗎？", a: "可以。模擬是給人決策的資訊，不是自動否決。真實的取捨（例如先調貨、跟客戶談展延）由人判斷，但不準時的事實一定要附在申請上，不能被藏起來。" },
      { q: "人遲遲沒有處理，申請該怎麼辦？", a: "不能無限期掛著，也不能自動通過。本課設定 72 小時沒人處理就自動作廢，狀態變 REJECTED，並留下稽核紀錄。" }
    ],
    terms: [
      { zh: "動作契約", en: "Action Type", c: "approve_rush_order", d: "定義這個動作的目標物件、允許角色（planner）、允許目的（production_planning）、參數與寫回目的地。" },
      { zh: "人工核准", en: "requiresHumanApproval", c: "\"requiresHumanApproval\": true", d: "動作契約上的旗標，表示一定要有權限的人核准才會執行。" },
      { zh: "工作流引擎", en: "Temporal Workflow", c: "@workflow.defn  class ActionWorkflow", d: "把提案、模擬、等核准、寫回串成可續跑的流程；worker 重啟也不會遺失進度。" },
      { zh: "訊號", en: "Workflow Signal", c: "signal_decision(aid, approved, by)", d: "從外部通知等待中的工作流「人已經決定了」，工作流才往下走。" },
      { zh: "What-If 模擬", en: "What-If Simulation", c: "simulate_activity", d: "在核准前先算出排程、缺料與加班成本；結果附在動作上，讓人在知情下決定。" },
      { zh: "寫回佇列", en: "ERP Writeback Queue", c: "gov.erp_writeback_queue", d: "核准後的動作先進佇列，由後續程序交給 ERP；不直接改 ERP 資料庫。" },
      { zh: "動作狀態", en: "Action State", c: "PROPOSED → SIMULATED → WRITTEN_BACK", d: "申請從提出、模擬完成，到寫回（或 REJECTED）的生命週期。" }
    ],
    practice: {
      intro: "以下數字來自 GET /actions 回傳的模擬結果（ACT-9B846D43）。",
      items: [
        { q: "急單要生產 500 件，CNC-02 加班 2 天的產能是 480 件。產能還差幾件？", a: 20, tol: 0, hint: "500 − 480。" },
        { q: "缺料清單有 6061 航太鋁棒缺 270、氟橡膠油封缺 820。兩項合計缺幾件？", a: 1090, tol: 0, hint: "270＋820。" },
        { q: "加班 2 天的成本是 15,600 元，平均每個加班日多少元？", a: 7800, tol: 0, hint: "15600 ÷ 2。" }
      ]
    },
    notes: [
      { h: "一句話記住", b: "<b>提案</b>是 AI 的事，<b>核准</b>是人的事，<b>寫回</b>是工作流的事；三段各留稽核紀錄，缺一段就不會動 ERP。" },
      { h: "動作契約（approve_rush_order）", b: "<ul><li>目標物件：Order</li><li>需要人工核准：是</li><li>允許角色：planner（生管）</li><li>允許目的：production_planning</li><li>參數：order_id、machine_id、overtime_days（0–7 的整數）</li><li>寫回：erp_writeback_queue</li></ul><p>參數不符契約，提案階段就回 422，不會進到工作流。</p>" },
      { h: "實際輸出：提案與三次核准", b: "<pre class=\"cy plain\" data-raw>agent    POST /actions                         HTTP 200  {\"id\": \"ACT-9B846D43\", \"state\": \"PROPOSED\", \"next\": \"等待有權限的人核准\"}\nagent    POST /actions/ACT-9B846D43/approve    HTTP 403  \"AI 代理不能核准動作，必須由人核准\"\n                                                         \"角色 ai_agent 無權核准此動作\"\nbuyer1   POST /actions/ACT-9B846D43/approve    HTTP 403  \"角色 buyer 無權核准此動作\"\nplanner1 POST /actions/ACT-9B846D43/approve    HTTP 200  {\"id\": \"ACT-9B846D43\", \"decision\": \"approved\"}</pre><p>AI 被擋有兩個理由：它不是人，而且它的角色也沒有核准權限。</p>" },
      { h: "實際輸出：寫回後的動作（節錄）", b: "<pre class=\"cy plain\" data-raw>\"id\": \"ACT-9B846D43\",\n\"state\": \"WRITTEN_BACK\",\n\"proposed_by\": \"agent:service-account-twpl-agent\",\n\"decided_by\": \"human:planner1\",\n\"simulation\": {\n  \"due_day\": 4, \"finish_day\": 5, \"on_time\": false,\n  \"material_ok\": false, \"capacity_units\": 480,\n  \"overtime_cost_twd\": 15600.0,\n  \"shortages\": [\n    {\"item_id\": \"RAW-AL6061-ROD\", \"short_qty\": 270, \"late\": false},\n    {\"item_id\": \"MAT-SEAL-VITON\",  \"short_qty\": 820, \"late\": true} ] }</pre>" },
      { h: "工作流三步", b: "<ol><li><b>simulate_activity</b>：算出模擬，狀態變 SIMULATED，寫稽核。</li><li><b>等人核准</b>：沒有訊號就一直等；逾 72 小時視為拒絕。</li><li><b>writeback_activity</b>：核准則寫進 <code>gov.erp_writeback_queue</code>，狀態變 WRITTEN_BACK；拒絕則 REJECTED。</li></ol>" },
      { h: "為什麼不準時的結果也照實附上", b: "<p>這張急單的模擬是 <code>on_time: false</code>：第 5 天才完工，交期是第 4 天，油封缺 820 件、補料要 6 天。系統不替人否決，也不美化，把事實附在動作上，生管才能在知情下決定「先核准、同時調貨」。<b>治理的重點是讓決定可追溯，不是讓決定永遠正確。</b></p>" },
      { h: "踩過的坑：測試資料會污染下一輪", b: "<p>核准後 <code>raw.orders</code> 的狀態會變成 APPROVED、機台被寫入。<code>make test</code> 跑完會把訂單改回 <code>RUSH_PENDING</code>，否則下一次示範一開始就是「已核准」，看不到完整流程。<b>會寫回的示範一定要寫好還原步驟。</b></p>" }
    ],
    quiz: [
      { q: "AI 代理嘗試核准自己提出的動作，結果是？", o: ["200，直接通過", "403，理由是 AI 不能核准且角色無權", "404", "422，參數錯誤"], a: 1, w: "有兩個拒絕理由：AI 代理不能核准動作，且 ai_agent 角色沒有核准此動作的權限。" },
      { q: "採購 buyer1 核准急單插單為什麼被擋？", o: ["密碼錯誤", "buyer 角色不在動作契約的 allowedRoles", "目的不對", "網路斷線"], a: 1, w: "approve_rush_order 只允許 planner 角色，採購不是；權限由動作契約與策略決定。" },
      { q: "核准後，動作被寫到哪裡？", o: ["直接改 ERP 資料庫", "gov.erp_writeback_queue 佇列", "寄 email", "只存在 AI 的記憶中"], a: 1, w: "先進寫回佇列，狀態變 WRITTEN_BACK，再由後續程序交給 ERP，不直接動 ERP 資料庫。" },
      { q: "模擬結果 on_time 為 false 時，系統怎麼處理？", o: ["自動拒絕", "隱藏結果", "照實附在動作上，讓人決定", "自動加班到準時"], a: 2, w: "模擬是決策資訊。不準時照實附上，由有權限的人在知情下決定。" },
      { q: "沒有人處理申請，72 小時後會發生什麼事？", o: ["自動核准", "自動作廢（拒絕）", "永遠等待", "通知 AI 重新提案"], a: 1, w: "逾時視為拒絕，狀態變 REJECTED 並留下稽核，避免申請無限期懸著。" }
    ],
    next: "EP07：把 M4 的網路拔掉，前線倉庫還能不能記帳？看斷網兩邊各自寫入，復聯後怎麼合併成一致的數字。"
  },
  // ---------------------------------------------------------- EP7
  {
    no: 7, id: "u07", phase: 3, tier: "邊緣｜斷網也能記帳、復聯自動合併",
    title: "邊緣與斷網：前線斷線照常記帳，復聯後兩邊自動合成同一個數字",
    hook: "倉庫網路斷了兩個小時，指揮所和前線各自出了貨，復聯後誰的數字才算數？答案是兩邊都算。",
    tags: "NATS leaf、PN-Counter、OR-Set、CRDT、斷網演練",
    status: "planned", estDur: "約 15 分", segWord: "小節",
    sections: [
      { t: 0, title: "斷網時，前線還能做什麼" },
      { t: 100, title: "NATS leaf：邊緣節點連回指揮所" },
      { t: 205, title: "起始狀態：油封庫存 1200" },
      { t: 310, title: "拔掉網路：make edge-offline" },
      { t: 415, title: "兩邊同時寫：M4 −30、指揮所 −20" },
      { t: 530, title: "PN-Counter：加減為什麼不會遺失" },
      { t: 640, title: "OR-Set：新增與刪除為什麼不衝突" },
      { t: 740, title: "復聯：兩邊都是 1150" }
    ],
    formula: "",
    code: `make edge-reset     # 油封庫存 1200、批號 LOT-SEAL-2611
make edge-offline   # 停掉 M4 的上行閘道 = 模擬斷網
# M4 寫 −30 與 LOT-A-DEMO；指揮所寫 −20 與 LOT-B-DEMO
make edge-online    # 復聯後各自 sync → 兩邊合併為 1150`,
    pre: [
      { q: "斷網時，前線和指揮所同時改了同一個庫存數字，傳統做法會怎麼樣？", a: "多半是「後寫的蓋掉先寫的」或要人工比對，結果有一邊的異動會遺失。庫存這種會一直加減的數字，丟掉任何一筆就會帳實不符。" },
      { q: "只要兩邊把「增加了多少、減少了多少」各自記下來，合併時會比較容易嗎？", a: "會。記的是「各節點自己累計的量」而不是最終結果，合併時各取每個節點的最大值再相加減，順序與次數都不影響結果，這就是 CRDT 的想法。" },
      { q: "為什麼示範斷網要特別確認流量真的只有一條路？", a: "如果指揮所把自己的直連位址告訴邊緣節點，上行閘道一停，邊緣會自動改走直連，網路根本沒斷，示範就失效。本課用 no_advertise 避免。" }
    ],
    terms: [
      { zh: "邊緣節點", en: "NATS Leaf Node", c: "leafnodes { remotes: [ ... ] }", d: "M4 本機的 NATS，本地照常運作，經上行閘道連回 M6；斷線時本地寫入不受影響。" },
      { zh: "上行閘道", en: "Uplink Relay", c: "python -m twpl.relay", d: "把本機 17422 轉到指揮所 7422 的小程式；停掉它就等於斷網，是演練用的開關。" },
      { zh: "無衝突複製資料型別", en: "CRDT", c: "merge(self, o)", d: "合併規則滿足交換、結合、重複無害，所以不管同步順序與次數，最後都收斂到同一個結果。" },
      { zh: "正負計數器", en: "PN-Counter", c: "PNCounter(p, n)", d: "每個節點只累加自己的 P（增加）與 N（減少），數值＝所有 P 加總減所有 N 加總；合併時對每個節點取最大值。" },
      { zh: "觀察移除集合", en: "OR-Set", c: "ORSet(adds, removes)", d: "每次新增帶一個唯一標記，刪除只刪「已經看過的標記」，所以新增與刪除同時發生也不衝突。" },
      { zh: "同步一次", en: "sync_once", c: "asyncio.run(sync_once(st, url))", d: "把本地狀態送到指揮所，取回合併後的狀態再合併回本地；連不上就回報 online: false。" },
      { zh: "不廣播位址", en: "no_advertise", c: "no_advertise: true", d: "指揮所的 leafnodes 設定，不把自己的直連位址告訴 leaf，避免斷網時自動改走另一條路。" }
    ],
    practice: {
      intro: "以下數字來自本集實際執行的指令輸出（油封庫存與批號的同步）。",
      items: [
        { q: "起始庫存 1200，M4 斷網時寫 −30，指揮所同時寫 −20。復聯合併後庫存是多少？", a: 1150, tol: 0, hint: "1200 − 30 − 20，與誰先同步無關。" },
        { q: "若斷網期間 M4 再多出 45 件、指揮所多出 10 件（都是減少），一共 1200 − 30 − 20 − 45 − 10，合併後是多少？", a: 1095, tol: 0, hint: "把四筆減少全部扣掉。" },
        { q: "起始批號集合有 LOT-SEAL-2611。M4 加了 LOT-A-DEMO、指揮所加了 LOT-B-DEMO，合併後集合有幾個批號？", a: 3, tol: 0, hint: "三個批號全部保留，沒有任何一筆新增會遺失。" }
      ]
    },
    notes: [
      { h: "一句話記住", b: "邊緣的原則是<b>先寫本地、之後再合併</b>。只要資料型別選對（計數器、集合），合併就不需要人工判斷。" },
      { h: "拓撲", b: "<pre class=\"cy plain\" data-raw>M4  nats-server(leaf) 127.0.0.1:4222\n      └─ 上行閘道 127.0.0.1:17422 ──→ M6:7422（leafnodes，帳號 edge）\nM6  nats-server(hub)  127.0.0.1:4222\n      └─ edge hub：訂閱 twpl.edge.sync，合併後回傳</pre><p>停掉 M4 的上行閘道，leaf 就和指揮所斷線，但本地 NATS 與 SQLite 照常運作。</p>" },
      { h: "實際輸出：斷網前後（節錄）", b: "<pre class=\"cy plain\" data-raw>$ ssh m4 '… twpl.edge local --name m4-edge --sync'\n{\"online\": true, \"node\": \"m4-edge\", \"stock\": 1200, \"lots\": [\"LOT-SEAL-2611\"]}\n$ make -s edge-offline\n■ uplink 已停止\n$ ssh m4 '… --stock -30 --add-lot LOT-A-DEMO --sync'\n{\"online\": false, \"error\": \"NoRespondersError\", \"node\": \"m4-edge\", \"stock\": 1170, \"lots\": [\"LOT-A-DEMO\", \"LOT-SEAL-2611\"]}\n$ .venv/bin/python -m twpl.edge local --name m6-cp --stock -20 --add-lot LOT-B-DEMO --sync\n{\"online\": true, \"node\": \"m6-cp\", \"stock\": 1180, \"lots\": [\"LOT-B-DEMO\", \"LOT-SEAL-2611\"]}</pre>" },
      { h: "實際輸出：復聯後兩邊一致", b: "<pre class=\"cy plain\" data-raw>$ make -s edge-online && sleep 3\n✓ uplink 啟動（pid 51635）\nm4-edge  {\"online\": true, \"stock\": 1150, \"lots\": [\"LOT-A-DEMO\", \"LOT-B-DEMO\", \"LOT-SEAL-2611\"]}\nm6-cp    {\"online\": true, \"stock\": 1150, \"lots\": [\"LOT-A-DEMO\", \"LOT-B-DEMO\", \"LOT-SEAL-2611\"]}</pre>" },
      { h: "PN-Counter 為什麼不會遺失", b: "<p>每個節點只改自己那一格：M4 的 N 累計 30、指揮所的 N 累計 20。合併時對每個節點取<b>最大值</b>，所以重複同步多少次都不會多扣，先後順序也不影響。數值＝1200 −（30＋20）＝1150。<b>記的是「各自做了多少」，不是「現在剩多少」。</b></p>" },
      { h: "OR-Set 為什麼新增與刪除不衝突", b: "<p>每次新增都帶一個唯一標記。刪除時只把「當下看得到的標記」放進刪除集合。若 M4 刪掉某批號，同時指揮所又新增同一個批號，新增帶的是新標記，沒被刪到，合併後它仍在。<b>刪的是你看過的那一次，不是以後所有的新增。</b></p>" },
      { h: "踩過的坑：斷網演練的路徑要唯一", b: "<p>第一次演練時 M4 停掉閘道仍回報 <code>online: true</code>，因為 NATS 指揮所會把自己的直連位址廣播給 leaf。<code>nats-hub.conf</code> 的註解寫得很清楚：不告訴 leaf 直連位址，否則閘道一斷 leaf 會自動改走直連，斷網示範就失效。加上 <code>no_advertise: true</code> 之後，斷網才是真的斷網。</p>" },
      { h: "重跑示範", b: "<p><code>make edge-reset</code> 會清掉指揮所與 M4 的邊緣狀態，重新以油封庫存 1200 件、批號 LOT-SEAL-2611 起始，再重複上面的流程即可。</p>" }
    ],
    quiz: [
      { q: "M4 斷網時執行寫入，輸出 online: false 與 NoRespondersError，代表什麼？", o: ["資料寫入失敗並遺失", "本地照常寫入，只是無法同步到指揮所", "NATS 當機", "指揮所拒絕連線"], a: 1, w: "寫入先進本地 SQLite，stock 變 1170；同步失敗只影響合併，不影響記帳。" },
      { q: "PN-Counter 合併時，對每個節點的計數怎麼處理？", o: ["相加", "取最大值", "取最新時間戳", "取平均"], a: 1, w: "每個節點只增加自己的數字，取最大值就能避免重複同步多算。" },
      { q: "OR-Set 刪除某個批號時，刪的是什麼？", o: ["批號名稱的所有紀錄，包含未來新增", "只刪已經看過的新增標記", "整個集合", "最舊的一筆"], a: 1, w: "只刪看過的標記，所以另一邊同時新增的同名批號不會被誤刪。" },
      { q: "復聯後 M4 與指揮所的庫存分別是多少？", o: ["1170 與 1180", "1150 與 1150", "1200 與 1200", "1170 與 1150"], a: 1, w: "1200 − 30 − 20 = 1150，兩邊合併後完全一致，批號集合也一致。" },
      { q: "no_advertise: true 的作用是？", o: ["加快同步", "避免 leaf 在閘道斷線時改走直連，讓斷網演練成立", "加密流量", "關閉 JetStream"], a: 1, w: "不廣播直連位址，leaf 就只剩上行閘道這一條路，停掉閘道才是真的斷網。" }
    ],
    next: "EP08：用 make test 的 8 項，把從收料到斷網合併的整條急單流程從頭串一次，再看戰情儀表板與進階課預告。"
  },
  // ---------------------------------------------------------- EP8
  {
    no: 8, id: "u08", phase: 3, tier: "端到端｜整條流程串一次、看見進階課",
    title: "端到端：8 項驗收串起整條急單流程，並看見進階課的路線",
    hook: "從收料到斷網合併，8 個測試全過，才算平台真的能用。通過之後，下一步要往哪裡走？",
    tags: "make test、端到端、Grafana 戰情儀表板、模擬資料、進階課路線",
    status: "planned", estDur: "約 15 分", segWord: "小節",
    sections: [
      { t: 0, title: "一條線串起前七集" },
      { t: 105, title: "make test：8 項依序走一遍" },
      { t: 225, title: "收料、本體論、影響範圍與遮蔽" },
      { t: 335, title: "目的限制與急單模擬" },
      { t: 440, title: "AI 提案、人核准、寫回與稽核鏈" },
      { t: 545, title: "戰情儀表板：Grafana 四個面板" },
      { t: 645, title: "兩個延伸場景：軍隊指揮與臺灣政府" },
      { t: 745, title: "進階課路線與結語" }
    ],
    formula: "",
    code: `make test    # 8 項：收料 → 本體論 → 遮蔽 → 目的限制 → 模擬 → 核准寫回 → 稽核鏈 → 斷網合併
# Grafana 戰情儀表板：M6 的 23000 埠（PostgreSQL 資料源）
# 面板：動作申請狀態、最近稽核事件、稽核事件依動作分布、訂單狀態`,
    pre: [
      { q: "為什麼端到端測試比單項測試更重要？", a: "每個元件單獨通過，不代表串起來能用：權限、資料格式、時序都可能在交界處出錯。端到端測試用真實流程把交界處全部走過一遍，也是向別人證明平台可信的方式。" },
      { q: "如果要把這套東西用在軍隊或政府，最先要守的原則是什麼？", a: "示範階段只用模擬資料；所有會改變真實世界的行動一定要人工核准；斷網（DDIL）時要能照常運作；資料依密等與目的分區。本集的兩個場景都照這個原則設計。" },
      { q: "三台 Mac 的小系統要擴充，最先會遇到什麼瓶頸？", a: "資料量變大後的查詢效率與資料血緣追蹤、模型評測的客觀性，以及離線環境的部署與供應鏈驗證。這些正是進階課要處理的題目。" }
    ],
    terms: [
      { zh: "端到端測試", en: "End-to-End Test", c: ".venv/bin/python -m pytest -q tests", d: "從收料一路走到斷網合併的自動驗收，共 8 項，在 M6 執行。" },
      { zh: "戰情儀表板", en: "Dashboard (Grafana)", c: "http://127.0.0.1:23000", d: "用 PostgreSQL 資料源把動作、稽核、訂單畫成即時面板，給決策者一眼看全貌。" },
      { zh: "稽核雜湊鏈", en: "Hash-chained Audit Log", c: "GET /audit/verify", d: "每筆稽核都帶前一筆的雜湊，改任何一筆都會被驗出，指出被改的序號。" },
      { zh: "目的限制", en: "Purpose Limitation", c: "purpose=production_planning", d: "同一個人用不同目的讀同一份資料，結果可能不同；業務用「行銷」目的讀客戶會被擋。" },
      { zh: "斷網降級作業", en: "DDIL", c: "make edge-offline", d: "斷線、間歇、低頻寬的環境。系統要能本地照常運作，復聯後自動合併。" },
      { zh: "潔淨室原則", en: "Clean-room Principle", c: "", d: "把示範與開發環境和真實資料完全隔開，只用模擬資料，確認設計正確後再談真實部署。" },
      { zh: "氣隙部署", en: "Air-gapped Deployment", c: "k3s + Zarf", d: "不連外網的環境，靠離線打包的映像檔與套件部署，是進階課的主題之一。" }
    ],
    practice: {
      intro: "以下數字來自 make test 的輸出與急單模擬結果。",
      items: [
        { q: "make test 8 項共花 5.73 秒，平均每項約幾秒？（取到小數第 2 位）", a: 0.72, tol: 0.01, hint: "5.73 ÷ 8。" },
        { q: "急單的氟橡膠油封補料要 6 天，交期是第 4 天。即使現在下單，會晚幾天？", a: 2, tol: 0, hint: "6 − 4。" },
        { q: "急單缺料合計 1090 件（鋁棒 270＋油封 820），其中油封占幾 %？（取到小數第 1 位）", a: 75.2, tol: 0.1, hint: "820 ÷ 1090 × 100。" }
      ]
    },
    notes: [
      { h: "一句話記住", b: "平台可信的標準不是「每個元件都能跑」，而是<b>整條流程走完，而且 AI 越不了權、動不了稽核、斷網也不遺失</b>。" },
      { h: "make test 的 8 項對照", b: "<ol><li><code>test_ingest_and_ontology</code>：收料後重建本體論，物件 ≥ 19、錯誤 0</li><li><code>test_lakehouse_time_travel</code>：湖倉每次寫入都有快照</li><li><code>test_impact_and_object_level_masking</code>：技術員的影響範圍少了客戶</li><li><code>test_purpose_limitation</code>：業務以「行銷」目的讀客戶 → 403</li><li><code>test_rush_simulation_numbers</code>：油封缺 820、不準時</li><li><code>test_agent_cannot_approve_and_human_writeback</code>：AI 403、採購 403、生管 200、寫入佇列</li><li><code>test_audit_chain_detects_tamper</code>：改一個字，雜湊鏈抓得到</li><li><code>test_edge_offline_merge</code>：斷網記錄、復聯後兩邊一致</li></ol>" },
      { h: "實際輸出：make test", b: "<pre class=\"cy plain\" data-raw>$ .venv/bin/python -m pytest -q tests\n........                                                     [100%]\n8 passed in 5.73s</pre>" },
      { h: "Grafana 戰情儀表板（M6：23000 埠）", b: "<p>資料源是 PostgreSQL，四個面板：</p><ul><li><b>動作申請狀態</b>：PROPOSED、SIMULATED、WRITTEN_BACK、REJECTED 各幾筆</li><li><b>最近稽核事件</b>：誰、什麼時間、對哪個動作做了什麼</li><li><b>稽核事件依動作分布</b>：PROPOSE、APPROVE、REJECT 的比例</li><li><b>訂單狀態</b>：RUSH_PENDING、APPROVED 等</li></ul>" },
      { h: "兩個延伸場景（全部是模擬資料）", b: "<ul><li><b>軍隊指揮決策</b>：重點是 DDIL（斷網照常運作）、潔淨室原則（只用模擬資料）、所有行動一定要人工核准。這集只示範決策流程的結構，不涉及任何真實部隊或行動細節。</li><li><b>臺灣政府</b>：跨部會聯邦式資料（各部會資料留在原處，只共享查詢結果與權限）、防災調度的資源與人力調派。同樣只放模擬資料。</li></ul>" },
      { h: "進階課路線", b: "<ol><li>Apache Iceberg＋Trino：大量資料的湖倉查詢</li><li>資料血緣：每個數字從哪裡來、經過哪些轉換</li><li>LLM 評測：用固定題組客觀比較模型</li><li>k3s＋Zarf：離線環境的叢集與氣隙部署</li><li>SBOM 與數位簽署：供應鏈透明與可驗證</li><li>地理空間戰情圖：把物件放上真實地理資料（程式繪製，不用 AI 生成地圖）</li></ol>" },
      { h: "踩過的坑：端到端測試要能重跑", b: "<p>測試會改資料：核准會把訂單狀態改成 APPROVED、稽核測試會暫時改一筆紀錄。測試結尾一定要還原（訂單改回 <code>RUSH_PENDING</code>、稽核紀錄改回原文並再驗證一次），否則第二次跑會得到不同結果。<b>端到端測試的價值在於「隨時能重跑、結果一樣」。</b></p>" }
    ],
    quiz: [
      { q: "make test 的第 6 項（AI 不能核准、人核准後寫回）驗證了什麼？", o: ["模型的準確度", "AI 403、採購 403、生管 200，且寫入佇列", "Grafana 面板數量", "NATS 延遲"], a: 1, w: "它把前面幾集的權限與工作流一次驗證：只有有權限的人核准，動作才會寫回。" },
      { q: "稽核雜湊鏈測試怎麼證明「改了會被抓到」？", o: ["比對檔案大小", "暫時改一筆紀錄，驗證回報 ok: false 與序號，再還原", "重啟資料庫", "請稽核員人工比對"], a: 1, w: "測試先竄改一筆，確認驗證失敗並指出序號，再還原後驗證通過。" },
      { q: "本課兩個延伸場景（軍隊指揮、臺灣政府）使用什麼資料？", o: ["真實資料去識別化", "全部是模擬資料", "公開網路資料", "各部會實際資料"], a: 1, w: "只用模擬資料，且所有會改變真實世界的行動一律需要人工核准。" },
      { q: "進階課的「氣隙部署」主要用哪組工具？", o: ["Docker Hub 直接拉映像", "k3s＋Zarf 離線打包", "雲端託管服務", "手動複製檔案"], a: 1, w: "氣隙環境不連外網，靠 Zarf 離線打包映像與套件，搭配 k3s 部署。" },
      { q: "Grafana 戰情儀表板用什麼當資料源？", o: ["Neo4j", "PostgreSQL", "Qdrant", "NATS"], a: 1, w: "面板的資料（動作、稽核、訂單）都在 PostgreSQL，所以用它當資料源。" }
    ],
    next: "進階課預告：Iceberg＋Trino 大量資料查詢、資料血緣、LLM 評測、k3s＋Zarf 氣隙部署、SBOM 與數位簽署，以及地理空間戰情圖，把這套入門平台擴充到可上線的規模。"
  },
];
