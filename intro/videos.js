// ============================================================
//  影片連結（由 site_writeback.py 自動回寫，也可以手動改）
//  youtube ：影片 ID 或網址      short  ：直式重點版（Shorts）ID
//  duration：片長 "6:35"          sections：各小節開始秒數（數量＝小節數），null 用 content.js 預估
//  noVoice ：無旁白版 ID          mp4    ：自架 MP4（沒有 YouTube 時才用）
// ============================================================

window.SERIES_PLAYLIST = "https://www.youtube.com/playlist?list=PLTOe2xKIwKAo"; // 系列播放清單網址（公開或不公開後才填）
window.SERIES_TRAILER = "";  // 系列前導片 ID（延續型系列）

window.VIDEO_LINKS = {
  u01: { youtube: "cPhFuG8t30I", mp4: "", duration: "15:23", sections: [0, 96.4, 212, 331.1, 451.9, 579.2, 696.2, 818.6], noVoice: "", short: "" },
  u02: { youtube: "ecIm1xhrg2c", mp4: "", duration: "15:24", sections: [0, 96.2, 215.7, 337.7, 453.2, 576.2, 688, 808.1], noVoice: "", short: "" },
  u03: { youtube: "NKtGjpv3lvY", mp4: "", duration: "15:30", sections: [0, 97.2, 213.7, 329.7, 441.6, 572.1, 690, 808.7], noVoice: "", short: "" },
  u04: { youtube: "r-2foxNYS-I", mp4: "", duration: "15:30", sections: [0, 100, 208.3, 332.9, 441.5, 567.5, 685.5, 809.3], noVoice: "", short: "" },
  u05: { youtube: "co8UysQnXaI", mp4: "", duration: "15:21", sections: [0, 95.7, 201.1, 319.5, 426, 538.3, 651.7, 748.9], noVoice: "", short: "" },
  u06: { youtube: "iCMmdxMnwAc", mp4: "", duration: "15:18", sections: [0, 99.8, 218.3, 331.8, 433.4, 538.5, 642.9, 741.3], noVoice: "", short: "" },
  u07: { youtube: "rFBjw01uFII", mp4: "", duration: "14:48", sections: [0, 103.5, 209, 314.6, 416.1, 530.6, 640.8, 743.5], noVoice: "", short: "" },
  u08: { youtube: "76h5wL7RlBs", mp4: "", duration: "14:48", sections: [0, 105.5, 222.5, 332.7, 437.8, 548.3, 647.1, 749.8], noVoice: "", short: "" }
};
