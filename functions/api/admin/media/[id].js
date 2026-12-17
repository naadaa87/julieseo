// 관리자: 이미지 삭제
import { json } from '../../../../server/lib.js';
export async function onRequestDelete({ env, params }) {
  await env.DB.prepare('DELETE FROM media WHERE id = ?').bind(parseInt(params.id, 10)).run();
  return json({ ok: true });
}
