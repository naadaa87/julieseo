import { json, passwordMatches, makeToken, sessionCookie, getSetting, setSetting, SESSION_DAYS } from '../../../server/lib.js';

const WINDOW = 15 * 60e3, MAX_FAIL = 8;

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'no_password' }, 503);
  const fail = await getSetting(env.DB, 'login_fail', { n: 0, t: 0 });
  const now = Date.now();
  if (fail.n >= MAX_FAIL && now - fail.t < WINDOW) {
    return json({ error: 'locked', message: '로그인 시도가 너무 많습니다. 15분 뒤에 다시 시도해 주세요.' }, 429);
  }
  let body = {};
  try { body = await request.json(); } catch {}
  if (!(await passwordMatches(body.password, env.ADMIN_PASSWORD))) {
    const n = now - fail.t < WINDOW ? fail.n + 1 : 1;
    await setSetting(env.DB, 'login_fail', { n, t: now });
    await new Promise((r) => setTimeout(r, 600));
    return json({ error: 'wrong', message: '비밀번호가 맞지 않습니다.' }, 401);
  }
  await setSetting(env.DB, 'login_fail', { n: 0, t: 0 });
  const token = await makeToken(env.ADMIN_PASSWORD);
  return json({ ok: true }, 200, { 'set-cookie': sessionCookie(token, SESSION_DAYS * 86400) });
}
