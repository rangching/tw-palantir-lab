#!/usr/bin/env python3
"""把 taiwan-palantir-book 的 Markdown 書稿轉成網站 book/*.html，並產生 data/book.js 目錄。

用法：python3 tools/build_book.py            # 在 site/ 底下執行
     python3 tools/build_book.py --scan     # 只做引文長度掃描
"""
import hashlib, html, json, re, shutil, sys
from pathlib import Path

import markdown

SITE = Path(__file__).resolve().parent.parent
BOOK = SITE.parent.parent / "taiwan-palantir-book"
OUT = SITE / "book"

# slug, 檔案, 所屬篇, 類型
DOCS = [
    ("pre", "00_前言與研究方法論.md", "common", "read"),
    ("ch01", "part1_common/ch01_技術系譜與2026實況.md", "common", "read"),
    ("ch02", "part1_common/ch02_五大核心平台架構原理.md", "common", "read"),
    ("ch03", "part1_common/ch03_本體論科學基礎與實作.md", "common", "read"),
    ("ch04", "part1_common/ch04_台灣自主開源技術底座.md", "common", "read"),
    ("ch05", "part1_common/ch05_隱私工程與倫理法規治理.md", "common", "read"),
    ("ch06", "part1_common/ch06_前線部署工程師與組織文化.md", "common", "read"),
    ("ch07", "part2_sme/ch07_中小企業微本體論架構.md", "sme", "read"),
    ("ch08", "part2_sme/ch08_中小企業五日實戰與四大場景.md", "sme", "read"),
    ("ch09", "part3_military/ch09_軟體定義戰爭與戰場啟示.md", "mil", "read"),
    ("ch10", "part3_military/ch10_台灣自主軍事指管架構.md", "mil", "read"),
    ("ch11", "part3_military/ch11_國防AI後勤與軍事倫理護欄.md", "mil", "read"),
    ("ch12", "part4_government/ch12_政府跨部會聯邦本體論.md", "gov", "read"),
    ("ch13", "part4_government/ch13_政府四大公共決策場景.md", "gov", "read"),
    ("ch14", "part4_government/ch14_政府採購數位主權與公民監督.md", "gov", "read"),
    ("ch15", "part5_roadmap/ch15_三年實施路線圖與檢核.md", "common", "read"),
    ("appA", "appendix/appendix_a_來源稽核與參考文獻.md", "common", "read"),
    ("appB", "appendix/appendix_b_開源架構參考設定範本.md", "common", "read"),
    ("lab01", "labs/lab01_共同篇_從零建置台灣版Palantir核心引擎.md", "common", "lab"),
    ("lab02", "labs/lab02_中小企業篇_五日實戰建置手冊.md", "sme", "lab"),
    ("lab03", "labs/lab03_軍隊指揮決策篇_DDIL邊緣指管與情資融合實作手冊.md", "mil", "lab"),
    ("lab04", "labs/lab04_臺灣政府篇_跨部會聯邦本體論與反詐防災實作手冊.md", "gov", "lab"),
]
FILE2SLUG = {Path(f).name: s for s, f, _, _ in DOCS}

LONG_EN = re.compile(r"(?:[A-Za-z][A-Za-z'’,;:\-]*\s+){30,}[A-Za-z]+")


def short_title(md: str) -> str:
    t = re.search(r"^# (.+)$", md, re.M).group(1).strip()
    t = re.sub(r"^第\s*\d+\s*章[：:\s]*", "", t)
    return t


def protect_math(md: str):
    keep = []

    def put(m):
        keep.append(m.group(0))
        return f"{len(keep) - 1}"

    md = re.sub(r"\$\$.+?\$\$", put, md, flags=re.S)
    md = re.sub(r"(?<![\\\w$])\$(?!\s)[^$\n]+?(?<!\s)\$(?!\w)", put, md)
    return md, keep


def fix_links(md: str) -> str:
    def rep(m):
        url = m.group(2)
        name = Path(url.split("#")[0]).name
        if name in FILE2SLUG:
            return f"[{m.group(1)}]({FILE2SLUG[name]}.html)"
        if "starter-kit" in url:
            rel = url.split("starter-kit", 1)[1].lstrip("/")
            return f"[{m.group(1)}](../kit/{rel})"
        if url.startswith("file://") or url.startswith("/Users/"):
            return m.group(1)
        return m.group(0)

    return re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", rep, md)


def to_html(md: str) -> str:
    md = fix_links(md)
    md, keep = protect_math(md)
    md = re.sub(r"```mermaid\n(.+?)```", lambda m: "\n<pre class=\"mermaid\">" + html.escape(m.group(1)) + "</pre>\n", md, flags=re.S)
    body = markdown.markdown(md, extensions=["fenced_code", "tables", "toc", "sane_lists"],
                             extension_configs={"toc": {"slugify": lambda v, s: "s-" + hashlib.md5(v.encode()).hexdigest()[:8]}})
    body = re.sub("(\\d+)", lambda m: html.escape(keep[int(m.group(1))]), body)
    # 書稿用「第 N 章」，網站顯示改為 Ch N（觀眾可見文字不用「章」）
    body = re.sub(r"第\s*(\d+)\s*章", lambda m: f"Ch{int(m.group(1)):02d}", body)
    body = body.replace("本章", "本篇")
    return body


PAGE = """<!DOCTYPE html>
<html lang="zh-Hant-TW"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}｜台灣版 Palantir 自學地圖</title>
<link rel="stylesheet" href="book.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
</head><body data-slug="{slug}" data-kind="{kind}">
<header class="bh"><a class="back" href="../index.html#/track/{track}">← 回到{trackName}</a><span class="bt">{code}</span></header>
<main class="doc">
<aside class="toc"><div class="toch">本篇段落</div>{toc}<button id="markRead" class="primary">標記讀完 +20 XP</button></aside>
<article>{body}</article>
</main>
<footer class="bf">《打造台灣版 Palantir》書稿 · 潔淨室公開資料整理 · 進度只存在這台裝置</footer>
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>
<script type="module">
import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
mermaid.initialize({{ startOnLoad: true, theme: "dark", securityLevel: "strict" }});
</script>
<script src="book.js"></script>
</body></html>
"""

TRACK_NAME = {"common": "共同篇", "sme": "中小企業篇", "mil": "軍隊指揮決策篇", "gov": "臺灣政府篇"}


def scan(md: str, slug: str):
    hits = [m.group(0) for m in LONG_EN.finditer(md) if "http" not in m.group(0)]
    for h in hits:
        print(f"  ⚠ {slug}: 長英文段落 {len(h.split())} 字：{h[:80]}…")
    return len(hits)


def main():
    only_scan = "--scan" in sys.argv
    OUT.mkdir(exist_ok=True)
    index, warn = [], 0
    for slug, f, track, kind in DOCS:
        md = (BOOK / f).read_text(encoding="utf-8")
        warn += scan(md, slug)
        if only_scan:
            continue
        title = short_title(md)
        heads = [h.strip() for h in re.findall(r"^## (.+)$", md, re.M)]
        steps = [h for h in heads if re.match(r"(Step|Day)\s*\d", h)] if kind == "lab" else []
        body = to_html(md)
        toc_items = re.findall(r'<h2 id="([^"]+)">(.+?)</h2>', body)
        toc = "<ol>" + "".join(f'<li><a href="#{i}">{re.sub("<[^>]+>", "", t)}</a></li>' for i, t in toc_items) + "</ol>"
        code = slug.upper() if slug.startswith(("ch", "lab")) else {"pre": "前言", "appA": "附錄 A", "appB": "附錄 B"}[slug]
        code = code.replace("CH", "Ch").replace("LAB", "Lab ")
        (OUT / f"{slug}.html").write_text(PAGE.format(title=html.escape(title), slug=slug, kind=kind, track=track,
                                                      trackName=TRACK_NAME[track], code=code, toc=toc, body=body),
                                          encoding="utf-8")
        words = len(re.sub(r"\s", "", md))
        index.append({"id": slug, "code": code, "title": title, "track": track, "kind": kind,
                      "minutes": max(5, round(words / 450)), "steps": steps})
    if not only_scan:
        (SITE / "data" / "book.js").write_text("window.BOOK = " + json.dumps(index, ensure_ascii=False, indent=1) + ";\n",
                                               encoding="utf-8")
        kit_src, kit_dst = BOOK / "starter-kit", SITE / "kit"
        if kit_dst.exists():
            shutil.rmtree(kit_dst)
        shutil.copytree(kit_src, kit_dst, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
        print(f"✓ {len(index)} 份文件 → {OUT}；data/book.js；kit/")
    print(f"長英文段落警告：{warn}")


if __name__ == "__main__":
    main()
