// ---------------- 分頁
const loaders = { blog: loadBlog, trip: loadTrip, map: loadMap, money: loadMoney, friends: loadFriends, calendar: loadCalendar };
let lastPage = "#blog";   // 行事曆的「← 回去」回到進來前的那一頁
async function show() {
  const name = location.hash.slice(1).split("/")[0];
  const page = (name in loaders) ? name : "blog";
  document.querySelectorAll(".page").forEach(s => s.hidden = s.id !== "page-" + page);
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.dataset.page === page));
  document.body.classList.toggle("full", page === "calendar");   // 行事曆整頁：收起標題和分頁列
  if (page === "calendar") $("sch-back").href = lastPage; else lastPage = location.hash || "#blog";
  try {
    const d = await get("data.json");
    version = encodeURIComponent(d.updated_at);
    $("intro").innerHTML = (d.intro || []).map(s => `<p>${esc(s)}</p>`).join("")
      + (d.mood ? `<p class="mood">「${esc(d.mood)}」</p>` : "")
      + `<p class="friends-link">${[
          d.threads_url ? `<a href="${esc(d.threads_url)}" target="_blank" rel="noopener">🧵 Threads @${esc(d.threads_url.split("@").pop())} ↗</a>` : "",
          (d.friends || []).length ? `<a href="#friends">👥 follower · ${d.friends.length} →</a>` : "",
        ].filter(Boolean).join(`<span class="sep">　·　</span>`)}</p>`;   // 手機上一個連結一行（.sep 收起來）
    $("intro").hidden = !(d.intro || []).length && !d.mood;
    $("testflag").hidden = !d.test;
    $("meta").textContent = `📍 現在在 ${d.where}${d.weather ? " · " + d.weather : ""} · 更新於 ${d.updated_at}（台灣時間，每小時更新）`;
    await loaders[page]();
  } catch (e) { $("meta").textContent = "讀不到資料：" + e; }
}
addEventListener("hashchange", show);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", show);
setInterval(() => { if (!location.hash.startsWith("#blog") && location.hash) show(); }, 10 * 60 * 1000);
show();
