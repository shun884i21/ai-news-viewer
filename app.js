// AIニュースビューア：news.json を表示。検索・お気に入り・読了スタンプは localStorage に保存。
const WD = ["日", "月", "火", "水", "木", "金", "土"];
const FAV_KEY = "ai-news-favs";
const READ_KEY = "ai-news-read";      // 読んだ記事のキー
const LOG_KEY = "ai-news-read-days";  // 1本以上読んだ日（端末の日付）
const COLORS = [
  { f: "#2f55c7", d: "#1f3d97", l: "#7393ee" },
  { f: "#e0487f", d: "#ad2c5d", l: "#f792b4" },
  { f: "#ff6b4a", d: "#cf4426", l: "#ffa28a" },
  { f: "#ffae2e", d: "#d97f00", l: "#ffd17c" },
  { f: "#35aee6", d: "#157fb4", l: "#92d8f6" },
];
const PAGE = 40; // 検索結果を一度に描く件数

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const color = (i) => COLORS[i % COLORS.length];

const load = (k) => { try { return new Set(JSON.parse(localStorage.getItem(k) || "[]")); } catch { return new Set(); } };
const save = (k, set) => { try { localStorage.setItem(k, JSON.stringify([...set])); } catch {} };

let DATA = { days: [] };
let query = "", favOnly = false, selectedDate = null, limit = PAGE;
const favs = load(FAV_KEY), reads = load(READ_KEY), log = load(LOG_KEY);

const itemKey = (date, it) => it.url || `${date}::${it.title}`;
const readCount = (day) => day.items.filter((it) => reads.has(itemKey(day.date, it))).length;
const isDone = (day) => day.items.length > 0 && readCount(day) === day.items.length;

const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function parts(iso) {
  const d = new Date(iso + "T00:00:00");
  return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), wd: WD[d.getDay()] };
}

// 今日（まだなら昨日）から遡って、続けて読んだ日数
function streak() {
  const d = new Date();
  if (!log.has(isoLocal(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (log.has(isoLocal(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

function minutes(day) {
  const chars = day.items.reduce((n, it) => n + (it.title || "").length + (it.summary || "").length, (day.outlook || "").length);
  return Math.max(1, Math.round(chars / 550));
}

const pips = (day) => day.items.map((it, i) =>
  `<i class="${i < readCount(day) ? "on" : ""}" style="--c:${color(i).f}"></i>`).join("");

const CHECK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>`;
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.4l-5.6 3 1.1-6.3L3 9.7l6.2-.9z"/></svg>`;

function itemCard(date, it, i, topic) {
  const key = itemKey(date, it), c = color(i), read = reads.has(key);
  const safe = /^https?:\/\//i.test(it.url || "");
  return `
    <article class="card${read ? " done" : ""}" data-key="${esc(key)}" style="--f:${c.f};--d:${c.d};--l:${c.l}">
      <div class="pic">${artSvg(topic)}
        <span class="src">${esc(it.source || "ニュース")}</span>
        <button class="star" aria-label="お気に入り" aria-pressed="${favs.has(key)}">${STAR}</button>
        <span class="stamp" aria-hidden="true">読了</span>
      </div>
      <div class="txt">
        <h3>${esc(it.title)}</h3>
        <p>${esc(it.summary)}</p>
        <div class="act">
          <button class="readb" aria-pressed="${read}">${CHECK}<span>${read ? "読みました" : "読んだ"}</span></button>
          ${safe ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">元記事を開く</a>` : ""}
        </div>
      </div>
    </article>`;
}

const LIGHTHOUSE = `<svg viewBox="0 0 350 210" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
  <defs><linearGradient id="beam"><stop offset="0" stop-color="#ffe9a0" stop-opacity="0"/><stop offset="1" stop-color="#ffe9a0"/></linearGradient></defs><path d="M246 60L0 8v100z" fill="url(#beam)"/>
  <path d="M130 210q30-52 120-54t100 40v14z" fill="#162a78"/>
  <path d="M228 78h40l12 92h-64z" fill="#fff"/><path d="M248 78h20l12 92h-32z" fill="#d8dcf0"/>
  <path d="M225 100h46l3 22h-52zM219 144h58l3 22h-64z" fill="#ff6b4a"/>
  <rect x="220" y="70" width="56" height="9" rx="3" fill="#1c2140"/><rect x="232" y="48" width="32" height="22" fill="#ffd84d"/><path d="M226 48l22-20 22 20z" fill="#ff6b4a"/>
</svg>`;

const currentDay = () => DATA.days.find((d) => d.date === selectedDate);

// 太陽・舟・進み具合の表示を、読んだ本数に合わせる
function updateProgress() {
  const day = currentDay();
  if (!day) return;
  const n = readCount(day), total = day.items.length, latest = day === DATA.days[0], run = streak();
  $("hero").style.setProperty("--p", total ? n / total : 0);
  $("pips").innerHTML = pips(day);
  $("pips").setAttribute("aria-label", `${total}本中${n}本読了`);
  const h = new Date().getHours();
  const p = parts(day.date);
  $("hello").textContent = `${p.wd}曜日　` + (!latest ? "この日のニュース"
    : run > 1 ? `${run}日続けて読んでいます`
    : h < 4 || h >= 18 ? "こんばんは" : h < 11 ? "おはようございます" : "こんにちは");
  $("heroDate").textContent = `${p.m}月${p.d}日`;
  $("status").textContent = n === 0 ? `${total}本、約${minutes(day)}分で読めます`
    : n < total ? `あと${total - n}本で快晴です` : `${total}本すべて読了です`;

  $("days").innerHTML = DATA.days.slice(0, 30).map((d) => {
    const q = parts(d.date);
    return `<button data-date="${esc(d.date)}" class="${isDone(d) ? "full" : ""}" ${d === day ? 'aria-current="date"' : ""} aria-label="${q.m}月${q.d}日 ${q.wd}曜 ${d.items.length}本中${readCount(d)}本読了">${q.wd}<b>${q.d}</b><span>${pips(d)}</span></button>`;
  }).join("");

  const goal = $("goal");
  if (goal) {
    const prev = DATA.days[DATA.days.indexOf(day) + 1];
    goal.innerHTML = `<b>${n < total ? `あと${total - n}本で読了です` : `${p.m}月${p.d}日、読了！`}</b>
      <p>${n < total ? "読み終えた記事の「読んだ」を押すと、スタンプがたまります。" : "おつかれさまでした。また次の朝に。"}</p>
      ${prev ? `<button class="big" data-date="${esc(prev.date)}">前の日のニュースを読む</button>` : ""}`;
  }
  $("foot").textContent = `${DATA.days.length}日分を収録${reads.size ? `・これまでに${reads.size}本読了` : ""}${DATA.updated ? `・最終更新 ${DATA.updated}` : ""}`;
}

function showDay() {
  if (!currentDay()) selectedDate = DATA.days[0].date;
  const day = currentDay(), topics = assignTopics(day.items);
  $("feed").innerHTML = `
    <div class="list today">${day.items.map((it, i) => itemCard(day.date, it, i, topics[i])).join("")}</div>
    ${day.outlook ? `<section class="outlook">${LIGHTHOUSE}<h2>今後の展望</h2><p>${esc(day.outlook)}</p></section>` : ""}
    ${day.note ? `<p class="note">${esc(day.note)}</p>` : ""}
    <section class="goal" id="goal"></section>`;
  $("jumpSel").value = selectedDate;
  updateProgress();
}

function showResults() {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = [];
  for (const day of DATA.days) for (const it of day.items) {
    if (favOnly && !favs.has(itemKey(day.date, it))) continue;
    const hay = `${it.title} ${it.summary} ${it.source}`.toLowerCase();
    if (terms.every((t) => hay.includes(t))) hits.push({ day, it });
  }
  if (!hits.length) {
    $("feed").innerHTML = `<p class="empty">${terms.length ? `「${esc(query)}」に一致するニュースはありません。` : "お気に入りはまだありません。記事の星を押すと、ここに集まります。"}</p>`;
  } else {
    let html = "", last = null;
    hits.slice(0, limit).forEach(({ day, it }, i) => {
      if (day !== last) {
        const p = parts(day.date);
        html += `${last ? "</div>" : ""}<h2 class="group">${p.y}年${p.m}月${p.d}日</h2><div class="list">`;
        last = day;
      }
      html += itemCard(day.date, it, i, rankTopics(it)[0] || "world");
    });
    html += "</div>";
    if (hits.length > limit) html += `<section class="goal"><button class="big" id="more">さらに表示（残り${hits.length - limit}件）</button></section>`;
    $("feed").innerHTML = html;
  }
  $("foot").textContent = `${hits.length}件`;
}

function render() {
  const filtering = !!query || favOnly;
  if (!DATA.days.length) {
    $("feed").innerHTML = `<p class="empty">まだニュースがありません。毎朝、最初の記事が入ります。</p>`;
    return;
  }
  $("home").hidden = filtering;
  $("pips").hidden = filtering;
  if (filtering) showResults(); else showDay();
}

function goTo(date) {
  selectedDate = date;
  showDay();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

let toastTimer;
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), 2600);
}

function confetti() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const box = document.createElement("div");
  box.className = "conf";
  box.innerHTML = Array.from({ length: 70 }, (_, i) =>
    `<i style="left:${Math.random() * 100}%;background:${color(i).f};animation-delay:${(Math.random() * 0.7).toFixed(2)}s;--x:${Math.round(Math.random() * 160 - 80)}px;--r:${Math.round(Math.random() * 1400 - 700)}deg"></i>`).join("");
  document.body.append(box);
  setTimeout(() => box.remove(), 3800);
}

function setRead(card, on) {
  const key = card.dataset.key;
  if (reads.has(key) === on) return;
  if (on) {
    reads.add(key);
    log.add(isoLocal(new Date()));
    save(LOG_KEY, log);
  } else reads.delete(key);
  save(READ_KEY, reads);
  card.classList.toggle("done", on);
  card.classList.toggle("now", on);
  const b = card.querySelector(".readb");
  b.setAttribute("aria-pressed", on);
  b.querySelector("span").textContent = on ? "読みました" : "読んだ";
  if ($("home").hidden) return;
  updateProgress();
  const day = currentDay();
  if (on && isDone(day)) { confetti(); toast(`${day.items.length}本読了！`); }
  else if (on) toast(`あと${day.items.length - readCount(day)}本`);
}

$("feed").addEventListener("click", (e) => {
  const go = e.target.closest("[data-date]");
  if (go) return goTo(go.dataset.date);
  if (e.target.closest("#more")) { limit += PAGE; return showResults(); }
  const card = e.target.closest(".card");
  if (!card) return;
  const star = e.target.closest(".star");
  if (star) {
    const key = card.dataset.key;
    if (favs.has(key)) favs.delete(key); else favs.add(key);
    save(FAV_KEY, favs);
    star.setAttribute("aria-pressed", favs.has(key));
    if (favOnly) showResults();
  } else if (e.target.closest(".readb")) setRead(card, !card.classList.contains("done"));
});
$("days").addEventListener("click", (e) => {
  const b = e.target.closest("[data-date]");
  if (b) { const x = $("days").scrollLeft; goTo(b.dataset.date); $("days").scrollLeft = x; }
});
$("jumpSel").addEventListener("change", (e) => goTo(e.target.value));

function setFind(open) {
  $("find").hidden = !open;
  $("findToggle").setAttribute("aria-expanded", open);
  if (open) $("search").focus();
  else if (query) { $("search").value = ""; query = ""; render(); }
}
$("findToggle").addEventListener("click", () => setFind($("find").hidden));
$("clearSearch").addEventListener("click", () => setFind(false));
$("search").addEventListener("keydown", (e) => { if (e.key === "Escape") setFind(false); });
let typing;
$("search").addEventListener("input", () => {
  clearTimeout(typing);
  typing = setTimeout(() => { query = $("search").value.trim(); limit = PAGE; render(); window.scrollTo(0, 0); }, 180);
});
$("favToggle").addEventListener("click", () => {
  favOnly = !favOnly;
  limit = PAGE;
  $("favToggle").setAttribute("aria-pressed", favOnly);
  render();
  window.scrollTo(0, 0);
});

$("rays").innerHTML = Array.from({ length: 16 }, (_, i) =>
  `<path d="M918 238l7-34 7 34z" transform="rotate(${i * 22.5} 925 322)"/>`).join("");

let lastLoad = 0;
function loadNews() {
  lastLoad = Date.now();
  return fetch("news.json?" + Date.now(), { cache: "no-store" })
    .then((r) => r.json())
    .then((data) => {
      const u = new Date(data.updatedAt || NaN);
      const updated = isNaN(u) ? "" : `${u.getMonth() + 1}/${u.getDate()} ${String(u.getHours()).padStart(2, "0")}:${String(u.getMinutes()).padStart(2, "0")}`;
      const before = DATA.days[0] && DATA.days[0].date, same = DATA.stamp && DATA.stamp === data.updatedAt;
      if (same) return; // 変化がなければ描き直さない（読んでいる位置を保つ）
      DATA = {
        stamp: data.updatedAt, updated,
        days: (data.days || []).map((d) => ({ ...d, items: d.items || [] })).sort((a, b) => (a.date < b.date ? 1 : -1)),
      };
      // 最新日を見ていた人には、新しい日が届いたらそちらを出す
      if (selectedDate === before) selectedDate = DATA.days[0] && DATA.days[0].date;
      $("jumpSel").innerHTML = DATA.days.map((d) => {
        const p = parts(d.date);
        return `<option value="${esc(d.date)}">${p.y}年${p.m}月${p.d}日（${p.wd}）</option>`;
      }).join("");
      render();
    })
    .catch(() => {
      if (!DATA.days.length) $("feed").innerHTML = `<p class="empty">ニュースを読み込めませんでした。電波のよい場所で開き直してください。</p>`;
    });
}
loadNews();

// アプリを再び開いた／オンライン復帰したら最新を取り直す（PWAで古い日付が残るのを防ぐ）
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && Date.now() - lastLoad > 60000) loadNews();
});
window.addEventListener("online", loadNews);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
