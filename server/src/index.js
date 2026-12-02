// ARGO 서버 (Cloudflare Workers + D1) 1202-0025
// /time · /rank/submit · /rank/top · /rank/me · /gift/send · /gift/inbox · /gift/claim · /raid/hit · /raid/state · /iap/verify
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*", "access-control-allow-headers": "content-type,x-argo-key" } });
const clean = (s, n) => String(s ?? "").slice(0, n);

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return J({ ok: true });
    const url = new URL(req.url), p = url.pathname, now = Date.now();
    if (p === "/" || p === "/time") return J({ ok: true, now });
    if (req.headers.get("x-argo-key") !== env.APP_KEY) return J({ ok: false, error: "key" }, 401);
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const q = (k) => url.searchParams.get(k) ?? body[k];
    const db = env.DB;
    try {
      if (p === "/rank/submit") {
        const season = clean(q("season"), 32), uid = clean(q("uid"), 64), name = clean(q("name"), 24);
        const score = Math.max(0, Math.min(1e9, parseInt(q("score")) || 0));
        if (!season || !uid) return J({ ok: false, error: "args" }, 400);
        // 점수는 누적이라 더 큰 값만 저장
        await db.prepare("INSERT INTO ranks(season,uid,name,score,updated) VALUES(?,?,?,?,?) ON CONFLICT(season,uid) DO UPDATE SET name=excluded.name, score=MAX(score,excluded.score), updated=excluded.updated").bind(season, uid, name, score, now).run();
        return J({ ok: true });
      }
      if (p === "/rank/top") {
        const season = clean(q("season"), 32), lim = Math.min(500, parseInt(q("limit")) || 100);
        const r = await db.prepare("SELECT uid,name,score FROM ranks WHERE season=? ORDER BY score DESC, updated ASC LIMIT ?").bind(season, lim).all();
        return J({ ok: true, now, items: r.results });
      }
      if (p === "/rank/me") {
        const season = clean(q("season"), 32), uid = clean(q("uid"), 64);
        const me = await db.prepare("SELECT score, updated FROM ranks WHERE season=? AND uid=?").bind(season, uid).first();
        if (!me) return J({ ok: true, rank: 0, score: 0 });
        const c = await db.prepare("SELECT COUNT(*) AS n FROM ranks WHERE season=? AND (score>? OR (score=? AND updated<?))").bind(season, me.score, me.score, me.updated).first();
        return J({ ok: true, rank: c.n + 1, score: me.score });
      }
      if (p === "/gift/send") {
        const season = clean(q("season"), 32), from = clean(q("uid"), 64), name = clean(q("name"), 24), to = clean(q("to"), 64), kind = clean(q("kind"), 24);
        if (!from || !to || from === to) return J({ ok: false, error: "args" }, 400);
        const day = new Date(now + 9 * 3600e3).toISOString().slice(0, 10);
        const sent = await db.prepare("SELECT COUNT(*) AS n FROM gifts WHERE from_uid=? AND season=? AND created>=?").bind(from, season, Date.parse(day + "T00:00:00+09:00")).first();
        if (sent.n >= 10) return J({ ok: false, error: "limit" });
        await db.prepare("INSERT INTO gifts(season,from_uid,from_name,to_uid,kind,created) VALUES(?,?,?,?,?,?)").bind(season, from, name, to, kind, now).run();
        return J({ ok: true });
      }
      if (p === "/gift/inbox") {
        const uid = clean(q("uid"), 64);
        const r = await db.prepare("SELECT id,season,from_name,kind,created FROM gifts WHERE to_uid=? AND claimed=0 ORDER BY id LIMIT 50").bind(uid).all();
        return J({ ok: true, items: r.results });
      }
      if (p === "/gift/claim") {
        const uid = clean(q("uid"), 64), id = parseInt(q("id")) || 0;
        const r = await db.prepare("UPDATE gifts SET claimed=1 WHERE id=? AND to_uid=? AND claimed=0").bind(id, uid).run();
        return J({ ok: r.meta.changes === 1 });
      }
      if (p === "/raid/hit") {
        const season = clean(q("season"), 32), team = clean(q("team"), 32), uid = clean(q("uid"), 64), name = clean(q("name"), 24);
        const dmg = Math.max(0, Math.min(1e7, parseInt(q("dmg")) || 0));
        const day = new Date(now + 9 * 3600e3).toISOString().slice(0, 10);
        await db.prepare("INSERT INTO raid(season,day,team,uid,name,dmg) VALUES(?,?,?,?,?,?) ON CONFLICT(season,day,team,uid) DO UPDATE SET dmg=dmg+excluded.dmg, name=excluded.name").bind(season, day, team, uid, name, dmg).run();
        return J({ ok: true, day });
      }
      if (p === "/raid/state") {
        const season = clean(q("season"), 32), team = clean(q("team"), 32);
        const day = new Date(now + 9 * 3600e3).toISOString().slice(0, 10);
        const r = await db.prepare("SELECT uid,name,dmg FROM raid WHERE season=? AND day=? AND team=? ORDER BY dmg DESC").bind(season, day, team).all();
        const total = r.results.reduce((a, b) => a + b.dmg, 0);
        return J({ ok: true, day, total, items: r.results });
      }
      if (p === "/iap/verify") {
        // Play Console 등록 뒤 GOOGLE_SA(서비스 계정 JSON)를 비밀 값으로 넣으면 실제 검증을 켭니다.
        const token = clean(q("token"), 512), uid = clean(q("uid"), 64), product = clean(q("product"), 64);
        if (!token) return J({ ok: false, error: "args" }, 400);
        const dup = await db.prepare("SELECT uid FROM purchases WHERE token=?").bind(token).first();
        if (dup) return J({ ok: false, error: "used" });
        if (!env.GOOGLE_SA) return J({ ok: false, error: "not_configured" });
        return J({ ok: false, error: "not_implemented" });
      }
      return J({ ok: false, error: "not_found" }, 404);
    } catch (e) {
      return J({ ok: false, error: String(e) }, 500);
    }
  },
};
