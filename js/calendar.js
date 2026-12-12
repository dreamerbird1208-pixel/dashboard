// ---------------- 📅 行事曆（不在分頁列上，從右上角的按鈕進來；整頁顯示）
// calendar.json：days = { "2026-12-10": [{time, icon, text, status}] }、today（他當地的今天）、trips（旅行的期間，標底色）
// 上面是月曆（每天用小圖示標有什麼），點一天，下面列出那天排了什麼。
let sch = null, schSel = "", schMonth = [2026, 0];
const schKey = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const schTrip = k => sch.trips.find(t => t.start <= k && k <= t.end);

async function loadCalendar() {
  sch = await get("calendar.json");
  if (!schSel) {   // 第一次進來：選今天
    schSel = sch.today;
    schMonth = [+schSel.slice(0, 4), +schSel.slice(5, 7) - 1];
  }
  renderSch();
}

function renderSch() {
  const [y, m] = schMonth;
  $("sch-title").textContent = `${y} 年 ${m + 1} 月`;
  const lead = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate();
  let html = "日一二三四五六".split("").map(w => `<div class="cal-w">${w}</div>`).join("") + "<div></div>".repeat(lead);
  for (let d = 1; d <= n; d++) {
    const k = schKey(y, m, d), items = sch.days[k] || [];
    const icons = [...new Set(items.map(i => i.icon))].slice(0, 4).join("");
    const cls = ["cal-d", "sch-d", k === schSel && "sel", k === sch.today && "today", schTrip(k) && "trip",
                 k < sch.today && "past"].filter(Boolean).join(" ");
    html += `<button class="${cls}" data-day="${k}" aria-label="${m + 1} 月 ${d} 日，${items.length} 件事">
      <span class="n">${d}</span><span class="ic">${icons}</span></button>`;
  }
  $("sch").innerHTML = html;
  $("sch").querySelectorAll("[data-day]").forEach(b => b.onclick = () => { schSel = b.dataset.day; renderSch(); });

  // 選的那一天：排了什麼
  const [yy, mm, dd] = schSel.split("-").map(Number);
  const week = "日一二三四五六"[new Date(yy, mm - 1, dd).getDay()];
  const trip = schTrip(schSel), items = sch.days[schSel] || [];
  const mark = s => s === "done" ? ` <span class="muted">✓</span>` : s === "cancelled" ? ` <span class="muted">（取消了）</span>` : "";
  $("sch-day").innerHTML = `<h3>${mm}/${dd}（${week}）${schSel === sch.today ? " · 今天" : ""}</h3>`
    + (trip ? `<div class="muted small">🧳 ${esc(trip.title)}</div>` : "")
    + (items.length
      ? `<ul class="sch-list">` + items.map(i => `<li class="${i.status}">
          <span class="t">${esc(i.time) || "整天"}</span><span class="i">${i.icon}</span>
          <span class="x">${esc(i.text)}${mark(i.status)}</span></li>`).join("") + "</ul>"
      : `<div class="empty">這天沒有排事情。</div>`);
}

function moveSch(step) {
  let [y, m] = schMonth; m += step;
  if (m < 0) { y--; m = 11; } else if (m > 11) { y++; m = 0; }
  schMonth = [y, m];
  const prefix = schKey(y, m, 1).slice(0, 8);
  schSel = sch.today.startsWith(prefix) ? sch.today : schKey(y, m, 1);
  renderSch();
}
$("sch-prev").onclick = () => moveSch(-1);
$("sch-next").onclick = () => moveSch(1);
