// 서영주 홈페이지 서버 공용 함수 (Cloudflare Pages Functions + D1)

export const SUB_TYPES = ['booking', 'waitlist', 'partnership'];
export const SUB_STATUS = ['new', 'contacted', 'progress', 'done', 'hold', 'spam'];
export const EVENT_TYPES = ['pageview', 'engage', 'click', 'form_start'];

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ts INTEGER NOT NULL, day TEXT NOT NULL, hour INTEGER, dow INTEGER,
    vid TEXT, sid TEXT, type TEXT NOT NULL, path TEXT, lang TEXT,
    label TEXT, value INTEGER, scroll INTEGER,
    ref TEXT, src TEXT, utm_source TEXT, utm_medium TEXT, utm_campaign TEXT,
    device TEXT, country TEXT, is_new INTEGER DEFAULT 0, landing INTEGER DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS ev_day_type ON events(day, type)`,
  `CREATE INDEX IF NOT EXISTS ev_sid ON events(sid)`,
  `CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ts INTEGER NOT NULL, day TEXT NOT NULL, type TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new',
    name TEXT, contact TEXT, message TEXT, details TEXT,
    lang TEXT, path TEXT, vid TEXT, sid TEXT, src TEXT, utm_campaign TEXT,
    memo TEXT, updated_ts INTEGER, responded_ts INTEGER
  )`,
  `CREATE INDEX IF NOT EXISTS sub_day ON submissions(day)`,
  `CREATE INDEX IF NOT EXISTS sub_status ON submissions(status)`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`,
  `CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL, lang TEXT NOT NULL DEFAULT 'ko',
    title TEXT NOT NULL, summary TEXT, body TEXT, category TEXT, cover TEXT,
    status TEXT NOT NULL DEFAULT 'draft', pinned INTEGER NOT NULL DEFAULT 0,
    published_ts INTEGER, created_ts INTEGER NOT NULL, updated_ts INTEGER NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS post_slug ON posts(lang, slug)`,
  `CREATE INDEX IF NOT EXISTS post_list ON posts(status, lang, published_ts)`,
  `CREATE TABLE IF NOT EXISTS media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL,
    width INTEGER, height INTEGER, data BLOB NOT NULL, created_ts INTEGER NOT NULL
  )`,
];

let schemaReady = null;
export function ensureSchema(db) {
  if (!schemaReady) {
    schemaReady = db.batch(SCHEMA.map((s) => db.prepare(s))).catch((e) => { schemaReady = null; throw e; });
  }
  return schemaReady;
}

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

export function noDb() {
  return json({ error: 'no_db', message: 'D1 데이터베이스(DB)가 연결되지 않았습니다.' }, 503);
}

// 한국 시간 기준 날짜·시간
export function kst(ts) {
  const d = new Date(ts + 9 * 3600 * 1000);
  return { day: d.toISOString().slice(0, 10), hour: d.getUTCHours(), dow: d.getUTCDay() };
}

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}

export function clip(v, n) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s ? s.slice(0, n) : null;
}

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|scrap|yeti|daumoa|bingpreview|python|curl|wget|httpclient/i;
export function isBot(ua) { return !ua || BOT.test(ua); }

export function deviceOf(ua = '') {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return 'tablet';
  if (/Mobi|iPhone|Android/i.test(ua)) return 'mobile';
  return 'desktop';
}

// 유입 채널 분류
export function channelOf({ refHost, utmSource, ua = '' }) {
  const u = (utmSource || '').toLowerCase();
  if (u) {
    if (/insta|^ig$/.test(u)) return 'instagram';
    if (/kakao/.test(u)) return 'kakao';
    if (/naver|blog/.test(u)) return u.includes('blog') ? 'naver_blog' : 'naver';
    if (/google/.test(u)) return 'google';
    if (/facebook|^fb$|meta/.test(u)) return 'facebook';
    if (/youtube/.test(u)) return 'youtube';
    if (/threads/.test(u)) return 'threads';
    if (/mail|newsletter/.test(u)) return 'email';
    return 'campaign';
  }
  const h = (refHost || '').toLowerCase();
  if (!h) {
    if (/Instagram/i.test(ua)) return 'instagram';
    if (/KAKAOTALK/i.test(ua)) return 'kakao';
    if (/NAVER\(inapp/i.test(ua)) return 'naver';
    return 'direct';
  }
  if (h.includes('blog.naver')) return 'naver_blog';
  if (h.includes('naver')) return 'naver';
  if (h.includes('google')) return 'google';
  if (h.includes('daum') || h.includes('kakao.com') && h.includes('search')) return 'daum';
  if (h.includes('bing') || h.includes('yahoo') || h.includes('duckduckgo')) return 'other_search';
  if (h.includes('instagram')) return 'instagram';
  if (h.includes('kakao')) return 'kakao';
  if (h.includes('facebook') || h.includes('fb.')) return 'facebook';
  if (h.includes('threads')) return 'threads';
  if (h.includes('youtube')) return 'youtube';
  if (h.includes('elior.co.kr')) return 'elior';
  if (h.includes('megaspot.kr')) return 'megaspot';
  return 'other';
}

// ---- 관리자 인증 ----
const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function hmacKey(password) {
  const raw = await crypto.subtle.digest('SHA-256', enc.encode('julieseo-admin|' + password));
  return crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function passwordMatches(input, password) {
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(String(input || ''))),
    crypto.subtle.digest('SHA-256', enc.encode(password)),
  ]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export const COOKIE = 'jadm';
export const SESSION_DAYS = 7;

export async function makeToken(password) {
  const exp = String(Date.now() + SESSION_DAYS * 864e5);
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(password), enc.encode(exp));
  return exp + '.' + b64u(sig);
}

export async function verifyToken(token, password) {
  if (!token || !password) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  try {
    return await crypto.subtle.verify('HMAC', await hmacKey(password), fromB64u(sig), enc.encode(exp));
  } catch { return false; }
}

export function getCookie(request, name) {
  const c = request.headers.get('cookie') || '';
  const m = c.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
}

export function sessionCookie(value, maxAge) {
  return `${COOKIE}=${encodeURIComponent(value)}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

export async function getSetting(db, key, fallback = null) {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  if (!row) return fallback;
  try { return JSON.parse(row.value); } catch { return fallback; }
}

export async function setSetting(db, key, value) {
  await db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(key, JSON.stringify(value)).run();
}

export function validDay(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export function addDays(day, n) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(a, b) {
  return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5) + 1;
}
