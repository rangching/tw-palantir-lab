// 書稿頁：讀完標記與 Lab 步驟打勾，寫進入口網站的同一份進度（localStorage: twpl-portal）
(function () {
  const KEY = "twpl-portal";
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { S = {}; }
  S.read ||= {}; S.steps ||= {}; S.log ||= {};
  const today = () => new Date().toLocaleDateString("sv-SE");
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const gain = xp => { S.log[today()] = (S.log[today()] || 0) + xp; };
  const slug = document.body.dataset.slug;

  const btn = document.getElementById("markRead");
  const paint = () => {
    const on = !!S.read[slug];
    btn.classList.toggle("done", on);
    btn.textContent = on ? "已讀完 ✓（再按取消）" : "標記讀完 +20 XP";
  };
  btn.addEventListener("click", () => {
    if (S.read[slug]) { delete S.read[slug]; gain(-20); } else { S.read[slug] = today(); gain(20); }
    save(); paint();
  });
  paint();

  // Lab：每個 Step／Day 標題旁加「完成」勾選
  if (document.body.dataset.kind === "lab") {
    document.querySelectorAll("article h2").forEach(h => {
      const t = h.textContent.trim();
      if (!/^(Step|Day)\s*\d/.test(t)) return;
      const id = slug + "#" + t;
      const lab = document.createElement("label");
      lab.className = "stepchk";
      lab.innerHTML = `<input type="checkbox"> 完成 +15 XP`;
      const box = lab.querySelector("input");
      box.checked = !!S.steps[id];
      box.addEventListener("change", () => {
        if (box.checked) { S.steps[id] = today(); gain(15); } else { delete S.steps[id]; gain(-15); }
        save();
      });
      h.appendChild(lab);
    });
  }

  window.addEventListener("load", () => {
    if (window.renderMathInElement) renderMathInElement(document.querySelector("article"), {
      delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
      throwOnError: false
    });
  });
})();
