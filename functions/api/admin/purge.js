// 보관 기간이 지난 데이터 삭제
import { json, getSetting } from '../../../server/lib.js';

export async function onRequestPost({ env }) {
  const r = await getSetting(env.DB, 'retention', { events: 365, submissions: 365 });
  const now = Date.now();
  const res = await env.DB.batch([
    env.DB.prepare('DELETE FROM events WHERE ts < ?').bind(now - r.events * 864e5),
    env.DB.prepare("DELETE FROM submissions WHERE status IN ('done','spam') AND COALESCE(updated_ts, ts) < ?").bind(now - r.submissions * 864e5),
  ]);
  return json({ ok: true, events: res[0].meta.changes, submissions: res[1].meta.changes });
}
