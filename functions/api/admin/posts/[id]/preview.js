// 관리자: 저장된 글을 실제 홈페이지 모양으로 미리보기 (검색 노출 안 함)
import { renderPostPage } from '../../../../../server/journal.js';

export async function onRequestGet(context) {
  const { env, params } = context;
  const p = await env.DB.prepare('SELECT * FROM posts WHERE id = ?').bind(parseInt(params.id, 10)).first();
  if (!p) return new Response('글을 찾을 수 없습니다.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  return renderPostPage(context, p, { preview: true });
}
