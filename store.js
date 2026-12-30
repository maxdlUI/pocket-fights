// Data layer. Same functions for the example wallet and the real one, so app.js does not care which is active.
const TIERS = [500, 250, 100, 50, 25, 10, 3];
// one row per level, one amount per tier
const REW = [[200,300,400,500,600,800,1000],[2,3,5,7,10,15,20],[3,4,7,10,14,20,30],[4,6,10,15,20,30,45],[5,10,15,25,35,50,75],[8,12,20,30,45,75,110],[10,18,30,45,65,100,150]];
const tierOf = (place, k) => TIERS.findLastIndex(t => place * k <= t);
const isoDay = d => { const p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) };
const MIN = { EUR: 5, VB: 200 };
// Kills in one week: goal and points. The value of a point is a maximum and grows with the level, the pool decides the real one.
const GOALS = [[250, 1], [600, 2], [1200, 3]], pointAt = lv => lv ? (45 + 5 * lv) / 100 : 50;
const cents = n => Math.round(n * 100) / 100;
const pointsOf = n => GOALS.reduce((a, g) => n >= g[0] ? g[1] : a, 0);
const nameOf = c => c.kind == "kills" ? c.kills + " map kills" : c.cup + ", #" + c.placement;
const weekOf = d => { const x = new Date(d + "T12:00"); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return isoDay(x) };

function exampleStore() {
  const ago = n => { const d = new Date; d.setDate(d.getDate() - n); return isoDay(d) };
  const s = { live: false, level: 4, killsOpen: true, me: null, team: null, claims: [], payouts: [], people: {} };
  let id = 10;
  const mine = () => s.claims.filter(c => c.status == "unchecked" && !c.payout_id);
  return { s,
    async load() {},
    async login() {
      s.me = { epic_name: "IGT Nova", discord_name: "nova", is_team: true };
      s.people = { me: s.me };
      s.claims = [
        { id: 4, kind: "kills", kills: 684, cup_date: ago(1), amount: 1.3, currency: "EUR", status: "unchecked", user_id: "me" },
        { id: 3, kind: "cup", cup: "Duo Cash Cup", cup_date: ago(2), region: "EU", placement: 87, amount: 15, currency: "EUR", status: "unchecked", user_id: "me" },
        { id: 2, kind: "cup", cup: "Solo Cash Cup", cup_date: ago(5), region: "EU", placement: 412, amount: 5, currency: "EUR", status: "unchecked", user_id: "me" },
        { id: 1, kind: "cup", cup: "Solo Cash Cup", cup_date: ago(41), region: "EU", placement: 230, amount: 10, currency: "EUR", status: "paid", user_id: "me" }];
    },
    async logout() { s.me = null; s.claims = []; s.payouts = [] },
    async setName(n) { if (!/^igt/i.test(n)) throw Error("Put IGT in front of your Epic name."); s.me.epic_name = n },
    async add(c) {
      const t = tierOf(c.placement, c.region == "Other" ? 2 : 1);
      if (t < 0) throw Error("This placement is not rewarded.");
      if (s.claims.some(x => x.cup == c.cup && x.cup_date == c.cup_date)) throw Error("You already added this cup.");
      if (s.claims.filter(x => x.kind == "cup" && x.status != "declined" && x.cup_date.slice(0, 7) == c.cup_date.slice(0, 7)).length >= 3) throw Error("You already have 3 placements this month.");
      s.claims.unshift({ ...c, kind: "cup", id: id++, amount: REW[s.level][t], currency: s.level ? "EUR" : "VB", status: "unchecked", user_id: "me" });
    },
    async addKills(d, n) {
      const p = pointsOf(n), c = s.level ? "EUR" : "VB";
      if (!p) throw Error(`You need at least ${GOALS[0][0]} kills in one week.`);
      if (s.claims.some(x => x.kind == "kills" && weekOf(x.cup_date) == weekOf(d))) throw Error("You already added your kills for this week.");
      s.claims.unshift({ id: id++, kind: "kills", kills: n, cup_date: d, amount: cents(p * pointAt(s.level)), currency: c, status: "unchecked", user_id: "me" });
    },
    async remove(i) { s.claims = s.claims.filter(c => c.id != i) },
    async request(currency, call, minor, kinds) {
      const p = { id: id++, code: "IGT-4F9A2C", currency, call_at: call, minor, status: "requested", user_id: "me" };
      mine().filter(c => c.currency == currency && kinds.includes(c.kind)).forEach(c => c.payout_id = p.id); s.payouts.unshift(p);
    },
    async cancel(i) { s.claims.forEach(c => { if (c.payout_id == i) c.payout_id = null }); s.payouts = s.payouts.filter(p => p.id != i) },
    async close(i, ok, total) {
      s.claims.forEach(c => { if (c.payout_id == i) c.status = ok.includes(c.id) ? "paid" : "declined" });
      const p = s.payouts.find(p => p.id == i); p.status = ok.length ? "paid" : "declined"; p.paid_total = total;
    },
    async setLevel(l) { s.level = l },
    async setKills(o) { s.killsOpen = o }
  };
}

function realStore(cfg) {
  const s = { live: true, level: null, killsOpen: false, me: null, claims: [], payouts: [], people: {} };
  let db, uid;
  const ok = r => { if (r.error) throw Error(r.error.message); return r.data };
  const rpc = async (f, a) => { const d = ok(await db.rpc(f, a)); await api.load(); return d };
  const api = { s,
    async load() {
      if (!db) {
        await new Promise((r, j) => { const x = document.createElement("script"); x.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js"; x.onload = r; x.onerror = () => j(Error("The wallet could not load. Check your connection and reload.")); document.head.append(x) });
        db = supabase.createClient(cfg.url, cfg.key, { auth: { flowType: "pkce" } });
      }
      const set = ok(await db.from("settings").select("*").single());
      s.level = set.level; s.killsOpen = set.kills_open; MIN.EUR = set.min_eur; MIN.VB = set.min_vbucks;
      uid = (await db.auth.getSession()).data.session?.user.id; s.me = null; s.claims = []; s.payouts = [];
      if (!uid) return;
      const [ps, cs, os] = await Promise.all([db.from("profiles").select("*"), db.from("claims").select("*").order("cup_date", { ascending: false }), db.from("payouts").select("*").order("created_at", { ascending: false })]);
      ok(ps).forEach(p => s.people[p.id] = p); s.me = s.people[uid]; s.claims = ok(cs); s.payouts = ok(os);
    },
    async login() { try { sessionStorage.setItem("ignite-back", "1") } catch {} ok(await db.auth.signInWithOAuth({ provider: "discord", options: { redirectTo: location.origin + location.pathname, scopes: "identify" } })) },
    async logout() { await db.auth.signOut(); await api.load() },
    setName: n => rpc("set_epic_name", { name: n }),
    add: c => rpc("add_claim", { p_cup: c.cup, p_date: c.cup_date, p_region: c.region, p_place: c.placement }),
    remove: i => rpc("remove_claim", { p_id: i }),
    addKills: (d, n) => rpc("add_kills", { p_date: d, p_kills: n }),
    request: (c, t, m, k) => rpc("request_payout", { p_currency: c, p_call: t, p_minor: m, p_kinds: k }),
    cancel: i => rpc("cancel_payout", { p_id: i }),
    close: (i, okIds, total, note) => rpc("close_payout", { p_id: i, p_ok: okIds, p_total: total, p_note: note || null }),
    setKills: o => rpc("set_kills_open", { p_open: o }),
    setLevel: l => rpc("set_level", { p_level: l }),
    isMine: x => x.user_id == uid
  };
  return api;
}
const store = window.IGNITE.url ? realStore(window.IGNITE) : exampleStore();
const isMine = x => store.isMine ? store.isMine(x) : true;
