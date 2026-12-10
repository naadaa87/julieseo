// KPI 집계 (기간 + 직전 동일 기간 비교)
import { json, validDay, addDays, daysBetween, kst } from '../../../server/lib.js';

const PAGE = "CASE WHEN path LIKE '/en/%' THEN substr(path, 4) ELSE path END";

async function summary(db, from, to) {
  const r = await db.batch([
    db.prepare("SELECT COUNT(*) pv, COUNT(DISTINCT vid) uv, COUNT(DISTINCT sid) ss FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2").bind(from, to),
    db.prepare("SELECT COUNT(DISTINCT vid) n FROM events WHERE type='pageview' AND is_new=1 AND day BETWEEN ?1 AND ?2").bind(from, to),
    db.prepare("SELECT COALESCE(SUM(value),0) t FROM events WHERE type='engage' AND day BETWEEN ?1 AND ?2").bind(from, to),
    db.prepare("SELECT COUNT(*) n FROM (SELECT sid FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY sid HAVING COUNT(*)=1)").bind(from, to),
    db.prepare("SELECT type, COUNT(*) n FROM submissions WHERE status!='spam' AND day BETWEEN ?1 AND ?2 GROUP BY type").bind(from, to),
    db.prepare("SELECT label, COUNT(*) n FROM events WHERE type='click' AND day BETWEEN ?1 AND ?2 GROUP BY label").bind(from, to),
  ]);
  const a = r[0].results[0];
  const subs = Object.fromEntries(r[4].results.map((x) => [x.type, x.n]));
  const clicks = Object.fromEntries(r[5].results.map((x) => [x.label, x.n]));
  return {
    pageviews: a.pv, visitors: a.uv, sessions: a.ss,
    newVisitors: r[1].results[0].n,
    engagedSeconds: r[2].results[0].t,
    bounces: r[3].results[0].n,
    submissions: Object.values(subs).reduce((s, n) => s + n, 0),
    subsByType: subs,
    contactClicks: (clicks['out:kakao'] || 0) + (clicks['out:instagram'] || 0),
  };
}

export async function onRequestGet({ request, env }) {
  const db = env.DB;
  const url = new URL(request.url);
  const today = kst(Date.now()).day;
  let to = url.searchParams.get('to'); if (!validDay(to)) to = today;
  let from = url.searchParams.get('from'); if (!validDay(from)) from = addDays(to, -29);
  if (from > to) [from, to] = [to, from];
  const len = Math.min(daysBetween(from, to), 400);
  from = addDays(to, -(len - 1));
  const pTo = addDays(from, -1), pFrom = addDays(pTo, -(len - 1));
  const lite = url.searchParams.get('lite') === '1';

  const [cur, prev] = await Promise.all([summary(db, from, to), lite ? null : summary(db, pFrom, pTo)]);

  const B = (sql) => db.prepare(sql).bind(from, to);
  const q = await db.batch([
    /*0 daily*/ B("SELECT day, COUNT(*) pv, COUNT(DISTINCT vid) uv, COUNT(DISTINCT sid) ss FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY day"),
    /*1 daily subs*/ B("SELECT day, COUNT(*) n FROM submissions WHERE status!='spam' AND day BETWEEN ?1 AND ?2 GROUP BY day"),
    /*2 pages*/ B("SELECT path, lang, COUNT(*) pv, COUNT(DISTINCT vid) uv, SUM(landing) ent FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY path"),
    /*3 engage per path*/ B("SELECT path, SUM(value) t, AVG(scroll) sc FROM events WHERE type='engage' AND day BETWEEN ?1 AND ?2 GROUP BY path"),
    /*4 bounce per landing path*/ B("SELECT path, COUNT(*) n FROM (SELECT sid, MIN(path) path, COUNT(*) c FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY sid HAVING c=1) GROUP BY path"),
    /*5 sources*/ B("SELECT COALESCE(src,'direct') src, COUNT(DISTINCT sid) ss, COUNT(DISTINCT vid) uv FROM events WHERE type='pageview' AND landing=1 AND day BETWEEN ?1 AND ?2 GROUP BY 1"),
    /*6 pv per source*/ B("SELECT COALESCE(l.src,'direct') src, COUNT(*) pv FROM events e JOIN (SELECT DISTINCT sid, src FROM events WHERE type='pageview' AND landing=1 AND day BETWEEN ?1 AND ?2) l ON e.sid=l.sid WHERE e.type='pageview' AND e.day BETWEEN ?1 AND ?2 GROUP BY 1"),
    /*7 subs per source*/ B("SELECT COALESCE(src,'direct') src, COUNT(*) n FROM submissions WHERE status!='spam' AND day BETWEEN ?1 AND ?2 GROUP BY 1"),
    /*8 referrers*/ B("SELECT ref, COUNT(DISTINCT sid) ss FROM events WHERE type='pageview' AND landing=1 AND ref IS NOT NULL AND day BETWEEN ?1 AND ?2 GROUP BY ref ORDER BY ss DESC LIMIT 15"),
    /*9 utm*/ B("SELECT utm_campaign c, utm_source s, utm_medium m, COUNT(DISTINCT sid) ss FROM events WHERE landing=1 AND utm_campaign IS NOT NULL AND day BETWEEN ?1 AND ?2 GROUP BY 1,2,3 ORDER BY ss DESC LIMIT 20"),
    /*10 utm subs*/ B("SELECT utm_campaign c, COUNT(*) n FROM submissions WHERE utm_campaign IS NOT NULL AND status!='spam' AND day BETWEEN ?1 AND ?2 GROUP BY 1"),
    /*11 devices*/ B("SELECT device k, COUNT(DISTINCT vid) n FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY 1"),
    /*12 langs*/ B("SELECT lang k, COUNT(*) n FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY 1"),
    /*13 countries*/ B("SELECT COALESCE(country,'??') k, COUNT(DISTINCT vid) n FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY 1 ORDER BY n DESC LIMIT 10"),
    /*14 heat*/ B("SELECT dow, hour, COUNT(*) n FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY dow, hour"),
    /*15 actions*/ B("SELECT type, label, COUNT(*) n, COUNT(DISTINCT vid) u FROM events WHERE type IN ('click','form_start','submit') AND day BETWEEN ?1 AND ?2 GROUP BY type, label"),
    /*16 page visitors (merged langs)*/ B(`SELECT ${PAGE} page, COUNT(DISTINCT vid) uv FROM events WHERE type='pageview' AND day BETWEEN ?1 AND ?2 GROUP BY 1`),
    /*17 partnership categories*/ B("SELECT json_extract(details,'$.category') cat, COUNT(*) n FROM submissions WHERE type='partnership' AND status!='spam' AND day BETWEEN ?1 AND ?2 GROUP BY 1"),
    /*18 response time*/ B("SELECT AVG(responded_ts - ts) avg, COUNT(responded_ts) n FROM submissions WHERE responded_ts IS NOT NULL AND day BETWEEN ?1 AND ?2"),
    /*19 pending (all time)*/ db.prepare("SELECT COUNT(*) n FROM submissions WHERE status='new'"),
    /*20 recent*/ db.prepare("SELECT id, ts, type, status, name FROM submissions WHERE status!='spam' ORDER BY ts DESC LIMIT 6"),
  ]);
  const R = (i) => q[i].results;

  return json({
    range: { from, to, days: len, prevFrom: pFrom, prevTo: pTo, today },
    cur, prev,
    daily: R(0), dailySubs: R(1),
    pages: R(2), engage: R(3), bounceByPath: R(4),
    sources: R(5), sourcePv: R(6), sourceSubs: R(7),
    referrers: R(8), utm: R(9), utmSubs: R(10),
    devices: R(11), langs: R(12), countries: R(13), heat: R(14),
    actions: R(15), pageVisitors: R(16), partnerCats: R(17),
    response: R(18)[0], pending: R(19)[0].n, recent: R(20),
  });
}
