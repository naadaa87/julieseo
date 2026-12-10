// 관리자 API 인증
import { json, noDb, ensureSchema, getCookie, verifyToken, sameOrigin, COOKIE } from '../../../server/lib.js';

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (url.pathname === '/api/admin/status') return next();
  const open = url.pathname === '/api/admin/login';
  if (request.method !== 'GET' && !sameOrigin(request)) return json({ error: 'origin' }, 403);
  if (!env.DB) return noDb();
  await ensureSchema(env.DB);
  if (open) return next();
  if (!env.ADMIN_PASSWORD) return json({ error: 'no_password' }, 503);
  const ok = await verifyToken(getCookie(request, COOKIE), env.ADMIN_PASSWORD);
  if (!ok) return json({ error: 'auth' }, 401);
  const res = await next();
  const r = new Response(res.body, res);
  r.headers.set('cache-control', 'no-store');
  r.headers.set('x-robots-tag', 'noindex');
  return r;
}
