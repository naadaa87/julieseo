// 네이버 블로그(엘리오르) 글 목록: /blog/, /en/blog/
// 요청이 올 때 네이버에서 직접 읽어 오고 30분 동안 캐시합니다. 새 글이 올라오면 늦어도 30분 안에 자동으로 보입니다.
import { esc } from '../assets/js/journal-core.js';

export const BLOG_ID = 'elior_edu';
const BLOG_URL = `https://blog.naver.com/${BLOG_ID}`;
const RSS_URL = `https://rss.blog.naver.com/${BLOG_ID}.xml`;
const LIST_URL = (page) => `https://blog.naver.com/PostTitleListAsync.naver?blogId=${BLOG_ID}&viewdate=&currentPage=${page}&categoryNo=0&parentCategoryNo=&countPerPage=30`;
const CACHE_SEC = 1800;
const PAGE_SIZE = 12;
const UA = { 'user-agent': 'Mozilla/5.0 (compatible; julieseo.kr blog list)' };

const T = {
  ko: { empty: '블로그 글을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.', read: '블로그에서 읽기 →', prev: '이전', next: '다음', page: '쪽', total: (n) => `전체 ${n}개의 글` },
  en: { empty: 'Could not load the blog right now. Please try again shortly.', read: 'Read on the blog →', prev: 'Previous', next: 'Next', page: 'Page', total: (n) => `${n} posts (in Korean)` },
};

const decodeEntities = (s) => String(s || '')
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const tag = (xml, name) => { const m = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`)); return m ? decodeEntities(m[1]).trim() : ''; };
const logNoOf = (link) => (String(link).match(/(\d{9,})/) || [])[1] || '';

function parseRss(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const link = tag(it, 'link');
    const descHtml = tag(it, 'description');
    const img = (descHtml.match(/<img[^>]+src="([^"]+)"/) || [])[1] || '';
    const text = descHtml.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const ts = Date.parse(tag(it, 'pubDate')) || 0;
    return { logNo: logNoOf(link), title: tag(it, 'title'), category: tag(it, 'category'), summary: text.slice(0, 110) + (text.length > 110 ? '…' : ''), img, ts };
  }).filter((p) => p.logNo);
}

// "2025. 3. 4." 또는 "3시간 전" 같은 표기
function parseAddDate(s) {
  const m = String(s).match(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) - 9 * 3600e3 : Date.now();
}

async function fetchListPage(page) {
  const res = await fetch(LIST_URL(page), { headers: { ...UA, referer: BLOG_URL } });
  if (!res.ok) throw new Error('list ' + res.status);
  const raw = (await res.text()).replace(/\\'/g, "'");
  const data = JSON.parse(raw);
  const posts = (data.postList || []).map((p) => {
    let title = p.title || '';
    try { title = decodeURIComponent(title.replace(/\+/g, ' ')); } catch { /* 그대로 */ }
    return { logNo: String(p.logNo), title: decodeEntities(title), category: '', summary: '', img: '', ts: parseAddDate(p.addDate) };
  });
  return { posts, total: parseInt(data.totalCount, 10) || 0 };
}

async function fetchAllList() {
  const first = await fetchListPage(1);
  const pages = Math.min(40, Math.ceil(first.total / 30));
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => fetchListPage(i + 2).then((r) => r.posts).catch(() => [])));
  return first.posts.concat(...rest);
}

async function loadPosts() {
  const [rssRes, listRes] = await Promise.allSettled([
    fetch(RSS_URL, { headers: UA }).then((r) => { if (!r.ok) throw new Error('rss ' + r.status); return r.text(); }).then(parseRss),
    fetchAllList(),
  ]);
  const rss = rssRes.status === 'fulfilled' ? rssRes.value : [];
  const list = listRes.status === 'fulfilled' ? listRes.value : [];
  const map = new Map();
  for (const p of list) map.set(p.logNo, p);
  for (const p of rss) map.set(p.logNo, { ...(map.get(p.logNo) || {}), ...p }); // RSS에 있는 글은 요약·사진·정확한 시간까지
  return [...map.values()].sort((a, b) => b.ts - a.ts || (b.logNo > a.logNo ? 1 : -1));
}

async function cachedPosts(context) {
  const cache = caches.default;
  const key = new Request('https://cache.julieseo.kr/naver-blog/' + BLOG_ID + '.json');
  const hit = await cache.match(key);
  if (hit) return hit.json();
  const posts = await loadPosts();
  if (posts.length) {
    const res = new Response(JSON.stringify(posts), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${CACHE_SEC}` } });
    context.waitUntil(cache.put(key, res));
  }
  return posts;
}

function fmt(ts, lang) {
  const d = new Date(ts + 9 * 3600e3);
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
  if (lang === 'en') return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + day + ', ' + y;
  return `${y}.${String(m).padStart(2, '0')}.${String(day).padStart(2, '0')}`;
}

function card(p, lang, i) {
  const href = `${BLOG_URL}/${p.logNo}`;
  const img = p.img
    ? `<div class="pcard__img"><img src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" width="800" height="500"></div>`
    : `<div class="pcard__img pcard__img--blank" aria-hidden="true"><span>${esc(p.category || 'Blog')}</span></div>`;
  return `<a class="pcard reveal${['', ' d1', ' d2'][i % 3]}" href="${href}" target="_blank" rel="noopener">${img}<div class="pcard__body">` +
    (p.category ? `<span class="kicker">${esc(p.category)}</span>` : '') +
    `<h3>${esc(p.title)}</h3>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}` +
    `<span class="pcard__meta">${fmt(p.ts, lang)} · ${T[lang].read}</span></div></a>`;
}

export async function blogHtml(context, lang) {
  const url = new URL(context.request.url);
  let posts = [];
  try { posts = await cachedPosts(context); } catch { posts = []; }
  if (!posts.length) return `<p class="board__empty">${T[lang].empty}</p>`;
  const pages = Math.ceil(posts.length / PAGE_SIZE);
  const pg = Math.min(pages, Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1));
  const rows = posts.slice((pg - 1) * PAGE_SIZE, pg * PAGE_SIZE);
  const base = (lang === 'en' ? '/en' : '') + '/blog/';
  const link = (p) => base + (p > 1 ? '?page=' + p : '') + '#posts';
  let html = `<p class="board__count">${T[lang].total(posts.length)}</p>`;
  html += `<div class="board__grid">${rows.map((p, i) => card(p, lang, i)).join('')}</div>`;
  if (pages > 1) {
    html += `<nav class="board__pager" aria-label="${T[lang].page}">` +
      (pg > 1 ? `<a href="${link(pg - 1)}" rel="prev">← ${T[lang].prev}</a>` : '<span></span>') +
      `<span class="board__pages">${Array.from({ length: pages }, (_, i) => i + 1).map((i) => i === pg ? `<b aria-current="page">${i}</b>` : `<a href="${link(i)}">${i}</a>`).join('')}</span>` +
      (pg < pages ? `<a href="${link(pg + 1)}" rel="next">${T[lang].next} →</a>` : '<span></span>') + '</nav>';
  }
  return html;
}

export async function blogRoute(context, lang) {
  const { request, env } = context;
  const page = await env.ASSETS.fetch(new URL((lang === 'en' ? '/en' : '') + '/blog/', request.url));
  if (!page.ok) return page;
  const html = await blogHtml(context, lang);
  const res = new HTMLRewriter().on('[data-blog]', { element(el) { el.setInnerContent(html, { html: true }); } }).transform(page);
  const out = new Response(res.body, res);
  out.headers.set('cache-control', 'public, max-age=0, must-revalidate');
  out.headers.delete('etag');
  return out;
}
