// Journal(글) 공개 화면: 목록·상세 페이지, RSS, 사이트맵, 이미지
import { ensureSchema } from './lib.js';
import { CATS, catName, esc, renderMarkdown, excerpt, readingMinutes, postPath } from '../assets/js/journal-core.js';

export const PAGE_SIZE = 9;
export const SITE_NAME = { ko: '서영주 Julie Seo', en: 'Julie Seo' };

const T = {
  ko: { all: '전체', empty: '첫 글을 준비하고 있습니다. 곧 이곳에서 만나요.', emptyCat: '이 분류에는 아직 글이 없습니다.', prev: '이전', next: '다음', min: '분 읽기', prevPost: '이전 글', nextPost: '다음 글', pinned: '고정', page: '쪽' },
  en: { all: 'All', empty: 'The first post is on its way.', emptyCat: 'No posts in this category yet.', prev: 'Previous', next: 'Next', min: ' min read', prevPost: 'Previous post', nextPost: 'Next post', pinned: 'Pinned', page: 'Page' },
};

export function fmtDate(ts, lang) {
  if (!ts) return '';
  const d = new Date(ts + 9 * 3600e3);
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
  if (lang === 'en') return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + day + ', ' + y;
  return `${y}.${String(m).padStart(2, '0')}.${String(day).padStart(2, '0')}`;
}
const isoDate = (ts) => new Date(ts).toISOString();
const kstDay = (ts) => new Date(ts + 9 * 3600e3).toISOString().slice(0, 10);

// 운영 주소(julieseo.kr)에서는 고정 주소, 로컬·미리보기에서는 접속한 주소
export function originOf(request) {
  const u = new URL(request.url);
  return /(^|\.)julieseo\.kr$/.test(u.hostname) ? 'https://julieseo.kr' : u.origin;
}

function absolutize(html, origin) {
  return html.replace(/(src|href)="\/(?!\/)/g, `$1="${origin}/`);
}

async function assetText(env, request, path) {
  const res = await env.ASSETS.fetch(new URL(path, request.url));
  if (!res.ok) throw new Error('asset ' + path + ' ' + res.status);
  return res;
}

const live = (now) => `status = 'published' AND published_ts <= ${Number(now)}`;

/* ---------- 목록 ---------- */
function card(p, lang, i) {
  const cat = catName(p.category, lang);
  const img = p.cover
    ? `<div class="pcard__img"><img src="${esc(p.cover)}" alt="" loading="lazy" width="800" height="500"></div>`
    : `<div class="pcard__img pcard__img--blank" aria-hidden="true"><span>${esc(cat || 'Journal')}</span></div>`;
  const d = ['', ' d1', ' d2'][i % 3];
  return `<a class="pcard reveal${d}" href="${postPath(p)}">${img}<div class="pcard__body">` +
    `<span class="kicker">${p.pinned ? `<span class="pin">${T[lang].pinned}</span>` : ''}${esc(cat)}</span>` +
    `<h3>${esc(p.title)}</h3><p>${esc(p.summary || excerpt(p.body, 90))}</p>` +
    `<span class="pcard__meta">${fmtDate(p.published_ts, lang)} · ${readingMinutes(p.body, lang)}${T[lang].min}</span></div></a>`;
}

export async function boardHtml(env, lang, url) {
  await ensureSchema(env.DB);
  const now = Date.now();
  const cat = CATS[url.searchParams.get('cat')] ? url.searchParams.get('cat') : '';
  const page = Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1);
  const base = (lang === 'en' ? '/en' : '') + '/journal/';
  const counts = (await env.DB.prepare(`SELECT category, COUNT(*) n FROM posts WHERE lang = ? AND ${live(now)} GROUP BY category`).bind(lang).all()).results;
  const total = counts.reduce((a, c) => a + c.n, 0);
  if (!total) return `<p class="board__empty">${T[lang].empty}</p>`;
  const where = `lang = ? AND ${live(now)}` + (cat ? ' AND category = ?' : '');
  const binds = cat ? [lang, cat] : [lang];
  const n = cat ? (counts.find((c) => c.category === cat) || { n: 0 }).n : total;
  const pages = Math.max(1, Math.ceil(n / PAGE_SIZE));
  const pg = Math.min(page, pages);
  const rows = (await env.DB.prepare(`SELECT id, slug, lang, title, summary, substr(body, 1, 4000) body, category, cover, pinned, published_ts FROM posts WHERE ${where} ORDER BY pinned DESC, published_ts DESC LIMIT ? OFFSET ?`)
    .bind(...binds, PAGE_SIZE, (pg - 1) * PAGE_SIZE).all()).results;

  const link = (c, p) => base + (c || p > 1 ? '?' + [c ? 'cat=' + c : '', p > 1 ? 'page=' + p : ''].filter(Boolean).join('&') : '') + '#posts';
  let html = '';
  const used = Object.keys(CATS).filter((k) => counts.some((c) => c.category === k));
  if (used.length > 1) {
    html += `<nav class="board__tabs" aria-label="${lang === 'en' ? 'Categories' : '분류'}">` +
      `<a href="${link('', 1)}"${!cat ? ' aria-current="page"' : ''}>${T[lang].all} <span>${total}</span></a>` +
      used.map((k) => `<a href="${link(k, 1)}"${cat === k ? ' aria-current="page"' : ''}>${esc(catName(k, lang))} <span>${(counts.find((c) => c.category === k) || {}).n}</span></a>`).join('') +
      '</nav>';
  }
  html += rows.length ? `<div class="board__grid">${rows.map((p, i) => card(p, lang, i)).join('')}</div>` : `<p class="board__empty">${T[lang].emptyCat}</p>`;
  if (pages > 1) {
    html += `<nav class="board__pager" aria-label="${T[lang].page}">` +
      (pg > 1 ? `<a href="${link(cat, pg - 1)}" rel="prev">← ${T[lang].prev}</a>` : '<span></span>') +
      `<span class="board__pages">${Array.from({ length: pages }, (_, i) => i + 1).map((i) => i === pg ? `<b aria-current="page">${i}</b>` : `<a href="${link(cat, i)}">${i}</a>`).join('')}</span>` +
      (pg < pages ? `<a href="${link(cat, pg + 1)}" rel="next">${T[lang].next} →</a>` : '<span></span>') + '</nav>';
  }
  return html;
}

export async function journalIndex(context, lang) {
  const { request, env } = context;
  const url = new URL(request.url);
  const page = await assetText(env, request, (lang === 'en' ? '/en' : '') + '/journal/');
  let board;
  try { board = env.DB ? await boardHtml(env, lang, url) : `<p class="board__empty">${T[lang].empty}</p>`; } catch (e) { board = `<p class="board__empty">${T[lang].empty}</p>`; }
  const res = new HTMLRewriter().on('[data-board]', { element(el) { el.setInnerContent(board, { html: true }); } }).transform(page);
  const out = new Response(res.body, res);
  out.headers.set('cache-control', 'public, max-age=0, must-revalidate');
  out.headers.delete('etag');
  return out;
}

/* ---------- 상세 ---------- */
function jsonLd(p, lang, origin, url, img) {
  return {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: p.title, description: p.summary || excerpt(p.body, 150),
    inLanguage: lang, url, mainEntityOfPage: url, image: img,
    datePublished: p.published_ts ? isoDate(p.published_ts) : undefined,
    dateModified: isoDate(p.updated_ts),
    articleSection: catName(p.category, lang) || undefined,
    author: { '@type': 'Person', name: lang === 'en' ? 'Julie Seo' : '서영주', url: origin + (lang === 'en' ? '/en/' : '/') },
    publisher: { '@type': 'Person', name: lang === 'en' ? 'Julie Seo' : '서영주' },
  };
}

export async function renderPostPage(context, p, { preview = false, neighbors = null } = {}) {
  const { request, env } = context;
  const lang = p.lang === 'en' ? 'en' : 'ko';
  const origin = originOf(request);
  const url = origin + postPath(p);
  const desc = p.summary || excerpt(p.body, 150);
  const img = p.cover ? (p.cover.startsWith('/') ? origin + p.cover : p.cover) : origin + '/assets/img/og-image.jpg';
  const title = `${p.title} | ${SITE_NAME[lang]}`;
  const cat = catName(p.category, lang);
  const base = (lang === 'en' ? '/en' : '') + '/journal/';
  const tpl = await assetText(env, request, `/assets/tpl/post-${lang}/`);

  let nav = '';
  if (neighbors) {
    const one = (x, label, cls) => x ? `<a class="${cls}" href="${postPath(x)}"><span>${label}</span><b>${esc(x.title)}</b></a>` : '<span></span>';
    nav = one(neighbors.prev, '← ' + T[lang].prevPost, 'prev') + one(neighbors.next, T[lang].nextPost + ' →', 'next');
  }
  const fills = {
    title: esc(p.title),
    summary: esc(p.summary || ''),
    date: fmtDate(p.published_ts || p.updated_ts, lang),
    read: readingMinutes(p.body, lang) + T[lang].min,
    cover: p.cover ? `<img src="${esc(p.cover)}" alt="" width="1200" height="675">` : '',
    body: renderMarkdown(p.body),
    nav,
    catlink: esc(cat),
  };
  const setAttr = (sel, attr, val) => ({ selector: sel, handler: { element(el) { el.setAttribute(attr, val); } } });
  const handlers = [
    { selector: 'title', handler: { element(el) { el.setInnerContent(title); } } },
    setAttr('meta[name="description"]', 'content', desc),
    setAttr('meta[property="og:title"]', 'content', title),
    setAttr('meta[property="og:description"]', 'content', desc),
    setAttr('meta[property="og:url"]', 'content', url),
    setAttr('meta[property="og:type"]', 'content', 'article'),
    setAttr('meta[property="og:image"]', 'content', img),
    setAttr('link[rel="canonical"]', 'href', url),
    { selector: 'meta[property="og:image:width"], meta[property="og:image:height"], link[hreflang]', handler: { element(el) { el.remove(); } } },
    { selector: 'body', handler: { element(el) { el.setAttribute('data-page', 'post'); } } },
    { selector: 'head', handler: { element(el) {
      el.append(`<script type="application/ld+json">${JSON.stringify(jsonLd(p, lang, origin, url, img)).replace(/</g, '\\u003c')}</script>`, { html: true });
      if (p.published_ts) el.append(`<meta property="article:published_time" content="${isoDate(p.published_ts)}">`, { html: true });
      if (preview || p.status !== 'published') el.append('<meta name="robots" content="noindex, nofollow">', { html: true });
    } } },
    { selector: '[data-f]', handler: { element(el) {
      const f = el.getAttribute('data-f');
      if (f === 'catlink') {
        if (cat) { el.setAttribute('href', base + '?cat=' + p.category + '#posts'); el.setInnerContent(fills.catlink, { html: true }); } else el.remove();
        return;
      }
      if (f === 'date' && (p.published_ts || p.updated_ts)) el.setAttribute('datetime', isoDate(p.published_ts || p.updated_ts));
      if (f === 'summary' && !p.summary) { el.remove(); return; }
      if (f === 'cover' && !p.cover) { el.remove(); return; }
      if (f in fills) el.setInnerContent(fills[f], { html: true });
      el.removeAttribute('data-f');
    } } },
  ];
  if (preview) {
    handlers.push({ selector: 'main', handler: { element(el) {
      el.prepend(`<div class="preview-bar">${p.status === 'published' ? '발행된 글을 수정 중인 미리보기입니다. 저장해야 홈페이지에 반영됩니다.' : '임시저장 글 미리보기입니다. 아직 홈페이지에 공개되지 않았습니다.'}</div>`, { html: true });
    } } });
    handlers.push({ selector: 'script[src*="track.js"]', handler: { element(el) { el.remove(); } } });
  }
  let rw = new HTMLRewriter();
  for (const h of handlers) rw = rw.on(h.selector, h.handler);
  const res = rw.transform(tpl);
  const out = new Response(res.body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
  out.headers.set('cache-control', preview ? 'no-store' : 'public, max-age=0, must-revalidate');
  if (preview) out.headers.set('x-robots-tag', 'noindex');
  return out;
}

export async function journalRoute(context, lang) {
  const { request, env, params } = context;
  const seg = [].concat(params.path || []).filter(Boolean);
  if (!seg.length) return journalIndex(context, lang);
  if (seg.length > 1 || !env.DB) return env.ASSETS.fetch(request);
  const url = new URL(request.url);
  if (!url.pathname.endsWith('/')) return Response.redirect(url.origin + url.pathname + '/' + url.search, 301);
  let slug;
  try { slug = decodeURIComponent(seg[0]).normalize('NFC'); } catch { return env.ASSETS.fetch(request); }
  await ensureSchema(env.DB);
  const now = Date.now();
  const p = await env.DB.prepare(`SELECT * FROM posts WHERE lang = ? AND slug = ? AND ${live(now)}`).bind(lang, slug).first();
  if (!p) return env.ASSETS.fetch(request); // 정적 404 페이지 또는 다른 파일
  const [prev, next] = await Promise.all([
    env.DB.prepare(`SELECT slug, lang, title FROM posts WHERE lang = ? AND ${live(now)} AND published_ts < ? ORDER BY published_ts DESC LIMIT 1`).bind(lang, p.published_ts).first(),
    env.DB.prepare(`SELECT slug, lang, title FROM posts WHERE lang = ? AND ${live(now)} AND published_ts > ? ORDER BY published_ts ASC LIMIT 1`).bind(lang, p.published_ts).first(),
  ]);
  return renderPostPage(context, p, { neighbors: { prev, next } });
}

/* ---------- RSS ---------- */
const cdata = (s) => '<![CDATA[' + String(s).replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';
const xml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

export async function rss(context, lang) {
  const { request, env } = context;
  const origin = originOf(request);
  const base = origin + (lang === 'en' ? '/en' : '');
  let items = [];
  if (env.DB) {
    await ensureSchema(env.DB);
    items = (await env.DB.prepare(`SELECT * FROM posts WHERE lang = ? AND ${live(Date.now())} ORDER BY published_ts DESC LIMIT 30`).bind(lang).all()).results;
  }
  const last = items.length ? Math.max(...items.map((p) => p.updated_ts)) : Date.now();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
<title>${xml(lang === 'en' ? 'Julie Seo — Posts' : '서영주 Julie Seo — 글')}</title>
<link>${base}/journal/</link>
<description>${xml(lang === 'en' ? 'Posts by Julie Seo on wellness, whole-person education and the hearts of children and adults.' : '서영주가 쓰는 웰니스, 전인교육, 아이와 어른의 마음에 관한 글')}</description>
<language>${lang === 'en' ? 'en' : 'ko'}</language>
<lastBuildDate>${new Date(last).toUTCString()}</lastBuildDate>
<atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml"/>
<image><url>${origin}/assets/apple-touch-icon.png</url><title>${xml(SITE_NAME[lang])}</title><link>${base}/journal/</link></image>
${items.map((p) => {
  const link = origin + postPath(p);
  const cover = p.cover ? `<p><img src="${p.cover.startsWith('/') ? origin + p.cover : esc(p.cover)}" alt=""></p>` : '';
  return `<item>
<title>${xml(p.title)}</title>
<link>${xml(link)}</link>
<guid isPermaLink="true">${xml(link)}</guid>
<pubDate>${new Date(p.published_ts).toUTCString()}</pubDate>
<dc:creator>${xml(lang === 'en' ? 'Julie Seo' : '서영주')}</dc:creator>
${p.category ? `<category>${xml(catName(p.category, lang))}</category>` : ''}
<description>${xml(p.summary || excerpt(p.body, 200))}</description>
<content:encoded>${cdata(absolutize(cover + renderMarkdown(p.body), origin))}</content:encoded>
</item>`;
}).join('\n')}
</channel>
</rss>
`;
  return new Response(body, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

/* ---------- 사이트맵 (정적 페이지 + 발행한 글) ---------- */
export async function sitemap(context) {
  const { request, env } = context;
  const origin = originOf(request);
  const res = await env.ASSETS.fetch(new URL('/sitemap.xml', request.url));
  let text = await res.text();
  if (env.DB) {
    try {
      await ensureSchema(env.DB);
      const rows = (await env.DB.prepare(`SELECT slug, lang, updated_ts FROM posts WHERE ${live(Date.now())} ORDER BY published_ts DESC`).all()).results;
      const add = rows.map((p) => `  <url><loc>${xml(origin + postPath(p))}</loc><lastmod>${kstDay(p.updated_ts)}</lastmod></url>`).join('\n');
      if (add) text = text.replace('</urlset>', add + '\n</urlset>');
    } catch (e) { /* 정적 사이트맵만 */ }
  }
  return new Response(text, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

/* ---------- 이미지 ---------- */
export async function media(context) {
  const { env, params } = context;
  const id = parseInt(String(params.name || '').split('.')[0], 10);
  if (!id || !env.DB) return new Response('Not found', { status: 404 });
  await ensureSchema(env.DB);
  const row = await env.DB.prepare('SELECT mime, data FROM media WHERE id = ?').bind(id).first();
  if (!row) return new Response('Not found', { status: 404 });
  const data = row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data);
  return new Response(data, { headers: { 'content-type': row.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}

/* ---------- IndexNow (빙·네이버 등에 새 글 알림) ---------- */
export const INDEXNOW_KEY = '7c1e4b9a2f5d48e3a6b0c9d2e1f3a7b5';
export async function pingIndexNow(request, urls) {
  const origin = originOf(request);
  if (!/^https:\/\/julieseo\.kr$/.test(origin) || !urls.length) return;
  try {
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'julieseo.kr', key: INDEXNOW_KEY, keyLocation: `https://julieseo.kr/${INDEXNOW_KEY}.txt`, urlList: urls.map((u) => origin + u) }),
    });
  } catch (e) { /* 알림 실패는 무시 */ }
}
