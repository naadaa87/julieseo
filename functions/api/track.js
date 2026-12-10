// 방문·행동 이벤트 수집 (쿠키·IP 저장 없음)
import { ensureSchema, kst, clip, isBot, deviceOf, channelOf, sameOrigin, getSetting, EVENT_TYPES } from '../../server/lib.js';

// 가끔 한 번씩 보관 기간이 지난 기록을 정리합니다
async function autoPurge(db) {
  const r = await getSetting(db, 'retention', { events: 365, submissions: 365 });
  const now = Date.now();
  await db.batch([
    db.prepare('DELETE FROM events WHERE ts < ?').bind(now - r.events * 864e5),
    db.prepare("DELETE FROM submissions WHERE status IN ('done','spam') AND COALESCE(updated_ts, ts) < ?").bind(now - r.submissions * 864e5),
  ]);
}

const LABEL = /^[a-z_]+:[\w\-\/.#]{0,80}$/i;

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.DB) return new Response(null, { status: 204 });
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  const ua = request.headers.get('user-agent') || '';
  if (isBot(ua)) return new Response(null, { status: 204 });

  let b;
  try {
    const text = await request.text();
    if (text.length > 4000) return new Response(null, { status: 413 });
    b = JSON.parse(text);
  } catch { return new Response(null, { status: 400 }); }

  const type = b.type;
  const path = clip(b.path, 200);
  if (!EVENT_TYPES.includes(type) || !path || !path.startsWith('/') || path.startsWith('/admin')) {
    return new Response(null, { status: 204 });
  }

  const ts = Date.now();
  const { day, hour, dow } = kst(ts);
  const host = new URL(request.url).host;
  let refHost = null;
  if (b.ref) { try { refHost = new URL(b.ref).host.replace(/^www\./, ''); } catch {} }
  if (refHost === host) refHost = null;

  const landing = b.landing ? 1 : 0;
  const utmSource = landing ? clip(b.utm_source, 60) : null;
  const src = landing ? channelOf({ refHost, utmSource, ua }) : null;
  const label = b.label && LABEL.test(b.label) ? b.label : null;
  const value = Number.isFinite(+b.value) ? Math.max(0, Math.min(3600, Math.round(+b.value))) : null;
  const scroll = Number.isFinite(+b.scroll) ? Math.max(0, Math.min(100, Math.round(+b.scroll))) : null;

  await ensureSchema(env.DB);
  await env.DB.prepare(`INSERT INTO events (ts, day, hour, dow, vid, sid, type, path, lang, label, value, scroll,
      ref, src, utm_source, utm_medium, utm_campaign, device, country, is_new, landing)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(ts, day, hour, dow, clip(b.vid, 40), clip(b.sid, 40), type, path, b.lang === 'en' ? 'en' : 'ko',
      label, type === 'engage' ? value : null, type === 'engage' ? scroll : null,
      landing ? refHost : null, src, utmSource,
      landing ? clip(b.utm_medium, 60) : null, landing ? clip(b.utm_campaign, 80) : null,
      deviceOf(ua), (request.cf && request.cf.country) || null,
      b.is_new ? 1 : 0, landing)
    .run();
  if (Math.random() < 0.002 && waitUntil) waitUntil(autoPurge(env.DB).catch(() => {}));
  return new Response(null, { status: 204 });
}
