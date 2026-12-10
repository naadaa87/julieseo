// KPI 목표·보관 기간 설정
import { json, getSetting, setSetting } from '../../../server/lib.js';

const KEYS = ['targets', 'retention'];

export async function onRequestGet({ env }) {
  const out = {};
  for (const k of KEYS) out[k] = await getSetting(env.DB, k, null);
  const info = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) n, MIN(ts) first, MAX(ts) last FROM events'),
    env.DB.prepare('SELECT COUNT(*) n FROM submissions'),
  ]);
  out.info = { events: info[0].results[0], submissions: info[1].results[0].n };
  return json(out);
}

export async function onRequestPut({ request, env }) {
  const b = await request.json().catch(() => ({}));
  if (b.targets && typeof b.targets === 'object') {
    const t = {};
    for (const [k, v] of Object.entries(b.targets).slice(0, 40)) {
      if (/^[a-z_]{1,40}$/.test(k) && Number.isFinite(+v) && +v >= 0) t[k] = Math.round(+v);
    }
    await setSetting(env.DB, 'targets', t);
  }
  if (b.retention && typeof b.retention === 'object') {
    const ev = [90, 180, 365, 730].includes(+b.retention.events) ? +b.retention.events : 365;
    const sub = [90, 180, 365, 730].includes(+b.retention.submissions) ? +b.retention.submissions : 365;
    await setSetting(env.DB, 'retention', { events: ev, submissions: sub });
  }
  return json({ ok: true });
}
