// Journal(글) 공용 모듈 — 서버(Pages Functions)와 관리자 화면이 함께 씁니다.
// 글 본문은 간단한 마크다운으로 저장하고, 화면에 보일 때 HTML로 바꿉니다.

export const CATS = {
  mind: ['마음·정서', 'Heart & Emotions'],
  parenting: ['보호자·양육', 'Parenting'],
  education: ['전인교육', 'Education'],
  wellness: ['웰니스', 'Wellness'],
  news: ['소식·이벤트', 'News & Events'],
  work: ['강연·활동', 'Talks & Work'],
};

export function catName(key, lang) {
  const c = CATS[key];
  return c ? c[lang === 'en' ? 1 : 0] : '';
}

export function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 주소 규칙: 소문자 영문·숫자·한글·하이픈, 80자까지
export function slugify(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFC')
    .replace(/['"’‘“”]/g, '')
    .replace(/[^a-z0-9가-힣]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

export function validSlug(s) {
  return typeof s === 'string' && /^[a-z0-9가-힣]+(?:-[a-z0-9가-힣]+)*$/.test(s) && s.length <= 80;
}

function safeUrl(u) {
  u = String(u || '').trim();
  if (/^https?:\/\//i.test(u) || /^\/(?!\/)/.test(u) || /^mailto:/i.test(u) || /^#/.test(u)) return u;
  return null;
}

function youtubeId(u) {
  const m = String(u).match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

// 한 줄 안의 꾸밈: **굵게**, *기울임*, [글자](주소), 줄바꿈
function inline(text) {
  let s = esc(text);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, label, href) => {
    const u = safeUrl(href.replace(/&amp;/g, '&'));
    if (!u) return label;
    const ext = /^https?:/i.test(u);
    return `<a href="${esc(u)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s;
}

// 마크다운 → HTML (허용한 형식만, 나머지 HTML은 모두 글자로 보임)
export function renderMarkdown(md) {
  const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let para = [];
  let list = null; // { tag, items }
  let quote = [];
  const flushPara = () => { if (para.length) { out.push('<p>' + para.map(inline).join('<br>') + '</p>'); para = []; } };
  const flushList = () => { if (list) { out.push(`<${list.tag}>` + list.items.map((i) => '<li>' + inline(i) + '</li>').join('') + `</${list.tag}>`); list = null; } };
  const flushQuote = () => { if (quote.length) { out.push('<blockquote><p>' + quote.map(inline).join('<br>') + '</p></blockquote>'); quote = []; } };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    const t = line.trim();
    if (!t) { flushAll(); continue; }
    let m;
    if ((m = t.match(/^(#{2,3})\s+(.+)$/))) { flushAll(); const h = m[1].length; out.push(`<h${h}>${inline(m[2])}</h${h}>`); continue; }
    if (/^(-{3,}|\*{3,})$/.test(t)) { flushAll(); out.push('<hr>'); continue; }
    if ((m = t.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      flushAll();
      const u = safeUrl(m[2]);
      if (u) out.push(`<figure><img src="${esc(u)}" alt="${esc(m[1])}" loading="lazy">${m[1] ? `<figcaption>${esc(m[1])}</figcaption>` : ''}</figure>`);
      continue;
    }
    const yt = youtubeId(t);
    if (yt && t.split(/\s+/).length === 1) {
      flushAll();
      out.push(`<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${yt}" title="YouTube video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`);
      continue;
    }
    if ((m = t.match(/^>\s?(.*)$/))) { flushPara(); flushList(); quote.push(m[1]); continue; }
    if ((m = t.match(/^[-*]\s+(.+)$/))) { flushPara(); flushQuote(); if (!list || list.tag !== 'ul') { flushList(); list = { tag: 'ul', items: [] }; } list.items.push(m[1]); continue; }
    if ((m = t.match(/^\d+[.)]\s+(.+)$/))) { flushPara(); flushQuote(); if (!list || list.tag !== 'ol') { flushList(); list = { tag: 'ol', items: [] }; } list.items.push(m[1]); continue; }
    flushList(); flushQuote();
    para.push(t);
  }
  flushAll();
  return out.join('\n');
}

// 요약이 비어 있을 때 본문 앞부분으로 만듭니다
export function excerpt(md, n = 120) {
  const text = String(md || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+|^>\s?|^[-*]\s+|^\d+[.)]\s+/gm, '')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > n ? text.slice(0, n).replace(/\s+\S*$/, '') + '…' : text;
}

// 글을 읽는 데 걸리는 시간(분)
export function readingMinutes(md, lang) {
  const text = String(md || '');
  const n = lang === 'en' ? text.split(/\s+/).filter(Boolean).length / 220 : text.replace(/\s/g, '').length / 500;
  return Math.max(1, Math.round(n));
}

export function postPath(post) {
  return (post.lang === 'en' ? '/en' : '') + '/journal/' + encodeURIComponent(post.slug) + '/';
}
