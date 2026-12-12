// 課程地圖：入門（影片＋實作，intro/ 子站）、進階、專案高階（大綱，之後擴充）
window.COURSES = [
  {
    id: "intro", name: "入門實作課", status: "building", href: "intro/index.html",
    desc: "8 集、每集約 15 分鐘，一步一步在三台 Mac 上做出可以運作的決策平台。",
    units: [
      { no: 1, id: "u01", title: "台灣版 Palantir 是什麼：三機平台藍圖", out: "三台機器環境就緒，一行指令起停整個平台", flow: [] },
      { no: 2, id: "u02", title: "資料接入與 Lakehouse", out: "n8n 收模擬 ERP 資料，落地成有版本的資料表", flow: ["f1", "f2"] },
      { no: 3, id: "u03", title: "本體論建模", out: "訂單、BOM、庫存、機台成為物件，在 Neo4j 查影響範圍", flow: ["f3"] },
      { no: 4, id: "u04", title: "權限與稽核", out: "Keycloak 登入、OPA 依目的授權、雜湊鏈驗出竄改", flow: ["f4"] },
      { no: 5, id: "u05", title: "主權 AI：地端模型查本體論", out: "M5 的地端模型透過 MCP 查資料並附上來源", flow: ["f5"] },
      { no: 6, id: "u06", title: "決策寫回與人工核准", out: "急單模擬 → 生管核准 → 工作流寫回", flow: ["f6"] },
      { no: 7, id: "u07", title: "邊緣節點與斷網同步", out: "拔掉 M4 網路照常記錄，復聯後自動合併", flow: ["f7"] },
      { no: 8, id: "u08", title: "端到端：一張急單走完整個平台", out: "從收料到儀表板全流程，並預告三大場景", flow: ["f8"] }
    ]
  },
  {
    id: "advanced", name: "進階課", status: "building", href: "advanced/index.html",
    desc: "把入門平台推到正式環境的規模、安全與品質（8 單元 × 約 20 分）。",
    units: [
      { no: 1, id: "u01", title: "Iceberg＋Trino：從單機到資料湖規模" },
      { no: 2, id: "u02", title: "資料血緣與資料品質閘門" },
      { no: 3, id: "u03", title: "LLM 評測與模型替換流程" },
      { no: 4, id: "u04", title: "SBOM、簽章與供應鏈稽核" },
      { no: 5, id: "u05", title: "k3s＋Zarf：氣隙環境部署" },
      { no: 6, id: "u06", title: "地理空間戰情圖" },
      { no: 7, id: "u07", title: "差分隱私與 PSI 實作" },
      { no: 8, id: "u08", title: "多源情資融合演算法" }
    ]
  },
  {
    id: "project", name: "專案高階課", status: "planned",
    desc: "以完整專案交付為目標，含需求訪談、架構決策紀錄與驗收。",
    units: [
      { no: 1, track: "sme", title: "精密加工廠缺料戰情室" },
      { no: 2, track: "mil", title: "DDIL 指管演練（全模擬資料）" },
      { no: 3, track: "gov", title: "跨部會複合天災調度" },
      { no: 4, track: "gov", title: "TW-FedStart 合規部署" }
    ]
  }
];
