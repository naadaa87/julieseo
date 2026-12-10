// 설정 상태 확인 (로그인 전 화면에서 사용)
import { json, getCookie, verifyToken, COOKIE } from '../../../server/lib.js';

export async function onRequestGet({ request, env }) {
  const authed = env.ADMIN_PASSWORD ? await verifyToken(getCookie(request, COOKIE), env.ADMIN_PASSWORD) : false;
  return json({ db: !!env.DB, password: !!env.ADMIN_PASSWORD, authed });
}
