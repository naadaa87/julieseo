// 신청 상태·메모 변경, 삭제
import { json, SUB_STATUS } from '../../../../server/lib.js';

export async function onRequestPatch({ request, env, params }) {
  const id = parseInt(params.id, 10);
  const b = await request.json().catch(() => ({}));
  const row = await env.DB.prepare('SELECT status, responded_ts FROM submissions WHERE id = ?').bind(id).first();
  if (!row) return json({ error: 'not_found' }, 404);
  const now = Date.now();
  const status = SUB_STATUS.includes(b.status) ? b.status : row.status;
  const memo = typeof b.memo === 'string' ? b.memo.slice(0, 2000) : undefined;
  const responded = row.responded_ts || (row.status === 'new' && status !== 'new' && status !== 'spam' ? now : null);
  await env.DB.prepare('UPDATE submissions SET status = ?, memo = COALESCE(?, memo), updated_ts = ?, responded_ts = ? WHERE id = ?')
    .bind(status, memo === undefined ? null : memo, now, responded, id).run();
  return json({ ok: true });
}

export async function onRequestDelete({ env, params }) {
  await env.DB.prepare('DELETE FROM submissions WHERE id = ?').bind(parseInt(params.id, 10)).run();
  return json({ ok: true });
}
