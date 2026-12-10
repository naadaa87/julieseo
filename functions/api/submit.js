// 예약·사전신청·제휴 제안 접수
import { ensureSchema, json, noDb, kst, clip, sameOrigin, isBot, SUB_TYPES } from '../../server/lib.js';

function cleanDetails(d) {
  const out = {};
  if (!d || typeof d !== 'object') return out;
  for (const [k, v] of Object.entries(d).slice(0, 15)) {
    if (!/^[a-z_]{1,30}$/.test(k)) continue;
    if (Array.isArray(v)) out[k] = v.slice(0, 15).map((x) => String(x).slice(0, 60));
    else if (v !== null && v !== undefined && String(v).trim()) out[k] = String(v).trim().slice(0, 300);
  }
  return out;
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return noDb();
  if (!sameOrigin(request)) return json({ error: 'origin' }, 403);
  if (isBot(request.headers.get('user-agent') || '')) return json({ error: 'bot' }, 403);

  let b;
  try {
    const text = await request.text();
    if (text.length > 20000) return json({ error: 'too_large' }, 413);
    b = JSON.parse(text);
  } catch { return json({ error: 'bad_json' }, 400); }

  // 스팸 방지: 숨은 입력칸, 작성 시간
  if (b.website) return json({ ok: true });
  if (!(Number(b.t) >= 2500)) return json({ error: 'too_fast', message: '잠시 후 다시 보내 주세요.' }, 400);

  const type = b.type;
  const name = clip(b.name, 60);
  const contact = clip(b.contact, 120);
  const message = clip(b.message, 3000);
  if (!SUB_TYPES.includes(type)) return json({ error: 'type' }, 400);
  if (!name || !contact) return json({ error: 'required', message: '이름과 연락처를 입력해 주세요.' }, 400);
  if (b.consent !== true) return json({ error: 'consent', message: '개인정보 수집·이용에 동의해 주세요.' }, 400);

  await ensureSchema(env.DB);
  const ts = Date.now();
  const vid = clip(b.vid, 40), sid = clip(b.sid, 40);

  const [recentMine, recentAll] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) n FROM submissions WHERE vid = ? AND ts > ?').bind(vid || '-', ts - 10 * 60e3),
    env.DB.prepare('SELECT COUNT(*) n FROM submissions WHERE ts > ?').bind(ts - 60 * 60e3),
  ]);
  if ((vid && recentMine.results[0].n >= 3) || recentAll.results[0].n >= 60) {
    return json({ error: 'rate', message: '잠시 후 다시 시도해 주세요.' }, 429);
  }

  let src = null, utm = null;
  if (sid) {
    const l = await env.DB.prepare('SELECT src, utm_campaign FROM events WHERE sid = ? AND landing = 1 ORDER BY ts LIMIT 1').bind(sid).first();
    if (l) { src = l.src; utm = l.utm_campaign; }
  }

  const { day, hour, dow } = kst(ts);
  const path = clip(b.path, 200);
  const lang = b.lang === 'en' ? 'en' : 'ko';
  const res = await env.DB.prepare(`INSERT INTO submissions (ts, day, type, status, name, contact, message, details, lang, path, vid, sid, src, utm_campaign)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(ts, day, type, 'new', name, contact, message, JSON.stringify(cleanDetails(b.details)), lang, path, vid, sid, src, utm)
    .run();
  await env.DB.prepare(`INSERT INTO events (ts, day, hour, dow, vid, sid, type, path, lang, label) VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .bind(ts, day, hour, dow, vid, sid, 'submit', path, lang, type).run();

  return json({ ok: true, id: res.meta && res.meta.last_row_id });
}
