{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const S = store.s, DISCORD = "https://discord.gg/E8VNx3xKAH";
const money = (n, c) => c == "VB" ? n.toLocaleString("en") + " V-Bucks" : (n % 1 ? n.toFixed(2) : n) + "€";
const day = d => new Date(d + (d.length < 11 ? "T12:00" : "")).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
let toastT; const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600) };
const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); toast(m) } catch { toast("Copying is blocked here: " + t) } };

/* ---------- wood, drawn once, used everywhere ---------- */
const wood = document.createElement("canvas"); wood.width = wood.height = 256;
{ const c = wood.getContext("2d"); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let x = 0; x < 256; x += 32) { const l = 46 + r() * 13; c.fillStyle = `hsl(${30 + r() * 5} 40% ${l}%)`; c.fillRect(x, 0, 32, 256);
    for (let i = 0; i < 9; i++) { c.strokeStyle = `hsl(28 42% ${l - 6 - r() * 9}% / .55)`; c.lineWidth = .8 + r() * 1.6; const a = x + r() * 32; c.beginPath(); c.moveTo(a, 0); c.bezierCurveTo(a + r() * 8 - 4, 80, a + r() * 8 - 4, 170, a, 256); c.stroke() }
    c.fillStyle = "rgb(45 24 6/.75)"; c.fillRect(x, 0, 2.5, 256); c.fillStyle = "rgb(255 235 200/.16)"; c.fillRect(x + 2.5, 0, 2, 256) } }
const wall = document.createElement("canvas"); wall.width = wall.height = 256;
{ const c = wall.getContext("2d"); c.drawImage(wood, 0, 0);
  const log = (x, y, w, h) => { const g = w > h ? c.createLinearGradient(0, y, 0, y + h) : c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#F0D3A0"); g.addColorStop(.45, "#D3A96C"); g.addColorStop(1, "#8A6033"); c.fillStyle = "rgb(35 18 4/.45)"; c.fillRect(x + 3, y + 6, w, h); c.fillStyle = g; c.fillRect(x, y, w, h) };
  log(0, 118, 256, 18); log(0, 0, 18, 256); log(238, 0, 18, 256); log(0, 0, 256, 18); log(0, 238, 256, 18) }

/* ---------- canvases ---------- */
const B = $("#builds"), bx = B.getContext("2d"); let vw, vh;
const size = () => { const d = Math.min(devicePixelRatio || 1, 2); vw = innerWidth; vh = innerHeight; B.width = vw * d; B.height = vh * d; bx.setTransform(d, 0, 0, d, 0, 0); drawBuilds() };
const shards = (list, x, y, s, vy = 0) => { for (let i = 0; i < 4; i++) list.push({ x: x + s * (i + .5) / 4, y: y + s / 2, w: s / 4, h: s * (.7 + Math.random() * .3), i, vx: (i - 1.5) * 90 + (Math.random() - .5) * 160, vy: vy - 120 - Math.random() * 200, r: 0, vr: (Math.random() - .5) * 7, t: 0 }) };
const drawShards = (c, list, dt) => { for (const p of list) { p.t += dt; p.vy += 2300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; c.save(); c.globalAlpha = Math.max(0, 1 - p.t * 1.7); c.translate(p.x, p.y); c.rotate(p.r); c.drawImage(wood, p.i * 64, 0, 64, 256, -p.w / 2, -p.h / 2, p.w, p.h); c.restore() } return list.filter(p => p.t < .58) };

/* ---------- build and break ---------- */
let builds = [], chips = [], nums = [], bRun = 0, bLast;
const cell = () => vw < 821 ? 92 : 148;
function drawBuilds() {
  bx.clearRect(0, 0, vw, vh);
  const now = performance.now();
  for (const b of builds) { const k = calm ? 1 : Math.min(1, (now - b.t) / 130), s = b.s * (1.25 - .25 * k); bx.save(); bx.globalAlpha = .35 + .65 * k; bx.translate(b.x + b.s / 2, b.y + b.s / 2); bx.drawImage(wall, -s / 2, -s / 2, s, s);
    if (b.hit) { bx.strokeStyle = "#2B1503"; bx.lineWidth = 4; bx.beginPath(); bx.moveTo(-s * .3, -s * .32); bx.lineTo(-s * .05, -s * .06); bx.lineTo(-s * .16, s * .12); bx.lineTo(s * .2, s * .33); bx.moveTo(-s * .05, -s * .06); bx.lineTo(s * .27, -s * .22); bx.stroke() } bx.restore() }
}
function tickBuilds(now) {
  const dt = Math.min(.04, (now - (bLast || now)) / 1000); bLast = now; drawBuilds(); chips = drawShards(bx, chips, dt);
  nums = nums.filter(n => (n.t += dt) < .7); for (const n of nums) { bx.globalAlpha = 1 - n.t / .7; bx.font = "italic 850 34px Archivo"; bx.textAlign = "center"; bx.lineWidth = 6; bx.strokeStyle = "#101426"; bx.fillStyle = "#fff"; bx.strokeText(n.v, n.x, n.y - n.t * 90); bx.fillText(n.v, n.x, n.y - n.t * 90); bx.globalAlpha = 1 }
  if (chips.length || nums.length || builds.some(b => now - b.t < 150)) requestAnimationFrame(tickBuilds); else { bRun = 0; bLast = 0; drawBuilds() }
}
const wake = () => { if (!bRun) { bRun = 1; bLast = 0; requestAnimationFrame(tickBuilds) } };
$("#s-map").addEventListener("click", e => {
  if (e.target.closest(".left")) return;
  const s = cell(), x = Math.floor(e.clientX / s) * s, y = Math.floor(e.clientY / s) * s, b = builds.find(b => b.x == x && b.y == y);
  if (!b) builds.push({ x, y, s, t: performance.now(), hit: 0 });
  else { const v = 70 + Math.floor(Math.random() * 40); nums.push({ v, x: e.clientX, y: e.clientY, t: 0 }); if (b.hit++) { builds = builds.filter(q => q != b); if (!calm) shards(chips, x, y, s) } }
  wake();
});
const clearBuilds = () => { if (!calm) builds.forEach(b => shards(chips, b.x, b.y, b.s)); builds = []; wake() };

/* ---------- 45 second reset, like in the map ---------- */
const t0 = Date.now(); let last = 45;
setInterval(() => { const n = 45 - Math.floor((Date.now() - t0) / 1000) % 45; if (n == last) return; if (n > last) clearBuilds(); last = n; $("#clock").textContent = "0:" + String(n).padStart(2, "0"); $(".reset").classList.toggle("low", n <= 5) }, 250);

/* ---------- slots: the camera pans through one arena, the panels follow in reading order ---------- */
const SLOTS = ["map", "ignite", "rewards", "wallet", "join"]; let cur = "";
const enter = (id, dir) => { if (calm) return; const sc = $("#s-" + id); let i = 0;
  for (const box of sc.children) for (const el of box.matches(".left,.right") ? box.children : [box]) el.animate([{ transform: `translateX(${dir * 90}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 480, delay: 190 + Math.min(i++, 8) * 38, easing: "cubic-bezier(.15,.8,.2,1)", fill: "backwards" }) };
const show = id => {
  const from = SLOTS.indexOf(cur), to = SLOTS.indexOf(id == "team" ? "wallet" : id);
  $$("#stage .scene").forEach(s => s.hidden = s.id != "s-" + id); $("#s-" + id).scrollTop = 0; cur = id;
  document.body.dataset.page = id; $("#world").style.transform = `translateX(${-100 * to}vw)`;
  $$(".bar a").forEach(a => a.hash == "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  B.style.display = id == "map" ? "" : "none"; const v = $("#vid"); if (id == "map" && !calm) v.play().catch(() => {}); else v.pause();
  if (id == "wallet") drawWallet(); if (id == "team") drawTeam(); if (from >= 0) enter(id, to < from ? -1 : 1);
};
const route = () => { let id = location.hash.slice(1); if (id == "team" ? !S.me?.is_team : !SLOTS.includes(id)) id = id == "team" ? "wallet" : "map"; if (id != cur) show(id) };
addEventListener("hashchange", route);
const step = d => { const i = SLOTS.indexOf(cur) + d; if (i >= 0 && i < SLOTS.length) location.hash = SLOTS[i] };
const free = e => !$("#dlg").open && !e.target.closest?.("input,select,textarea");
addEventListener("keydown", e => { if (e.ctrlKey || e.metaKey || e.altKey || !free(e)) return; if (e.key >= "1" && e.key <= "5") location.hash = SLOTS[e.key - 1]; if (!e.target.closest("[role=radiogroup]")) { if (e.key == "ArrowRight") step(1); if (e.key == "ArrowLeft") step(-1) } });
let wheelT = 0; addEventListener("wheel", e => { if (!free(e) || e.ctrlKey) return; const s = $("#s-" + cur), d = e.deltaY; if (Math.abs(d) < 12) return;
  if (s.scrollHeight > s.clientHeight + 4 && (d > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 4 : s.scrollTop > 4)) { wheelT = Date.now(); return }
  if (Date.now() - wheelT < 850) return; wheelT = Date.now(); step(Math.sign(d)) }, { passive: true });
let tx, ty; addEventListener("touchstart", e => { tx = e.target.closest("input,dialog") ? null : e.touches[0].clientX; ty = e.touches[0].clientY }, { passive: true });
addEventListener("touchend", e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) step(dx < 0 ? 1 : -1) }, { passive: true });

/* ---------- program ---------- */
const strips = $$("#strips button"), pickStrip = b => strips.forEach(x => { x.classList.toggle("on", x == b); x.setAttribute("aria-expanded", x == b) });
strips.forEach(b => { b.addEventListener("click", () => pickStrip(b)); b.addEventListener("focus", () => pickStrip(b)); if (matchMedia("(hover:hover)").matches) b.addEventListener("pointerenter", () => pickStrip(b)) }); pickStrip(strips[0]);

/* ---------- rewards ---------- */
const LV = [["V-Bucks", "to start", 100], ["10", "players", 50], ["25", "players", 55], ["50", "players", 60], ["100", "players", 65], ["250", "players", 70], ["500", "players", 75]];
let lvl = 4;
$("#tower").innerHTML = LV.map((l, i) => `<button type="button" role="radio" data-l="${i}"><b>${l[0]}<small>${l[1]}</small></b><span>${l[2]}% to players</span></button>`).join("");
const placeOf = v => Math.max(1, Math.round(Math.pow(1000, v / 1000)));
function calc() {
  const p = placeOf(+$("#place").value), k = +$("[name=reg]:checked").value, t = tierOf(p, k), o = $("#pay"), ab = $("#amount");
  $("#placeN").textContent = "#" + p; $("#place").setAttribute("aria-valuetext", "Place " + p);
  o.className = t < 0 ? "no" : lvl ? "" : "vb"; ab.textContent = t < 0 ? "Not yet" : lvl ? REW[lvl][t] + "€" : REW[0][t];
  const cut = TIERS.map(n => Math.floor(n / k)), val = i => lvl ? REW[lvl][i] + "€" : REW[0][i];
  $("#why").innerHTML = t < 0 ? `Rewards start at Top ${cut[0]}` : `${lvl ? "" : "V-Bucks "}for Top ${cut[t]}${cut[t + 1] ? `<small>Top ${cut[t + 1]}: ${val(t + 1)}</small>` : ""}`;
  $("#ticks").innerHTML = cut.map((n, i) => `<i style="--f:${(Math.log(n) / Math.log(1000)).toFixed(3)}" class="${i == t ? "on" : ""}">${n}</i>`).join("");
  const kc = lvl ? "EUR" : "VB"; $("#goals").innerHTML = GOALS.map(g => `<li><b>${g[0].toLocaleString("en")} kills</b><span>up to ${money(cents(g[1] * pointAt(lvl)), kc)}</span></li>`).join("");
  $$("#tower button").forEach((b, i) => { b.setAttribute("aria-checked", i == lvl); b.tabIndex = i == lvl ? 0 : -1 });
}
$("#place").addEventListener("input", calc); $$("[name=reg]").forEach(r => r.addEventListener("change", calc));
$("#tower").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { lvl = +b.dataset.l; calc() } });
$("#tower").addEventListener("keydown", e => { const d = { ArrowUp: -1, ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); lvl = Math.min(6, Math.max(0, lvl + d)); calc(); $(`[data-l="${lvl}"]`).focus() } });

/* ---------- wallet ---------- */
const open = html => { $("#dlgBody").innerHTML = html; $("#dlg").showModal() };
$("#dlgX").onclick = () => $("#dlg").close();
$("#dlg").addEventListener("click", e => { if (e.target == $("#dlg")) $("#dlg").close() });
const run = async (f, done, err) => { try { await f(); if (done) toast(done); sync(); return true } catch (x) { if (err) err.textContent = x.message; else toast(x.message); return false } };
const cash = () => S.level === 0 ? "VB" : "EUR";
const STAT = { unchecked: "Proof comes in the call", paid: "Paid", declined: "Not confirmed" };
const isFree = x => isMine(x) && x.status == "unchecked" && !x.payout_id;
const curOf = () => S.claims.some(x => isFree(x) && x.currency == "EUR") ? "EUR" : S.claims.some(x => isFree(x) && x.currency == "VB") ? "VB" : cash();
const sumOf = (c, kinds) => S.claims.filter(x => isFree(x) && x.currency == c && kinds.includes(x.kind)).reduce((a, x) => cents(a + x.amount), 0);
const when = d => { const m = Math.max(0, Math.round((new Date(d) - Date.now()) / 6e4)), h = Math.floor(m / 60); return !m ? "now" : h >= 48 ? `in ${Math.floor(h / 24)} days` : h ? `in ${h} h ${m % 60} min` : `in ${m} min` };
const longDay = d => new Date(d).toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const COIN = '<svg viewBox="0 0 24 24"><path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm5 7-2 1c-1-2-5-2-5 1h4v2h-4v1h4v2h-4c0 3 4 3 5 1l2 1c-2 4-9 4-10-2H5v-2h2v-1H5v-2h2c1-6 8-6 10-2z"/></svg>', PLUS = '<svg viewBox="0 0 24 24"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/></svg>';
let known = null;
function sync() {
  $("#who").textContent = S.me ? "Log out" : "Log in";
  if (S.level != null && S.live) $("#now").innerHTML = S.level ? `<b>Level ${S.level} is live.</b> Rewards are paid in euros.` : "<b>Phase 1 is live.</b> Rewards are paid in V-Bucks.";
  if (cur == "wallet") drawWallet(); if (cur == "team") drawTeam();
}
function drawWallet() {
  const el = $("#s-wallet"), killsOn = S.killsOpen && S.level != null;
  if (!S.me) { known = null; el.innerHTML = `<div class="left"><h2>Your rewards wait here.</h2><p>Add your weekly map kills or your cup placement. From ${MIN.EUR}€ you can request a payout. You show your proof in a short Discord call, then you get paid from what the map has earned.</p><button type="button" class="btn gold" data-a="login">${S.live ? "Log in with Discord" : "Open the example wallet"}</button></div>
    <div class="right"><h3>Two ways to fill it</h3><div class="pick"><button type="button" class="kills" data-a="login"><b>Map kills</b><span>From 250 kills in one week</span></button><button type="button" class="cup" data-a="login"><b>Cup placement</b><span>Your place in a Cash Cup or FNCS</span></button></div></div>`; return }
  const cs = S.claims.filter(isMine), op = S.payouts.find(p => isMine(p) && p.status == "requested"), c = curOf(), k = sumOf(c, ["kills"]), u = sumOf(c, ["cup"]), sum = cents(k + u), need = MIN[c], left = cents(need - sum), inCall = op ? cs.filter(x => x.payout_id == op.id) : [];
  el.innerHTML = `<div class="left"><p class="who-row">${esc(S.me.epic_name || S.me.discord_name)}</p><p class="sum">${c == "VB" ? sum.toLocaleString("en") + " <small>V-Bucks</small>" : money(sum, c)}</p><div class="fill"><i style="width:${Math.min(100, sum / need * 100)}%"></i></div>
     <p>${op ? "You can request again after your call." : left > 0 ? money(left, c) + " until you can request a payout." : "Ready. You can request a payout."}</p>
     <div class="acts"><button type="button" class="btn gold" data-a="payout" ${left > 0 || op ? "disabled" : ""}>${COIN}Request payout</button><button type="button" class="btn navy" data-a="add" ${S.level == null ? "disabled" : ""}>${PLUS}Add result</button></div>
     ${S.level == null ? "<p class='fine'>Results open when Phase 1 starts. First the map has to earn.</p>" : S.live ? "" : "<p class='fine'>Example wallet. Names and amounts are made up and nothing is saved.</p>"}${S.me.is_team ? `<a class="link" href="#team" style="display:inline-flex;align-items:center">Open the team view</a>` : ""}</div>
   <div class="right">${op ? `<div class="ticket"><div><h2>${money(inCall.reduce((a, x) => cents(a + x.amount), 0), op.currency)}, ${when(op.call_at)}</h2><p><b>${longDay(op.call_at)}</b> on Discord. Share your screen and have this open:</p><ul><li>Fortnite, with your IGT name visible</li><li>Your social profiles, if you have any</li>${inCall.some(x => x.kind == "kills") ? "<li>Your screenshots of the Pocket Fights stats, one for each week</li>" : ""}${inCall.some(x => x.kind == "cup") ? "<li>The leaderboard of each cup</li><li>Your screenshot of the Pocket Fights stats, 30 eliminations in the week of the cup</li>" : ""}${op.minor ? "<li>A parent next to you</li>" : ""}</ul><div class="acts"><a class="link" style="display:inline-flex;align-items:center" href="${DISCORD}" target="_blank" rel="noopener">Open Discord</a><button type="button" class="link" data-a="cancel" data-id="${op.id}">Cancel request</button></div></div><div class="stub"><img src="assets/igt.png" alt=""><b>${esc(op.code)}</b></div></div>`
     : `<div class="pick"><button type="button" class="kills" data-a="add" data-kind="kills" ${killsOn ? "" : "disabled"}><em>${money(k, c)}</em><b>Map kills</b><span>${killsOn ? "Add this week's kills" : "Not open yet"}</span></button><button type="button" class="cup" data-a="add" data-kind="cup" ${S.level == null ? "disabled" : ""}><em>${money(u, c)}</em><b>Cup placement</b><span>Add a Cash Cup or FNCS</span></button></div>`}
     ${cs.length ? `<ul class="rows">${cs.slice(0, op ? 4 : 5).map(x => `<li class="${x.status == "unchecked" ? "" : "off"} ${known && !known.has(x.id) ? "new" : ""}"><img src="assets/${x.kind == "kills" ? "kill" : "cup"}.jpg" alt=""><b>${esc(nameOf(x))}<small>${day(x.cup_date)}${x.kind == "cup" ? ", " + (x.region == "NAC" ? "NA Central" : x.region == "Other" ? "other region" : "Europe") : ""}. ${x.payout_id && x.status == "unchecked" ? "In your call" : STAT[x.status]}</small></b><span class="amt">${x.kind == "kills" && x.status == "unchecked" ? "<small>up to</small> " : ""}${money(x.amount, x.currency)}</span>${isFree(x) ? `<button type="button" class="link" data-a="remove" data-id="${x.id}" aria-label="Remove ${esc(nameOf(x))}">Remove</button>` : "<i></i>"}</li>`).join("")}</ul>` : `<p class="empty">Nothing here yet. Play the map or a cup, then add your result within 7 days.</p>`}</div>`;
  known = new Set(cs.map(x => x.id));
}
const ACT = {
  login: () => run(store.login).then(() => S.me && enter("wallet", 1)), cancel: b => run(() => store.cancel(+b.dataset.id), "Request cancelled"), remove: b => run(() => store.remove(+b.dataset.id), "Result removed"),
  add(b) {
    const t = new Date, f = new Date; f.setDate(f.getDate() - 7); let kind = b.dataset.kind || (S.killsOpen ? "kills" : "cup");
    open(`<h2>Add result</h2><form id="fAdd"><div class="pick" role="group" aria-label="What do you want to add?"><button type="button" class="kills" data-t="kills" ${S.killsOpen ? "" : "disabled"}><b>Map kills</b><span>${S.killsOpen ? "250, 600 or 1,200 a week" : "Not open yet"}</span></button><button type="button" class="cup" data-t="cup"><b>Cup placement</b><span>Cash Cup or FNCS</span></button></div>
      <div id="fKills" style="display:grid;gap:15px"><div class="duo"><label>Kills in that week<input type="number" id="fN" min="1" max="20000" inputmode="numeric" placeholder="684"></label><label>Week ending<input type="date" id="fKD" min="${isoDay(f)}" max="${isoDay(t)}" value="${isoDay(t)}"></label></div><p class="fine">One entry per week, Monday to Sunday. Take a screenshot of your stats page on Sunday, before the new week starts. You show it in the payout call.</p></div>
      <div id="fCupBox" style="display:grid;gap:15px"><div class="duo cupduo"><label>Cup<select id="fCup"><option>Solo Cash Cup</option><option>Duo Cash Cup</option><option>Trio Cash Cup</option><option>FNCS</option></select></label><label>Region<select id="fReg"><option value="EU">Europe</option><option value="NAC">NA Central</option><option value="Other">Other region</option></select></label></div><div class="duo"><label>Date<input type="date" id="fDate" min="${isoDay(f)}" max="${isoDay(t)}" value="${isoDay(t)}"></label><label>Placement<input type="number" id="fPlace" min="1" max="500" inputmode="numeric" placeholder="87"></label></div><p class="fine">Take a screenshot of the leaderboard and of your 30 eliminations on the map that week. You show both in the payout call.</p></div>
      <p class="worth"><span id="fWorthT">Worth</span><b id="fWorth"></b></p><p class="err" id="fErr" role="alert"></p><button class="btn gold">Add result</button></form>`);
    const w = () => { $("#fErr").textContent = ""; let a, note = "Worth";
      if (kind == "kills") { const n = +$("#fN").value; a = pointsOf(n); note = !n ? "Enter your kills" : !a ? `Starts at ${GOALS[0][0]} kills` : a + (a > 1 ? " points" : " point") + ", worth up to"; $("#fWorth").textContent = a ? money(cents(a * pointAt(S.level)), cash()) : "" }
      else { const p = +$("#fPlace").value, k = $("#fReg").value == "Other" ? 2 : 1, ti = p ? tierOf(p, k) : -1; note = !p ? "Enter your placement" : ti < 0 ? `Starts at Top ${500 / k}` : "Worth"; $("#fWorth").textContent = ti < 0 ? "" : money(REW[S.level][ti], cash()) } $("#fWorthT").textContent = note };
    const pick = k => { kind = k; $$("#fAdd [data-t]").forEach(x => x.setAttribute("aria-pressed", x.dataset.t == k)); $("#fKills").hidden = k != "kills"; $("#fKills").style.display = k == "kills" ? "grid" : "none"; $("#fCupBox").style.display = k == "cup" ? "grid" : "none"; $("#fN").required = $("#fKD").required = k == "kills"; $("#fDate").required = $("#fPlace").required = k == "cup"; for (const i of ["fN", "fKD"]) $("#" + i).disabled = k != "kills"; for (const i of ["fDate", "fPlace"]) $("#" + i).disabled = k != "cup"; w() };
    $$("#fAdd [data-t]").forEach(x => x.onclick = () => pick(x.dataset.t)); $("#fN").oninput = $("#fPlace").oninput = $("#fReg").onchange = w; pick(kind);
    $("#fAdd").onsubmit = async e => { e.preventDefault(); if (await run(() => kind == "kills" ? store.addKills($("#fKD").value, +$("#fN").value) : store.add({ cup: $("#fCup").value, cup_date: $("#fDate").value, region: $("#fReg").value, placement: +$("#fPlace").value }), "Result added", $("#fErr"))) $("#dlg").close() };
  },
  payout() {
    const d = new Date; d.setDate(d.getDate() + 1); d.setHours(18, 0, 0, 0); const loc = x => isoDay(x) + "T" + String(x.getHours()).padStart(2, "0") + ":00", max = new Date(Date.now() + 20 * 864e5), c = curOf(), has = { kills: sumOf(c, ["kills"]), cup: sumOf(c, ["cup"]) };
    const on = new Set(["kills", "cup"].filter(k => has[k]));
    open(`<h2>Request payout</h2><form id="fPay"><div><p style="font-weight:650;margin-bottom:9px">What do you want paid out?</p><div class="pick" role="group" aria-label="What do you want paid out?">${[["kills", "Map kills"], ["cup", "Cup placement"]].map(([k, n]) => `<button type="button" class="${k}" data-t="${k}" ${has[k] ? "" : "disabled"}><em>${money(has[k], c)}</em><b>${n}</b><span>${has[k] ? S.claims.filter(x => isFree(x) && x.kind == k).length + " added" : "Nothing added"}</span></button>`).join("")}</div></div>
      <p class="worth"><span id="fTotT"></span><b id="fTot"></b></p><label>Your Epic name<input id="fName" required maxlength="40" value="${esc(S.me.epic_name || "")}" placeholder="IGT YourName"></label><label>When can you join a Discord call?<input type="datetime-local" id="fCall" required min="${loc(new Date(Date.now() + 72e5))}" max="${loc(max)}" value="${loc(d)}"></label><label class="check"><input type="checkbox" id="fMinor"><span>I am under 18. A parent will join the call</span></label><p class="fine">In the call you share your screen and show your proof. How you get the money is settled there, so never type bank details here.</p><p class="err" id="fErr" role="alert"></p><button class="btn gold" id="fGo">Request payout</button></form>`);
    const w = () => { const s = sumOf(c, [...on]); $$("#fPay [data-t]").forEach(x => { if (!x.disabled) x.setAttribute("aria-pressed", on.has(x.dataset.t)) }); $("#fTot").textContent = money(s, c); $("#fTotT").textContent = s < MIN[c] ? `Payouts start at ${money(MIN[c], c)}` : on.has("kills") ? "Your payout, up to" : "Your payout"; $("#fGo").disabled = s < MIN[c] };
    $$("#fPay [data-t]").forEach(x => x.onclick = () => { const k = x.dataset.t; on.has(k) ? on.delete(k) : on.add(k); w() }); w();
    $("#fPay").onsubmit = async e => { e.preventDefault(); if (await run(async () => { await store.setName($("#fName").value.trim()); await store.request(c, new Date($("#fCall").value).toISOString(), $("#fMinor").checked, [...on]) }, "Payout requested", $("#fErr"))) $("#dlg").close() };
  }
};
$("#who").onclick = () => S.me ? run(store.logout, "Logged out") : S.live ? run(store.login) : run(store.login).then(() => location.hash = "wallet");
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && ACT[b.dataset.a]) ACT[b.dataset.a](b); const c = e.target.closest("[data-copy]"); if (c) copy(c.dataset.copy, "Map code copied");
  if (e.target.closest("[data-open=privacy]")) open(`<h2>Privacy</h2><p>The wallet uses your Discord login. We save:</p><ul><li>your Discord name, ID and email address</li><li>your Epic name</li><li>the kills, cups and payout requests you enter</li></ul><p>We use this only to check your results and pay you. It is not sold and there is no tracking or advertising here. Your data is stored in a Supabase database. Want it deleted? Open a private thread in results-and-help on our Discord.</p>`) });

/* ---------- team ---------- */
function drawTeam() {
  const el = $("#team"); if (!S.me?.is_team) { location.hash = "wallet"; return }
  const q = S.payouts.filter(p => p.status == "requested").sort((a, b) => new Date(a.call_at) - new Date(b.call_at));
  el.innerHTML = `<h2>${q.length ? q.length + (q.length == 1 ? " payout call" : " payout calls") + " waiting" : "No calls waiting"}</h2><form id="tSet" class="panel req" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))"><label>Current level<select id="tLevel"><option value="">No rewards yet</option>${LV.map((l, i) => `<option value="${i}" ${S.level === i ? "selected" : ""}>${i ? "Level " + i + ", " + l[0] + " players" : "Phase 1, V-Bucks"}</option>`).join("")}</select></label><label>Map kills<select id="tKills"><option value="">Closed</option><option value="1" ${S.killsOpen ? "selected" : ""}>Open</option></select></label></form>${q.map(p => { const u = S.people[p.user_id] || {}, cs = S.claims.filter(c => c.payout_id == p.id), sum = cs.reduce((a, c) => cents(a + c.amount), 0);
    return `<div class="panel req"><h2>${esc(u.epic_name)}, ${money(sum, p.currency)}</h2><p>${longDay(p.call_at)}. Discord: <b>${esc(u.discord_name)}</b>. Ticket: <b>${esc(p.code)}</b>${p.minor ? ". <b>Under 18, a parent has to be there</b>" : ""}</p><form data-pay="${p.id}">${cs.map(c => `<label class="check"><input type="checkbox" data-c="${c.id}" data-m="${c.amount}" checked><span>${esc(nameOf(c))}${c.kind == "cup" ? ", " + esc(c.region) : ""}, ${day(c.cup_date)}: ${money(c.amount, c.currency)} is proven</span></label>`).join("")}<label style="max-width:260px">Amount you sent<input type="number" step="0.01" min="0" id="tot${p.id}" value="${sum}" required></label><p class="err" role="alert"></p><button class="btn gold">Close as paid</button></form></div>` }).join("")}<a class="link" href="#wallet" style="display:inline-flex;align-items:center">Back to the wallet</a>`;
  $("#tSet").onsubmit = e => e.preventDefault(); $("#tLevel").onchange = e => run(() => store.setLevel(e.target.value === "" ? null : +e.target.value), "Level changed"); $("#tKills").onchange = e => run(() => store.setKills(!!e.target.value), "Map kills changed");
  $$("form[data-pay]", el).forEach(f => { const tot = $("input[type=number]", f), btn = $("button", f); f.onchange = e => { if (e.target != tot) { const s = $$("[data-c]:checked", f).reduce((a, c) => cents(a + +c.dataset.m), 0); tot.value = s; btn.textContent = s ? "Close as paid" : "Decline request" } };
    f.onsubmit = e => { e.preventDefault(); run(() => store.close(+f.dataset.pay, $$("[data-c]:checked", f).map(c => +c.dataset.c), +tot.value), "Request closed", $(".err", f)) } });
}

/* ---------- player card ---------- */
const nick = $("#nick"), clean = () => nick.value.replace(/^\s*igt[\s_.-]*/i, "").trim();
nick.addEventListener("input", () => $("#tagName").textContent = clean() || "YourName");
$("#copyTag").onclick = () => clean() ? copy("IGT " + clean(), "Copied: IGT " + clean()) : nick.focus();
const NEED = ["IGT in front of my name, in Fortnite and on my gaming socials", "IGNITE linked in my bio", "14 days on the Discord before my cup or kill week", "Cups: 30 kills on the map that week. Map kills: at least 250", "I am 13 or older. Under 18, a parent joins the payout call"];
let have = []; try { have = JSON.parse(localStorage.getItem("ignite-pass")) || [] } catch {}
$("#checks").innerHTML = NEED.map((t, i) => `<li><label><input type="checkbox" value="${i}" ${have.includes(i) ? "checked" : ""}><span>${t}</span></label></li>`).join("");
const tally = () => { have = $$("#checks input:checked").map(x => +x.value); $("#ready").textContent = have.length + "/5"; $("#readyT").textContent = have.length == 5 ? "You are ready for rewards" : "ready for rewards" };
$("#checks").addEventListener("change", () => { tally(); try { localStorage.setItem("ignite-pass", JSON.stringify(have)) } catch {} });
tally();

addEventListener("resize", size); size(); calc(); route(); sync();
document.fonts?.ready.then(drawBuilds);
// Discord sends people back to the start page: take them on to the wallet, or say what went wrong.
const back = new URLSearchParams(location.search), failed = back.get("error_description") || back.get("error");
let returning = false; try { returning = sessionStorage.getItem("ignite-back"); sessionStorage.removeItem("ignite-back") } catch {}
if (returning || failed) location.hash = "wallet";
store.load().then(() => { if (failed) { toast(back.get("error") == "access_denied" ? "Discord login cancelled" : "Login failed: " + failed); history.replaceState(null, "", location.pathname + location.hash) } sync(); if (location.hash == "#team") route() }).catch(e => toast(e.message));
}
