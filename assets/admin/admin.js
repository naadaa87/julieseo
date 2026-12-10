/* 서영주 홈페이지 Admin — KPI 대시보드와 예약·신청 관리 */
(function () {
'use strict';

/* ---------- 이름표 ---------- */
var PAGE_NAME = { '/': '홈', '/about/': '소개', '/wellness/': '웰니스', '/education/': '전인교육', '/ventures/': '사업', '/speaking/': '활동', '/journal/': '콘텐츠', '/partnership/': '제휴·협업', '/contact/': '문의·예약', '/privacy/': '개인정보처리방침' };
var SRC_NAME = { direct: '직접 방문', naver: '네이버 검색', naver_blog: '네이버 블로그', google: '구글', daum: '다음', other_search: '기타 검색', instagram: '인스타그램', kakao: '카카오톡', facebook: '페이스북', threads: '스레드', youtube: '유튜브', elior: '엘리오르 홈페이지', megaspot: '메가스팟 홈페이지', email: '이메일', campaign: '캠페인(UTM)', other: '기타 사이트' };
var SEARCH = ['naver', 'google', 'daum', 'other_search'];
var CLICK_NAME = { 'out:kakao': '카카오톡 채널', 'out:instagram': '인스타그램', 'out:elior': '엘리오르 홈페이지', 'out:megaspot': '메가스팟 홈페이지', 'out:place': '네이버 플레이스(지도)', 'out:other': '기타 외부 링크', 'content:cardnews': '카드뉴스', 'content:blog': '블로그 글', 'content:freebies': '무료 자료(워크시트)', 'lang:en': '영어로 전환', 'lang:ko': '한국어로 전환' };
var CLICK_GROUP = [
  ['연락 채널', ['out:kakao', 'out:instagram']],
  ['콘텐츠', ['content:cardnews', 'content:blog', 'content:freebies']],
  ['사업·외부 사이트', ['out:elior', 'out:megaspot', 'out:place', 'out:other']],
  ['언어 전환', ['lang:en', 'lang:ko']]
];
var TYPE_NAME = { booking: '상담·방문 예약', waitlist: '웰니스 사전 신청', partnership: '제휴·협업 제안' };
var STATUS_NAME = { new: '신규', contacted: '연락함', progress: '진행 중', done: '완료', hold: '보류', spam: '스팸' };
var DETAIL_NAME = { category: '항목', date: '희망 날짜', time: '시간대', people: '인원', child_age: '아이 나이·학년', interests: '관심 프로그램', language: '진행 언어', org: '소속', when: '희망 시기' };
var INTEREST_NAME = { yoga_pilates: '요가·필라테스', kpop_dance: 'K-pop 댄스', mind_workshop: '마음 웰니스 워크숍', wine_social: '와인 & 대화', book_club: '북클럽', creative: '플라워·크리에이티브' };
var DEVICE_NAME = { desktop: '데스크톱', mobile: '모바일', tablet: '태블릿' };
var DOW = ['일', '월', '화', '수', '목', '금', '토'];
var C1 = '#257de0', C2 = '#f47230';
var RAMP = ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'];
var FUNNEL = ['#84b9f3', '#338ced', '#1b64be'];

/* ---------- KPI 정의 (목표 달성 메뉴) ---------- */
var GOALS = [
  { no: 1, name: '퍼스널브랜딩 강화', desc: '서영주라는 이름을 더 많은 사람이 찾아오고 기억하게 합니다.', kpis: [
    { key: 'visitors', name: '월 방문자', unit: '명', def: '이번 달 홈페이지에 들어온 고유 방문자 수(같은 브라우저는 1명)' },
    { key: 'profile_views', name: '소개·활동 페이지 조회', unit: '회', def: '소개(/about), 활동(/speaking) 페이지 조회수 합계(한·영)' },
    { key: 'instagram_clicks', name: '인스타그램 이동', unit: '회', def: '홈페이지에서 인스타그램 링크를 누른 횟수' },
    { key: 'search_sessions', name: '검색 유입 방문', unit: '회', def: '네이버·구글·다음 등 검색으로 들어온 방문 수' }
  ] },
  { no: 2, name: '제휴·협업 강화', desc: '사람, 단체, 기업이 함께하자고 먼저 연락해 오게 합니다.', kpis: [
    { key: 'partnership_subs', name: '제휴·협업 제안 접수', unit: '건', def: '제휴 페이지 양식으로 들어온 제안 수(스팸 제외)' },
    { key: 'speaking_subs', name: '강연·통역 섭외 문의', unit: '건', def: '제휴 제안 중 유형이 통역·사회·강연 섭외인 건' },
    { key: 'partnership_visitors', name: '제휴 페이지 방문자', unit: '명', def: '제휴·협업 페이지를 본 고유 방문자 수' },
    { key: 'partnership_cvr', name: '제휴 페이지 전환율', unit: '%', pct: true, def: '제휴 제안 접수 ÷ 제휴 페이지 방문자 × 100' }
  ] },
  { no: 3, name: '웰니스·전인교육 플랫폼', desc: '웰니스 커뮤니티와 전인교육을 찾는 사람을 모읍니다.', kpis: [
    { key: 'waitlist_subs', name: '웰니스 사전 신청', unit: '건', def: '웰니스 페이지 사전 신청 양식 접수 수' },
    { key: 'booking_subs', name: '상담·방문 예약 신청', unit: '건', def: '문의 페이지 예약 신청 양식 접수 수' },
    { key: 'program_views', name: '웰니스·전인교육 조회', unit: '회', def: '웰니스(/wellness), 전인교육(/education) 페이지 조회수 합계' },
    { key: 'content_clicks', name: '콘텐츠 이용', unit: '회', def: '카드뉴스, 블로그 글, 무료 자료 링크를 누른 횟수' }
  ] }
];

/* ---------- 유틸 ---------- */
var $ = function (s, el) { return (el || document).querySelector(s); };
var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
var esc = function (v) { return String(v === null || v === undefined ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var fmt = function (n, d) { if (n === null || n === undefined || isNaN(n)) return '–'; return Number(n).toLocaleString('ko-KR', { maximumFractionDigits: d === undefined ? 0 : d }); };
var pct = function (a, b, d) { return b ? a / b * 100 : null; };
var dur = function (s) { if (s === null || isNaN(s)) return '–'; s = Math.round(s); var m = Math.floor(s / 60); return m ? m + '분 ' + (s % 60) + '초' : s + '초'; };
var kstNow = function () { return new Date(Date.now() + 9 * 3600e3); };
var dayStr = function (d) { return d.toISOString().slice(0, 10); };
var addDays = function (day, n) { var d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return dayStr(d); };
var mdLabel = function (day) { var p = day.split('-'); return +p[1] + '/' + +p[2]; };
var dateTime = function (ts) { var d = new Date(ts + 9 * 3600e3); return d.toISOString().slice(0, 10).replace(/-/g, '.') + ' ' + d.toISOString().slice(11, 16); };
var pageKey = function (path) { return path.indexOf('/en/') === 0 ? path.slice(3) : path; };
var pageName = function (path) { var k = pageKey(path); return PAGE_NAME[k] || k; };
var clickName = function (l) { if (CLICK_NAME[l]) return CLICK_NAME[l]; if (l.indexOf('cta:') === 0) { var p = l.slice(4).split('#'); return '버튼 → ' + (PAGE_NAME[p[0]] || p[0]) + (p[1] ? ' #' + p[1] : ''); } if (l.indexOf('form:') === 0) return TYPE_NAME[l.slice(5)] || l; return l; };
var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };

function toast(text) {
  var t = document.createElement('div'); t.className = 'toast'; t.textContent = text; document.body.appendChild(t);
  setTimeout(function () { t.remove(); }, 2400);
}

function api(path, opt) {
  opt = opt || {};
  if (opt.body && typeof opt.body !== 'string') { opt.body = JSON.stringify(opt.body); opt.headers = { 'content-type': 'application/json' }; }
  opt.credentials = 'same-origin';
  return fetch(path, opt).then(function (r) {
    if (r.status === 401) { showLogin(); throw new Error('auth'); }
    return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.error || 'error'); e.data = j; throw e; } return j; });
  });
}

/* ---------- 기간 ---------- */
var state = { from: null, to: null, stats: null, month: null, settings: null, metric: 'uv', merge: true, sub: { type: '', status: '', q: '', page: 1 } };

function presetRange(v) {
  var today = dayStr(kstNow());
  if (v === 'today') return [today, today];
  if (v === 'yesterday') { var y = addDays(today, -1); return [y, y]; }
  if (v === 'month') return [today.slice(0, 8) + '01', today];
  if (v === 'lastmonth') { var first = today.slice(0, 8) + '01'; var end = addDays(first, -1); return [end.slice(0, 8) + '01', end]; }
  var n = parseInt(v, 10) || 30; return [addDays(today, -(n - 1)), today];
}

function setRange() {
  var v = $('#preset').value;
  $('#custom').hidden = v !== 'custom';
  if (v === 'custom') {
    if (!$('#from').value) { var r = presetRange('30'); $('#from').value = r[0]; $('#to').value = r[1]; }
    state.from = $('#from').value; state.to = $('#to').value;
  } else {
    var r2 = presetRange(v); state.from = r2[0]; state.to = r2[1];
  }
  LS.set('jadm_preset', v);
}

function loadStats(force) {
  if (!force && state.stats && state.stats.range.from === state.from && state.stats.range.to === state.to) return Promise.resolve(state.stats);
  $('#view').classList.add('loading');
  return api('/api/admin/stats?from=' + state.from + '&to=' + state.to).then(function (s) {
    state.stats = s; $('#view').classList.remove('loading'); updatePending(s.pending); return s;
  });
}
function loadMonth(force) {
  var today = dayStr(kstNow()), from = today.slice(0, 8) + '01';
  if (!force && state.month && state.month.range.to === today) return Promise.resolve(state.month);
  return api('/api/admin/stats?lite=1&from=' + from + '&to=' + today).then(function (s) { state.month = s; return s; });
}
function loadSettings(force) {
  if (!force && state.settings) return Promise.resolve(state.settings);
  return api('/api/admin/settings').then(function (s) { state.settings = s; return s; });
}
function updatePending(n) {
  var el = $('#pending-count'); el.hidden = !n; el.textContent = n > 99 ? '99+' : n;
}

/* ---------- 파생 지표 ---------- */
function derive(s) {
  var c = s.cur;
  return {
    uv: c.visitors, ss: c.sessions, pv: c.pageviews,
    pps: c.sessions ? c.pageviews / c.sessions : null,
    eng: c.sessions ? c.engagedSeconds / c.sessions : null,
    bounce: pct(c.bounces, c.sessions),
    subs: c.submissions, cvr: pct(c.submissions, c.visitors),
    newv: c.newVisitors, ret: Math.max(0, c.visitors - c.newVisitors)
  };
}
function derivePrev(s) {
  if (!s.prev) return {};
  var p = s.prev;
  return {
    uv: p.visitors, ss: p.sessions, pv: p.pageviews,
    pps: p.sessions ? p.pageviews / p.sessions : null,
    eng: p.sessions ? p.engagedSeconds / p.sessions : null,
    bounce: pct(p.bounces, p.sessions),
    subs: p.submissions, cvr: pct(p.submissions, p.visitors),
    newv: p.newVisitors, ret: Math.max(0, p.visitors - p.newVisitors)
  };
}

function goalValues(s) {
  var pv = function (keys) { return s.pages.filter(function (p) { return keys.indexOf(pageKey(p.path)) > -1; }).reduce(function (a, p) { return a + p.pv; }, 0); };
  var pvis = function (key) { var r = s.pageVisitors.find(function (p) { return p.page === key; }); return r ? r.uv : 0; };
  var clicks = function (pred) { return s.actions.filter(function (a) { return a.type === 'click' && pred(a.label || ''); }).reduce(function (x, a) { return x + a.n; }, 0); };
  var subs = s.cur.subsByType || {};
  var speaking = (s.partnerCats || []).filter(function (c) { return /통역|Interpreting/.test(c.cat || ''); }).reduce(function (a, c) { return a + c.n; }, 0);
  var pvVis = pvis('/partnership/');
  return {
    visitors: s.cur.visitors,
    profile_views: pv(['/about/', '/speaking/']),
    instagram_clicks: clicks(function (l) { return l === 'out:instagram'; }),
    search_sessions: s.sources.filter(function (x) { return SEARCH.indexOf(x.src) > -1; }).reduce(function (a, x) { return a + x.ss; }, 0),
    partnership_subs: subs.partnership || 0,
    speaking_subs: speaking,
    partnership_visitors: pvVis,
    partnership_cvr: pvVis ? (subs.partnership || 0) / pvVis * 100 : 0,
    waitlist_subs: subs.waitlist || 0,
    booking_subs: subs.booking || 0,
    program_views: pv(['/wellness/', '/education/']),
    content_clicks: clicks(function (l) { return l.indexOf('content:') === 0; })
  };
}

/* ---------- 그리기: 공통 조각 ---------- */
function deltaHtml(cur, prev, lowerIsBetter, isPct) {
  if (prev === undefined || prev === null || cur === null) return '<div class="tile__delta">–</div>';
  if (!prev && !cur) return '<div class="tile__delta">변화 없음 <span>이전 기간 대비</span></div>';
  if (!prev) return '<div class="tile__delta up">▲ 새로 생김 <span>이전 기간 0</span></div>';
  var diff = isPct ? cur - prev : (cur - prev) / prev * 100;
  if (Math.abs(diff) < 0.05) return '<div class="tile__delta">변화 없음 <span>이전 기간 대비</span></div>';
  var good = lowerIsBetter ? diff < 0 : diff > 0;
  var txt = (diff > 0 ? '▲ ' : '▼ ') + fmt(Math.abs(diff), 1) + (isPct ? '%p' : '%');
  return '<div class="tile__delta ' + (good ? 'up' : 'down') + '">' + txt + ' <span>이전 기간 대비</span></div>';
}
function tile(label, value, unit, cur, prev, opts) {
  opts = opts || {};
  return '<div class="tile"><div class="tile__label">' + esc(label) + (opts.tip ? ' <span class="help" tabindex="0" data-tip="' + esc(opts.tip) + '">?</span>' : '') + '</div>' +
    '<div class="tile__value">' + value + (unit ? '<small>' + unit + '</small>' : '') + '</div>' +
    deltaHtml(cur, prev, opts.lower, opts.isPct) + (opts.spark ? sparkSvg(opts.spark) : '') + '</div>';
}
function sparkSvg(vals) {
  if (!vals || vals.length < 2) return '';
  var max = Math.max.apply(null, vals) || 1, w = 100, h = 30;
  var pts = vals.map(function (v, i) { return (i / (vals.length - 1) * w).toFixed(1) + ',' + (h - 2 - v / max * (h - 4)).toFixed(1); }).join(' ');
  return '<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="' + C1 + '" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
}
function card(title, desc, body, right) {
  return '<section class="card"><div class="card__head"><div><h2 class="card__title">' + esc(title) + '</h2>' + (desc ? '<p class="card__desc">' + esc(desc) + '</p>' : '') + '</div>' + (right || '') + '</div>' + body + '</section>';
}
function bars(rows, opt) {
  opt = opt || {};
  if (!rows.length) return '<div class="empty">아직 데이터가 없습니다</div>';
  var max = Math.max.apply(null, rows.map(function (r) { return r.value; })) || 1;
  return '<div class="bars">' + rows.map(function (r) {
    return '<div class="bar" title="' + esc(r.label) + ': ' + fmt(r.value) + '"><span class="bar__label">' + esc(r.label) + '</span><span class="bar__val">' + fmt(r.value) + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + '</span><div class="bar__track"><div class="bar__fill" style="width:' + (r.value / max * 100).toFixed(1) + '%' + (opt.color ? ';background:' + opt.color : '') + '"></div></div></div>';
  }).join('') + '</div>';
}

/* ---------- 선 그래프 (일별 추이, 호버 툴팁) ---------- */
function fillDays(from, to) { var out = [], d = from; while (d <= to) { out.push(d); d = addDays(d, 1); } return out; }
function dailySeries(s, metric) {
  var days = fillDays(s.range.from, s.range.to), map = {};
  if (metric === 'subs') s.dailySubs.forEach(function (r) { map[r.day] = r.n; });
  else s.daily.forEach(function (r) { map[r.day] = r[metric]; });
  return days.map(function (d) { return { day: d, v: map[d] || 0 }; });
}
function lineChart(el, data, name, unit) {
  var draw = function () {
    var W = el.clientWidth, H = el.clientHeight;
    if (!W) return;
    var pl = 40, pr = 12, pt = 14, pb = 26, iw = W - pl - pr, ih = H - pt - pb;
    var max = Math.max.apply(null, data.map(function (d) { return d.v; }));
    var step = niceStep(max);
    var top = Math.max(step * 4, step * Math.ceil(max / step)) || 4;
    var x = function (i) { return pl + (data.length === 1 ? iw / 2 : i / (data.length - 1) * iw); };
    var y = function (v) { return pt + ih - v / top * ih; };
    var g = '';
    for (var t = 0; t <= top; t += top / 4) g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>';
    var yl = '';
    for (var t2 = 0; t2 <= top; t2 += top / 4) yl += '<text x="' + (pl - 8) + '" y="' + (y(t2) + 4) + '" text-anchor="end">' + fmt(t2) + '</text>';
    var every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(iw / 56))));
    var last = data.length - 1;
    var xl = data.map(function (d, i) {
      var show = i === last || (i % every === 0 && last - i >= every * 0.8);
      return show ? '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="' + (i === 0 && data.length > 1 ? 'start' : i === last && data.length > 1 ? 'end' : 'middle') + '">' + mdLabel(d.day) + '</text>' : '';
    }).join('');
    var line = data.map(function (d, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(d.v).toFixed(1); }).join(' ');
    var area = line + ' L' + x(data.length - 1).toFixed(1) + ' ' + y(0) + ' L' + x(0).toFixed(1) + ' ' + y(0) + ' Z';
    var dots = data.length <= 31 ? data.map(function (d, i) { return '<circle cx="' + x(i) + '" cy="' + y(d.v) + '" r="2.5" fill="' + C1 + '"/>'; }).join('') : '';
    el.innerHTML = '<svg role="img" aria-label="' + esc(name) + ' 일별 추이"><g class="grid">' + g + '</g><g class="axis">' + yl + xl + '</g>' +
      '<path d="' + area + '" fill="' + C1 + '" fill-opacity=".08"/><path d="' + line + '" fill="none" stroke="' + C1 + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' + dots +
      '<line class="cross" x1="0" x2="0" y1="' + pt + '" y2="' + (pt + ih) + '" stroke="#1F1D2B" stroke-opacity=".25" visibility="hidden"/><circle class="hdot" r="5" fill="' + C1 + '" stroke="#fff" stroke-width="2" visibility="hidden"/>' +
      '<rect x="' + pl + '" y="0" width="' + iw + '" height="' + H + '" fill="transparent" class="hit"/></svg><div class="tip" hidden></div>';
    var svg = el.querySelector('svg'), tip = el.querySelector('.tip'), cross = svg.querySelector('.cross'), hd = svg.querySelector('.hdot');
    var move = function (ev) {
      var r = svg.getBoundingClientRect(), mx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      var i = Math.round((mx - pl) / (iw || 1) * (data.length - 1)); i = Math.max(0, Math.min(data.length - 1, i));
      var d = data[i], cx = x(i), cy = y(d.v);
      cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
      hd.setAttribute('cx', cx); hd.setAttribute('cy', cy); hd.setAttribute('visibility', 'visible');
      var dt = new Date(d.day + 'T00:00:00Z');
      var isToday = d.day === dayStr(kstNow());
      tip.innerHTML = mdLabel(d.day) + ' (' + DOW[dt.getUTCDay()] + ')' + (isToday ? ' · 오늘, 집계 중' : '') + '<br><b>' + fmt(d.v) + unit + '</b> ' + esc(name);
      tip.hidden = false; tip.style.left = Math.min(Math.max(cx, 70), W - 70) + 'px'; tip.style.top = cy + 'px';
    };
    var leave = function () { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); hd.setAttribute('visibility', 'hidden'); };
    svg.addEventListener('mousemove', move); svg.addEventListener('touchstart', move, { passive: true }); svg.addEventListener('mouseleave', leave);
  };
  draw();
  if (window.ResizeObserver) { var ro = new ResizeObserver(draw); ro.observe(el); }
}
function niceStep(max) {
  if (max <= 4) return 1;
  var raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

/* ---------- 히트맵 (요일 × 시간) ---------- */
function heatmap(s) {
  var m = {}, max = 0;
  s.heat.forEach(function (r) { m[r.dow + '-' + r.hour] = r.n; if (r.n > max) max = r.n; });
  if (!max) return '<div class="empty">아직 데이터가 없습니다</div>';
  var order = [1, 2, 3, 4, 5, 6, 0], html = '<div class="heat" role="img" aria-label="요일·시간대별 페이지뷰"><span></span>';
  for (var h = 0; h < 24; h++) html += '<span class="h">' + (h % 3 === 0 ? h : '') + '</span>';
  order.forEach(function (d) {
    html += '<span class="d">' + DOW[d] + '</span>';
    for (var h2 = 0; h2 < 24; h2++) {
      var v = m[d + '-' + h2] || 0, idx = v ? Math.min(RAMP.length - 1, Math.floor(v / max * (RAMP.length - 0.01))) : -1;
      html += '<span class="c" title="' + DOW[d] + '요일 ' + h2 + '시: 페이지뷰 ' + fmt(v) + '"' + (idx > -1 ? ' style="background:' + RAMP[idx] + '"' : '') + '></span>';
    }
  });
  html += '</div><div class="heat-legend">적음 ' + RAMP.map(function (c) { return '<span style="background:' + c + '"></span>'; }).join('') + ' 많음 <span style="width:auto;margin-left:auto">한국 시간 기준</span></div>';
  return html;
}

/* ---------- 퍼널 ---------- */
function funnel(steps) {
  var top = steps[0].v || 0;
  if (!top) return '<div class="empty">아직 데이터가 없습니다</div>';
  return '<div class="funnel">' + steps.map(function (st, i) {
    var w = top ? st.v / top * 100 : 0, prev = i ? steps[i - 1].v : null;
    var rate = i === 0 ? '<b>100%</b>' : '<b>' + (prev ? fmt(st.v / prev * 100, 1) : 0) + '%</b><br>이전 단계 대비';
    return '<div class="fstep"><span>' + esc(st.label) + '</span><div class="fstep__bar"><div style="width:' + Math.max(w, 0.5) + '%;background:' + FUNNEL[i] + '">' + fmt(st.v) + '명</div></div><span class="fstep__rate">' + rate + '</span></div>';
  }).join('') + '</div><p class="card__desc" style="margin-top:12px">페이지 방문 → 신청 완료 전체 전환율 <b>' + fmt(steps[2].v / top * 100, 1) + '%</b></p>';
}

/* ---------- 화면: 대시보드 ---------- */
var VIEWS = {};
VIEWS.overview = {
  title: '대시보드', sub: function () { return rangeText(); },
  render: function () {
    return Promise.all([loadStats(), loadMonth(), loadSettings()]).then(function (r) {
      var s = r[0], d = derive(s), p = derivePrev(s);
      var spark = function (m) { return dailySeries(s, m).map(function (x) { return x.v; }); };
      var html = '';
      if (s.pending) html += '<a class="alert" href="#submissions">처리를 기다리는 신규 신청이 ' + fmt(s.pending) + '건 있습니다<span>확인하기 →</span></a>';
      if (!s.cur.pageviews && !s.prev.pageviews) html += '<div class="alert alert--info">아직 집계된 방문이 없습니다. 홈페이지에 방문이 생기면 이곳에 바로 쌓입니다.</div>';
      html += '<div class="grid g4">' +
        tile('방문자', fmt(d.uv), '명', d.uv, p.uv, { tip: '기간 안에 들어온 고유 방문자 수. 같은 브라우저는 여러 번 와도 1명입니다.', spark: spark('uv') }) +
        tile('방문 수', fmt(d.ss), '회', d.ss, p.ss, { tip: '30분 넘게 활동이 없으면 새 방문으로 셉니다.', spark: spark('ss') }) +
        tile('페이지뷰', fmt(d.pv), '회', d.pv, p.pv, { tip: '페이지가 열린 전체 횟수(조회수).', spark: spark('pv') }) +
        tile('신청 접수', fmt(d.subs), '건', d.subs, p.subs, { tip: '상담·방문 예약, 웰니스 사전 신청, 제휴 제안을 합친 수(스팸 제외).', spark: spark('subs') }) +
        tile('신청 전환율', fmt(d.cvr, 1), '%', d.cvr, p.cvr, { isPct: true, tip: '신청 접수 ÷ 방문자 × 100' }) +
        tile('방문당 페이지', fmt(d.pps, 1), '쪽', d.pps, p.pps, { tip: '페이지뷰 ÷ 방문 수' }) +
        tile('평균 참여 시간', dur(d.eng), '', d.eng, p.eng, { tip: '방문 한 번에 화면을 실제로 보고 있던 평균 시간.' }) +
        tile('이탈률', fmt(d.bounce, 1), '%', d.bounce, p.bounce, { lower: true, isPct: true, tip: '한 페이지만 보고 나간 방문의 비율. 낮을수록 좋습니다.' }) +
        '</div>';
      html += '<div class="section">' + card('일별 추이', '기간 안의 날짜별 변화', '<div class="chart" id="trend"></div>', metricSeg()) + '</div>';
      html += '<h2 class="section-title">이번 달 목표 달성 <a href="#goals" style="float:right;font-weight:600;color:var(--accent-deep)">목표 관리 →</a></h2>' + goalCards(r[1], r[2], true);
      var pages = mergePages(s).sort(function (a, b) { return b.pv - a.pv; }).slice(0, 6).map(function (x) { return { label: x.name, value: x.pv }; });
      var src = sourceRows(s).slice(0, 6).map(function (x) { return { label: x.name, value: x.ss }; });
      html += '<div class="grid g2 section">' + card('많이 본 페이지', '조회수 기준', bars(pages), '<a class="btn btn--ghost btn--sm" href="#pages">전체</a>') + card('유입 채널', '방문 수 기준', bars(src), '<a class="btn btn--ghost btn--sm" href="#sources">전체</a>') + '</div>';
      var byType = s.cur.subsByType || {};
      var typeRows = Object.keys(TYPE_NAME).map(function (k) { return { label: TYPE_NAME[k], value: byType[k] || 0 }; });
      var recent = s.recent.length ? '<div class="table-wrap"><table class="clickable"><tbody>' + s.recent.map(function (r) {
        return '<tr data-id="' + r.id + '"><td><span class="type">' + esc(TYPE_NAME[r.type]) + '</span><span class="sub">' + dateTime(r.ts) + '</span></td><td>' + esc(r.name) + '</td><td class="n">' + statusChip(r.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">아직 들어온 신청이 없습니다</div>';
      html += '<div class="grid g2 section">' + card('신청 유형별 접수', '선택한 기간, 스팸 제외', bars(typeRows, { color: C2 })) + card('최근 신청', '', recent, '<a class="btn btn--ghost btn--sm" href="#submissions">관리</a>') + '</div>';
      $('#view').innerHTML = html;
      drawTrend(s);
      $$('#view tr[data-id]').forEach(function (tr) { tr.addEventListener('click', function () { location.hash = '#submissions'; setTimeout(function () { openSubmission(+tr.dataset.id); }, 300); }); });
    });
  }
};
function metricSeg() {
  var opts = [['uv', '방문자'], ['ss', '방문 수'], ['pv', '페이지뷰'], ['subs', '신청']];
  return '<div class="seg" role="group" aria-label="지표 선택">' + opts.map(function (o) { return '<button type="button" data-metric="' + o[0] + '" aria-pressed="' + (state.metric === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
}
function drawTrend(s) {
  var el = $('#trend'); if (!el) return;
  var names = { uv: ['방문자', '명'], ss: ['방문', '회'], pv: ['페이지뷰', '회'], subs: ['신청', '건'] };
  lineChart(el, dailySeries(s, state.metric), names[state.metric][0], names[state.metric][1]);
  $$('[data-metric]').forEach(function (b) {
    b.onclick = function () { state.metric = b.dataset.metric; $$('[data-metric]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); drawTrend(s); };
  });
}
function rangeText() {
  if (!state.from) return '';
  var t = state.from === state.to ? state.from : state.from + ' ~ ' + state.to;
  var s = state.stats;
  return t.replace(/-/g, '.') + (s && s.range.from === state.from ? ' · 비교: ' + (s.range.prevFrom === s.range.prevTo ? s.range.prevFrom : s.range.prevFrom + ' ~ ' + s.range.prevTo).replace(/-/g, '.') : '');
}

/* ---------- 목표 카드 ---------- */
function goalCards(month, settings, compact) {
  var v = goalValues(month), targets = (settings && settings.targets) || {};
  var today = month.range.to, dim = new Date(Date.UTC(+today.slice(0, 4), +today.slice(5, 7), 0)).getUTCDate();
  var elapsed = +today.slice(8, 10) / dim;
  return '<div class="grid g3">' + GOALS.map(function (g) {
    return '<section class="card goal"><div class="goal__head"><span class="goal__no">' + g.no + '</span><div><h2 class="card__title">' + esc(g.name) + '</h2>' + (compact ? '' : '<p class="card__desc">' + esc(g.desc) + '</p>') + '</div></div>' +
      g.kpis.map(function (k) {
        var val = v[k.key], tg = targets[k.key];
        var shown = k.pct ? fmt(val, 1) : fmt(val);
        var body = '<div class="kpi"><div class="kpi__row"><span class="kpi__name">' + esc(k.name) + ' <span class="help" tabindex="0" data-tip="' + esc(k.def) + '">?</span></span><span class="kpi__val">' + shown + k.unit + (tg ? ' <small>/ ' + fmt(tg) + k.unit + '</small>' : '') + '</span></div>';
        if (tg) {
          var ratio = val / tg, pace = k.pct ? 1 : elapsed;
          body += '<div class="meter" role="img" aria-label="' + esc(k.name) + ' 목표 대비 ' + fmt(ratio * 100) + '%"><div style="width:' + Math.min(100, ratio * 100).toFixed(1) + '%"></div>' + (k.pct ? '' : '<i style="left:calc(' + (pace * 100).toFixed(1) + '% - 1px)" title="오늘까지의 기대치"></i>') + '</div>';
          var ok = k.pct ? ratio >= 1 : ratio >= pace;
          body += '<div class="kpi__note ' + (ok ? 'ok' : 'behind') + '">' + (ok ? '✓ ' : '! ') + fmt(ratio * 100) + '% 달성 · ' + (k.pct ? (ok ? '목표 이상' : '목표보다 낮음') : (ok ? '이번 달 페이스 이상' : '페이스보다 느림 (기대치 ' + fmt(tg * pace) + k.unit + ')')) + '</div>';
        } else {
          body += '<div class="kpi__note">목표 미설정 · <a href="#goals" style="text-decoration:underline">설정하기</a></div>';
        }
        return body + '</div>';
      }).join('') + '</section>';
  }).join('') + '</div>';
}

VIEWS.goals = {
  title: '목표 달성', sub: function () { var t = dayStr(kstNow()); return t.slice(0, 7).replace('-', '년 ') + '월 1일부터 오늘까지 · 월간 목표 기준'; },
  render: function () {
    return Promise.all([loadMonth(), loadSettings()]).then(function (r) {
      var month = r[0], st = r[1], targets = st.targets || {}, v = goalValues(month);
      var html = '<div class="alert alert--info">홈페이지의 3대 목표를 월간 KPI로 나눠 관리합니다. 막대 위의 세로선은 오늘까지 와 있어야 할 기대치(페이스)입니다.</div>';
      html += goalCards(month, st, false);
      html += '<div class="section">' + card('월간 목표 설정', '처음 한 달은 비워 두고 실제 수치를 본 뒤 정하는 것을 권합니다. 0 또는 빈칸은 목표 없음으로 처리합니다.',
        '<form id="targets"><div class="form-grid">' + GOALS.map(function (g) {
          return g.kpis.map(function (k) { return '<label>' + esc(k.name) + ' <small>(' + k.unit + ' · 이번 달 ' + (k.pct ? fmt(v[k.key], 1) : fmt(v[k.key])) + k.unit + ')</small><input type="number" min="0" step="1" name="' + k.key + '" value="' + (targets[k.key] || '') + '" inputmode="numeric"></label>'; }).join('');
        }).join('') + '</div><div style="display:flex;gap:12px;align-items:center;margin-top:18px"><button class="btn btn--primary" type="submit">목표 저장</button><span class="saved" id="saved" hidden>저장했습니다</span></div></form>') + '</div>';
      html += '<div class="section">' + card('KPI 사전', '대시보드의 숫자가 무엇을 뜻하는지 정리했습니다.', kpiDefs()) + '</div>';
      $('#view').innerHTML = html;
      $('#targets').addEventListener('submit', function (e) {
        e.preventDefault();
        var t = {}; $$('#targets input').forEach(function (i) { if (i.value !== '' && +i.value > 0) t[i.name] = +i.value; });
        api('/api/admin/settings', { method: 'PUT', body: { targets: t } }).then(function () {
          state.settings = null; return loadSettings(true);
        }).then(function () { toast('목표를 저장했습니다'); route(); });
      });
    });
  }
};
function kpiDefs() {
  var rows = [
    ['방문자', '기간 안에 들어온 고유 방문자 수', '브라우저에 저장한 무작위 ID 기준. 다른 기기·브라우저는 따로 셉니다.'],
    ['방문 수', '방문(세션) 횟수', '30분 넘게 활동이 없으면 새 방문'],
    ['페이지뷰(조회수)', '페이지가 열린 횟수', '같은 페이지를 다시 열어도 1회씩 더함'],
    ['신규·재방문자', '기간 안에 처음 온 사람 / 전에 와 본 사람', '재방문자 = 방문자 − 신규 방문자'],
    ['평균 참여 시간', '방문 한 번에 화면을 실제로 본 시간', '다른 탭을 보는 시간은 빼고 셈'],
    ['이탈률', '한 페이지만 보고 나간 방문의 비율', '한 페이지 방문 ÷ 전체 방문'],
    ['평균 스크롤', '페이지를 얼마나 아래까지 내렸는지', '페이지별 최대 스크롤 위치의 평균'],
    ['유입 채널', '방문이 어디서 시작됐는지', '이전 사이트 주소, UTM, 인스타그램·카카오톡 앱 내 브라우저로 판단'],
    ['양식 작성 시작', '신청 양식에 무언가를 입력하기 시작한 방문자', '퍼널의 두 번째 단계'],
    ['신청 접수', '예약·사전신청·제휴 제안이 서버에 저장된 수', '스팸 상태로 바꾼 건은 제외'],
    ['신청 전환율', '방문자 중 신청까지 한 비율', '신청 접수 ÷ 방문자 × 100'],
    ['첫 응답 시간', '접수부터 상태를 처음 바꾼 때까지 걸린 시간', '신규 → 연락함·진행 중 등으로 바꾼 시점 기준']
  ];
  return '<div class="table-wrap"><table class="defs"><thead><tr><th>지표</th><th>뜻</th><th>계산 방법</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="muted">' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></div>';
}

/* ---------- 화면: 방문자 ---------- */
VIEWS.traffic = {
  title: '방문자', sub: function () { return rangeText(); },
  render: function () {
    return loadStats().then(function (s) {
      var d = derive(s), p = derivePrev(s);
      var html = '<div class="grid g4">' +
        tile('방문자', fmt(d.uv), '명', d.uv, p.uv) + tile('신규 방문자', fmt(d.newv), '명', d.newv, p.newv) +
        tile('재방문자', fmt(d.ret), '명', d.ret, p.ret, { tip: '기간 전에 이미 와 본 적이 있는 방문자' }) + tile('방문 수', fmt(d.ss), '회', d.ss, p.ss) + '</div>';
      html += '<div class="section">' + card('일별 추이', '', '<div class="chart" id="trend"></div>', metricSeg()) + '</div>';
      var nv = d.newv, rv = d.ret, tot = nv + rv;
      var split = tot ? '<div class="stack" role="img" aria-label="신규 ' + fmt(nv) + '명, 재방문 ' + fmt(rv) + '명"><div style="flex:' + nv + '"></div><div style="flex:' + rv + '"></div></div><div class="legend"><span><i style="background:' + C1 + '"></i>신규 ' + fmt(nv) + '명 (' + fmt(nv / tot * 100) + '%)</span><span><i style="background:' + C2 + '"></i>재방문 ' + fmt(rv) + '명 (' + fmt(rv / tot * 100) + '%)</span></div>' : '<div class="empty">아직 데이터가 없습니다</div>';
      var dev = s.devices.map(function (r) { return { label: DEVICE_NAME[r.k] || r.k, value: r.n }; }).sort(function (a, b) { return b.value - a.value; });
      var lang = s.langs.map(function (r) { return { label: r.k === 'en' ? '영어 페이지' : '한국어 페이지', value: r.n }; });
      var ctry = s.countries.map(function (r) { return { label: countryName(r.k), value: r.n }; });
      html += '<div class="grid g2 section">' + card('신규 · 재방문', '방문자 기준', split) + card('기기', '방문자 기준', bars(dev)) + '</div>';
      html += '<div class="grid g2 section">' + card('언어', '페이지뷰 기준 · 외국인 관심도를 보는 지표', bars(lang)) + card('국가', '방문자 기준 상위 10개국', bars(ctry)) + '</div>';
      html += '<div class="section">' + card('요일·시간대별 방문', '페이지뷰 기준. 콘텐츠를 올리거나 광고를 켤 시간을 정할 때 참고하세요.', heatmap(s)) + '</div>';
      $('#view').innerHTML = html;
      drawTrend(s);
    });
  }
};
function countryName(c) {
  try { if (c && c !== '??' && window.Intl && Intl.DisplayNames) return new Intl.DisplayNames(['ko'], { type: 'region' }).of(c); } catch (e) {}
  return c === '??' ? '알 수 없음' : c;
}

/* ---------- 화면: 페이지 ---------- */
function mergePages(s) {
  var eng = {}, bnc = {};
  s.engage.forEach(function (e) { eng[e.path] = e; });
  s.bounceByPath.forEach(function (b) { bnc[b.path] = b.n; });
  var rows = s.pages.map(function (p) {
    var e = eng[p.path] || { t: 0, sc: null };
    return { path: p.path, key: state.merge ? pageKey(p.path) : p.path, lang: p.lang, pv: p.pv, uv: p.uv, ent: p.ent || 0, t: e.t || 0, sc: e.sc, scW: e.sc !== null && e.sc !== undefined ? e.sc * p.pv : 0, scN: e.sc !== null && e.sc !== undefined ? p.pv : 0, bounce: bnc[p.path] || 0 };
  });
  var out = {};
  rows.forEach(function (r) {
    var o = out[r.key] || (out[r.key] = { key: r.key, pv: 0, uv: 0, ent: 0, t: 0, scW: 0, scN: 0, bounce: 0 });
    o.pv += r.pv; o.uv += r.uv; o.ent += r.ent; o.t += r.t; o.scW += r.scW; o.scN += r.scN; o.bounce += r.bounce;
  });
  return Object.keys(out).map(function (k) {
    var o = out[k];
    o.name = (PAGE_NAME[pageKey(k)] || pageKey(k)) + (!state.merge && k.indexOf('/en/') === 0 ? ' (EN)' : '');
    o.avgT = o.pv ? o.t / o.pv : 0; o.avgSc = o.scN ? o.scW / o.scN : null; o.br = o.ent ? o.bounce / o.ent * 100 : null;
    return o;
  });
}
var pageSort = { k: 'pv', dir: -1 };
VIEWS.pages = {
  title: '페이지 조회', sub: function () { return rangeText(); },
  render: function () {
    return loadStats().then(function (s) {
      var rows = mergePages(s).sort(function (a, b) { var x = a[pageSort.k], y = b[pageSort.k]; if (x === null) x = -1; if (y === null) y = -1; return (x > y ? 1 : x < y ? -1 : 0) * pageSort.dir; });
      var cols = [['name', '페이지', ''], ['pv', '조회수', 'n'], ['uv', '방문자', 'n'], ['ent', '첫 페이지로 들어온 수', 'n'], ['br', '이탈률', 'n'], ['avgT', '평균 참여 시간', 'n'], ['avgSc', '평균 스크롤', 'n']];
      var th = cols.map(function (c) { return '<th class="' + c[2] + '" data-sort="' + c[0] + '"' + (pageSort.k === c[0] ? ' aria-sort="' + (pageSort.dir < 0 ? 'descending' : 'ascending') + '"' : '') + '>' + c[1] + '</th>'; }).join('');
      var body = rows.length ? rows.map(function (r) {
        return '<tr><td><b>' + esc(r.name) + '</b><span class="sub">' + esc(r.key) + '</span></td><td class="n">' + fmt(r.pv) + '</td><td class="n">' + fmt(r.uv) + '</td><td class="n">' + fmt(r.ent) + '</td><td class="n">' + (r.br === null ? '–' : fmt(r.br, 1) + '%') + '</td><td class="n">' + dur(r.avgT) + '</td><td class="n">' + (r.avgSc === null ? '–' : fmt(r.avgSc) + '%') + '</td></tr>';
      }).join('') : '<tr><td colspan="7"><div class="empty">아직 데이터가 없습니다</div></td></tr>';
      var toggle = '<div class="seg" role="group" aria-label="언어 보기"><button type="button" data-merge="1" aria-pressed="' + state.merge + '">한·영 합쳐 보기</button><button type="button" data-merge="0" aria-pressed="' + !state.merge + '">언어별로 보기</button></div>';
      var html = card('페이지별 조회', '머리글을 누르면 정렬됩니다. 이탈률은 그 페이지로 들어와 바로 나간 비율입니다.', '<div class="table-wrap"><table><thead><tr>' + th + '</tr></thead><tbody>' + body + '</tbody></table></div>', toggle);
      $('#view').innerHTML = html;
      $$('th[data-sort]').forEach(function (h) { h.onclick = function () { var k = h.dataset.sort; pageSort = { k: k, dir: pageSort.k === k ? -pageSort.dir : (k === 'name' ? 1 : -1) }; VIEWS.pages.render(); }; });
      $$('[data-merge]').forEach(function (b) { b.onclick = function () { state.merge = b.dataset.merge === '1'; VIEWS.pages.render(); }; });
    });
  }
};

/* ---------- 화면: 유입 경로 ---------- */
function sourceRows(s) {
  var pv = {}, sub = {};
  s.sourcePv.forEach(function (r) { pv[r.src] = r.pv; });
  s.sourceSubs.forEach(function (r) { sub[r.src] = r.n; });
  return s.sources.map(function (r) { return { src: r.src, name: SRC_NAME[r.src] || r.src, ss: r.ss, uv: r.uv, pps: r.ss ? (pv[r.src] || 0) / r.ss : 0, subs: sub[r.src] || 0 }; }).sort(function (a, b) { return b.ss - a.ss; });
}
VIEWS.sources = {
  title: '유입 경로', sub: function () { return rangeText(); },
  render: function () {
    return loadStats().then(function (s) {
      var rows = sourceRows(s), tot = rows.reduce(function (a, r) { return a + r.ss; }, 0);
      var search = rows.filter(function (r) { return SEARCH.indexOf(r.src) > -1; }).reduce(function (a, r) { return a + r.ss; }, 0);
      var social = rows.filter(function (r) { return ['instagram', 'kakao', 'facebook', 'threads', 'youtube'].indexOf(r.src) > -1; }).reduce(function (a, r) { return a + r.ss; }, 0);
      var direct = rows.filter(function (r) { return r.src === 'direct'; }).reduce(function (a, r) { return a + r.ss; }, 0);
      var html = '<div class="grid g4">' +
        tile('전체 방문', fmt(tot), '회', null, null) +
        tile('검색 유입', fmt(search), '회', null, null, { tip: '네이버·구글·다음 등 검색으로 들어온 방문. 이름이 알려질수록 늘어납니다.' }) +
        tile('SNS 유입', fmt(social), '회', null, null, { tip: '인스타그램·카카오톡·페이스북 등에서 들어온 방문' }) +
        tile('직접 방문', fmt(direct), '회', null, null, { tip: '주소를 직접 입력했거나 즐겨찾기, 이전 사이트 정보가 없는 방문' }) + '</div>';
      html = html.replace(/<div class="tile__delta">–<\/div>/g, '');
      var body = rows.length ? rows.map(function (r) {
        return '<tr><td><b>' + esc(r.name) + '</b></td><td class="n">' + fmt(r.ss) + '<span class="sub">' + fmt(tot ? r.ss / tot * 100 : 0, 1) + '%</span></td><td class="n">' + fmt(r.uv) + '</td><td class="n">' + fmt(r.pps, 1) + '</td><td class="n">' + fmt(r.subs) + '</td><td class="n">' + (r.ss ? fmt(r.subs / r.ss * 100, 1) + '%' : '–') + '</td></tr>';
      }).join('') : '<tr><td colspan="6"><div class="empty">아직 데이터가 없습니다</div></td></tr>';
      html += '<div class="section">' + card('채널별 성과', '어느 채널이 방문과 신청을 많이 만드는지 봅니다.', '<div class="table-wrap"><table><thead><tr><th>채널</th><th class="n">방문 수</th><th class="n">방문자</th><th class="n">방문당 페이지</th><th class="n">신청</th><th class="n">신청 전환율</th></tr></thead><tbody>' + body + '</tbody></table></div>') + '</div>';
      var refs = s.referrers.map(function (r) { return { label: r.ref, value: r.ss }; });
      var landing = mergePages(s).filter(function (r) { return r.ent; }).sort(function (a, b) { return b.ent - a.ent; }).slice(0, 8).map(function (r) { return { label: r.name, value: r.ent }; });
      html += '<div class="grid g2 section">' + card('참조 사이트', '방문이 시작된 이전 사이트 주소', bars(refs)) + card('첫 페이지(랜딩)', '방문이 처음 시작된 페이지', bars(landing)) + '</div>';
      var us = {}; s.utmSubs.forEach(function (u) { us[u.c] = u.n; });
      var utm = s.utm.length ? '<div class="table-wrap"><table><thead><tr><th>캠페인</th><th>소스 / 매체</th><th class="n">방문 수</th><th class="n">신청</th></tr></thead><tbody>' + s.utm.map(function (u) { return '<tr><td><b>' + esc(u.c) + '</b></td><td class="muted">' + esc((u.s || '-') + ' / ' + (u.m || '-')) + '</td><td class="n">' + fmt(u.ss) + '</td><td class="n">' + fmt(us[u.c] || 0) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">캠페인 링크로 들어온 방문이 아직 없습니다. 아래에서 링크를 만들어 인스타그램 프로필이나 제안서에 써 보세요.</div>';
      html += '<div class="section">' + card('캠페인(UTM) 성과', '캠페인 링크로 들어온 방문과 신청', utm) + '</div>';
      html += '<div class="section">' + card('캠페인 링크 만들기', '어디에 올린 링크로 사람들이 들어왔는지 구분할 수 있게 해 줍니다.', builder()) + '</div>';
      $('#view').innerHTML = html;
      bindBuilder();
    });
  }
};
function builder() {
  var pages = Object.keys(PAGE_NAME).filter(function (k) { return k !== '/privacy/'; });
  return '<div class="form-grid" id="utm">' +
    '<label>연결할 페이지<select name="page">' + pages.map(function (k) { return '<option value="' + k + '">' + PAGE_NAME[k] + ' (' + k + ')</option>'; }).join('') + '</select></label>' +
    '<label>언어<select name="lang"><option value="ko">한국어</option><option value="en">영어</option></select></label>' +
    '<label>어디에 올리나요? <small>(utm_source)</small><select name="source"><option>instagram</option><option>kakao</option><option>naver_blog</option><option>youtube</option><option>email</option><option>offline</option><option>partner</option></select></label>' +
    '<label>형식 <small>(utm_medium)</small><select name="medium"><option>profile</option><option>post</option><option>story</option><option>message</option><option>proposal</option><option>qr</option></select></label>' +
    '<label>캠페인 이름 <small>(영문·숫자, 예: 2027_spring_waitlist)</small><input name="campaign" placeholder="wellness_launch"></label>' +
    '</div><div class="code" style="margin-top:14px"><input id="utm-out" readonly aria-label="만들어진 링크"><button class="btn btn--primary" type="button" id="utm-copy">복사</button></div>';
}
function bindBuilder() {
  var box = $('#utm'); if (!box) return;
  var upd = function () {
    var f = function (n) { return box.querySelector('[name="' + n + '"]').value.trim(); };
    var c = f('campaign').toLowerCase().replace(/[^a-z0-9_\-]/g, '_') || 'general';
    var path = (f('lang') === 'en' ? '/en' : '') + f('page');
    $('#utm-out').value = location.origin + path + '?utm_source=' + encodeURIComponent(f('source')) + '&utm_medium=' + encodeURIComponent(f('medium')) + '&utm_campaign=' + encodeURIComponent(c);
  };
  box.addEventListener('input', upd); box.addEventListener('change', upd); upd();
  $('#utm-copy').onclick = function () {
    var v = $('#utm-out').value;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast('링크를 복사했습니다'); }, function () { $('#utm-out').select(); });
  };
}

/* ---------- 화면: 행동·전환 ---------- */
VIEWS.behavior = {
  title: '행동·전환', sub: function () { return rangeText(); },
  render: function () {
    return loadStats().then(function (s) {
      var act = {}; s.actions.forEach(function (a) { act[a.type + '|' + a.label] = a; });
      var n = function (t, l) { return (act[t + '|' + l] || {}).n || 0; };
      var u = function (t, l) { return (act[t + '|' + l] || {}).u || 0; };
      var pvis = function (k) { var r = s.pageVisitors.find(function (p) { return p.page === k; }); return r ? r.uv : 0; };
      var content = ['content:cardnews', 'content:blog', 'content:freebies'].reduce(function (a, l) { return a + n('click', l); }, 0);
      var starts = ['booking', 'waitlist', 'partnership'].reduce(function (a, t) { return a + u('form_start', 'form:' + t); }, 0);
      var html = '<div class="grid g4">' +
        tile('카카오톡 채널 이동', fmt(n('click', 'out:kakao')), '회', null, null, { tip: '카카오톡 상담·채널 링크를 누른 횟수' }) +
        tile('인스타그램 이동', fmt(n('click', 'out:instagram')), '회', null, null) +
        tile('콘텐츠 이용', fmt(content), '회', null, null, { tip: '카드뉴스, 블로그 글, 무료 자료 링크 클릭' }) +
        tile('양식 작성 시작', fmt(starts), '명', null, null, { tip: '세 가지 신청 양식 중 하나에 입력을 시작한 방문자' }) + '</div>';
      html = html.replace(/<div class="tile__delta">–<\/div>/g, '');
      var f = [
        ['상담·방문 예약', '/contact/', 'booking', '문의 페이지'],
        ['웰니스 사전 신청', '/wellness/', 'waitlist', '웰니스 페이지'],
        ['제휴·협업 제안', '/partnership/', 'partnership', '제휴 페이지']
      ];
      html += '<h2 class="section-title">신청 퍼널 — 어디에서 멈추는지 봅니다</h2><div class="grid g3">' + f.map(function (x) {
        return card(x[0], x[3] + ' 방문자 기준', funnel([{ label: x[3] + ' 방문', v: pvis(x[1]) }, { label: '작성 시작', v: u('form_start', 'form:' + x[2]) }, { label: '신청 완료', v: u('submit', x[2]) }]));
      }).join('') + '</div>';
      var used = {};
      var groups = CLICK_GROUP.map(function (g) {
        var rows = g[1].map(function (l) { used[l] = 1; return { label: clickName(l), value: n('click', l), sub: u('click', l) ? u('click', l) + '명' : '' }; }).filter(function (r) { return r.value; });
        return [g[0], rows];
      });
      var cta = s.actions.filter(function (a) { return a.type === 'click' && (a.label || '').indexOf('cta:') === 0; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 10).map(function (a) { return { label: clickName(a.label), value: a.n, sub: a.u + '명' }; });
      groups.push(['주요 버튼(CTA)', cta]);
      html += '<h2 class="section-title">클릭 — 횟수 (누른 사람 수)</h2><div class="grid g2">' + groups.map(function (g) { return card(g[0], '', bars(g[1])); }).join('') + '</div>';
      $('#view').innerHTML = html;
    });
  }
};

/* ---------- 화면: 예약·신청 관리 ---------- */
function statusChip(s) { return '<span class="chip chip--' + esc(s) + '">' + esc(STATUS_NAME[s] || s) + '</span>'; }
function summaryOf(r) {
  var d = {}; try { d = JSON.parse(r.details || '{}'); } catch (e) {}
  var bits = [];
  if (d.category) bits.push(d.category);
  if (d.date) bits.push(d.date.replace(/-/g, '.') + (d.time ? ' ' + d.time : ''));
  if (d.interests) bits.push([].concat(d.interests).map(function (i) { return INTEREST_NAME[i] || i; }).join(', '));
  if (!bits.length && r.message) bits.push(r.message.slice(0, 40));
  return bits.join(' · ');
}
VIEWS.submissions = {
  title: '예약·신청', sub: function () { return '상담·방문 예약, 웰니스 사전 신청, 제휴·협업 제안'; },
  render: function () {
    var f = state.sub;
    var qs = '?page=' + f.page + (f.type ? '&type=' + f.type : '') + (f.status ? '&status=' + f.status : '') + (f.q ? '&q=' + encodeURIComponent(f.q) : '');
    return Promise.all([api('/api/admin/submissions' + qs), loadStats()]).then(function (r) {
      var res = r[0], s = r[1];
      var cnt = {}; res.counts.forEach(function (c) { cnt[c.status] = c.n; });
      var all = Object.keys(cnt).filter(function (k) { return k !== 'spam'; }).reduce(function (a, k) { return a + cnt[k]; }, 0);
      var resp = s.response && s.response.n ? (s.response.avg / 36e5) : null;
      var html = '<div class="grid g4">' +
        tile('처리 대기', fmt(cnt.new || 0), '건', null, null, { tip: '상태가 신규인 신청. 빨리 연락할수록 전환이 잘 됩니다.' }) +
        tile('진행 중', fmt((cnt.contacted || 0) + (cnt.progress || 0)), '건', null, null, { tip: '연락함 + 진행 중' }) +
        tile('완료', fmt(cnt.done || 0), '건', null, null) +
        tile('평균 첫 응답', resp === null ? '–' : resp < 1 ? fmt(resp * 60) : fmt(resp, 1), resp === null ? '' : resp < 1 ? '분' : '시간', null, null, { tip: '선택한 기간에 접수된 신청 중, 상태를 처음 바꾼 데까지 걸린 평균 시간' }) + '</div>';
      html = html.replace(/<div class="tile__delta">–<\/div>/g, '');
      html += '<div class="section card"><div class="counts" role="group" aria-label="상태 필터">' +
        '<button type="button" data-st="" aria-pressed="' + (!f.status) + '">전체 <b>' + fmt(all) + '</b></button>' +
        Object.keys(STATUS_NAME).map(function (k) { return '<button type="button" data-st="' + k + '" aria-pressed="' + (f.status === k) + '">' + statusChip(k) + ' <b>' + fmt(cnt[k] || 0) + '</b></button>'; }).join('') + '</div>' +
        '<div class="filters"><select id="f-type" aria-label="유형"><option value="">모든 유형</option>' + Object.keys(TYPE_NAME).map(function (k) { return '<option value="' + k + '"' + (f.type === k ? ' selected' : '') + '>' + TYPE_NAME[k] + '</option>'; }).join('') + '</select>' +
        '<input type="search" id="f-q" placeholder="이름, 연락처, 내용, 메모 검색" value="' + esc(f.q) + '">' +
        '<a class="btn btn--ghost" id="csv" href="/api/admin/submissions' + qs.replace('page=' + f.page, 'format=csv') + '">CSV 내려받기</a></div>';
      html += res.items.length ? '<div class="table-wrap"><table class="clickable subs"><thead><tr><th>접수</th><th>유형</th><th>이름</th><th>연락처</th><th>요약</th><th>채널</th><th>상태</th></tr></thead><tbody>' + res.items.map(function (x) {
        return '<tr data-id="' + x.id + '"><td class="num" style="white-space:nowrap">' + dateTime(x.ts) + '</td><td><span class="type">' + esc(TYPE_NAME[x.type]) + '</span></td><td><b>' + esc(x.name) + '</b></td><td>' + esc(x.contact) + '</td><td class="muted">' + esc(summaryOf(x)) + (x.memo ? '<span class="sub">메모: ' + esc(x.memo.slice(0, 40)) + '</span>' : '') + '</td><td class="muted">' + esc(SRC_NAME[x.src] || x.src || '–') + '</td><td>' + statusChip(x.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">조건에 맞는 신청이 없습니다</div>';
      var pages = Math.max(1, Math.ceil(res.total / res.size));
      html += '<div class="pager"><span>총 ' + fmt(res.total) + '건</span><span><button class="btn btn--ghost btn--sm" id="prev"' + (f.page <= 1 ? ' disabled' : '') + '>이전</button> ' + f.page + ' / ' + pages + ' <button class="btn btn--ghost btn--sm" id="next"' + (f.page >= pages ? ' disabled' : '') + '>다음</button></span></div></div>';
      $('#view').innerHTML = html;
      state.subItems = res.items;
      $$('[data-st]').forEach(function (b) { b.onclick = function () { f.status = b.dataset.st; f.page = 1; VIEWS.submissions.render(); }; });
      $('#f-type').onchange = function () { f.type = this.value; f.page = 1; VIEWS.submissions.render(); };
      var tmr; $('#f-q').oninput = function () { var v = this.value; clearTimeout(tmr); tmr = setTimeout(function () { f.q = v; f.page = 1; VIEWS.submissions.render().then(function () { var i = $('#f-q'); i.focus(); i.setSelectionRange(v.length, v.length); }); }, 350); };
      $('#prev').onclick = function () { f.page--; VIEWS.submissions.render(); };
      $('#next').onclick = function () { f.page++; VIEWS.submissions.render(); };
      $$('tr[data-id]').forEach(function (tr) { tr.onclick = function () { openSubmission(+tr.dataset.id); }; });
    });
  }
};
function openSubmission(id) {
  var r = (state.subItems || []).find(function (x) { return x.id === id; });
  var go = r ? Promise.resolve(r) : api('/api/admin/submissions?status=all&q=').then(function (res) { return res.items.find(function (x) { return x.id === id; }); });
  go.then(function (r) {
    if (!r) return;
    var d = {}; try { d = JSON.parse(r.details || '{}'); } catch (e) {}
    var kv = '<dt>접수</dt><dd>' + dateTime(r.ts) + '</dd><dt>유형</dt><dd>' + esc(TYPE_NAME[r.type]) + '</dd><dt>이름</dt><dd><b>' + esc(r.name) + '</b></dd><dt>연락처</dt><dd>' + esc(r.contact) + '</dd>';
    Object.keys(d).forEach(function (k) { var v = [].concat(d[k]).map(function (x) { return INTEREST_NAME[x] || x; }).join(', '); kv += '<dt>' + esc(DETAIL_NAME[k] || k) + '</dt><dd>' + esc(k === 'date' ? v.replace(/-/g, '.') : v) + '</dd>'; });
    kv += '<dt>유입 채널</dt><dd>' + esc(SRC_NAME[r.src] || r.src || '알 수 없음') + (r.utm_campaign ? ' · ' + esc(r.utm_campaign) : '') + '</dd><dt>신청한 페이지</dt><dd>' + esc(r.path || '–') + (r.lang === 'en' ? ' (영어)' : '') + '</dd>';
    if (r.responded_ts) kv += '<dt>첫 응답</dt><dd>' + dateTime(r.responded_ts) + '</dd>';
    var bg = document.createElement('div'); bg.className = 'drawer-bg';
    var dr = document.createElement('aside'); dr.className = 'drawer'; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-modal', 'true'); dr.setAttribute('aria-label', '신청 상세');
    dr.innerHTML = '<div class="drawer__head"><div><span class="type">' + esc(TYPE_NAME[r.type]) + ' #' + r.id + '</span><h2 style="font-size:19px">' + esc(r.name) + '</h2></div><button class="btn btn--ghost btn--sm" data-close aria-label="닫기">✕</button></div>' +
      '<div class="drawer__body"><dl class="kv">' + kv + '</dl>' + (r.message ? '<div><div class="type" style="margin-bottom:6px">내용</div><div class="msgbox">' + esc(r.message) + '</div></div>' : '') +
      '<label class="field">상태<select id="d-status">' + Object.keys(STATUS_NAME).map(function (k) { return '<option value="' + k + '"' + (r.status === k ? ' selected' : '') + '>' + STATUS_NAME[k] + '</option>'; }).join('') + '</select></label>' +
      '<label class="field">메모 <span class="muted" style="font-weight:400">(관리자만 봅니다)</span><textarea id="d-memo" maxlength="2000">' + esc(r.memo || '') + '</textarea></label></div>' +
      '<div class="drawer__foot"><button class="btn btn--danger" id="d-del">삭제</button><div style="display:flex;gap:8px"><button class="btn btn--ghost" data-close>닫기</button><button class="btn btn--primary" id="d-save">저장</button></div></div>';
    document.body.append(bg, dr);
    var close = function () { bg.remove(); dr.remove(); document.removeEventListener('keydown', key); };
    var key = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    bg.onclick = close; $$('[data-close]', dr).forEach(function (b) { b.onclick = close; });
    $('#d-status', dr).focus();
    $('#d-save', dr).onclick = function () {
      api('/api/admin/submissions/' + r.id, { method: 'PATCH', body: { status: $('#d-status', dr).value, memo: $('#d-memo', dr).value } }).then(function () {
        close(); toast('저장했습니다'); state.stats = null; route();
      });
    };
    $('#d-del', dr).onclick = function () {
      var b = this;
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = '한 번 더 누르면 영구 삭제'; return; }
      api('/api/admin/submissions/' + r.id, { method: 'DELETE' }).then(function () { close(); toast('삭제했습니다'); state.stats = null; route(); });
    };
  });
}

/* ---------- 화면: 설정 ---------- */
VIEWS.settings = {
  title: '설정', sub: function () { return '집계 제외, 데이터 보관, 관리자 계정'; },
  render: function () {
    return loadSettings(true).then(function (st) {
      var off = LS.get('jt_off') === '1';
      var ret = st.retention || { events: 365, submissions: 365 };
      var opt = function (v) { return [90, 180, 365, 730].map(function (d) { return '<option value="' + d + '"' + (v === d ? ' selected' : '') + '>' + (d >= 365 ? d / 365 + '년' : d + '일') + '</option>'; }).join(''); };
      var info = st.info || { events: {} };
      var html = card('내 방문 제외', '관리자가 홈페이지를 둘러보는 방문이 통계에 섞이지 않게 합니다.',
        '<div class="switch"><div><b>이 브라우저의 방문은 집계하지 않기</b><span>로그인하면 자동으로 켜집니다. 휴대폰 등 다른 기기는 그 기기에서 관리자 화면에 한 번 로그인하면 됩니다.</span></div><button class="toggle" id="optout" role="switch" aria-checked="' + off + '" aria-label="이 브라우저 집계 제외"></button></div>');
      html += '<div class="section">' + card('데이터 보관 기간', '개인정보처리방침에 적힌 기간과 맞춰 주세요. 기간이 지난 기록은 자동으로 조금씩 정리되고, 아래 버튼으로 바로 정리할 수도 있습니다.',
        '<div class="form-grid"><label>방문 통계 보관<select id="r-ev">' + opt(ret.events) + '</select></label><label>완료·스팸 신청 보관 <small>(처리 후 기준)</small><select id="r-sub">' + opt(ret.submissions) + '</select></label></div>' +
        '<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn btn--primary" id="r-save">저장</button><button class="btn btn--ghost" id="purge">기간 지난 기록 지금 정리</button></div>') + '</div>';
      html += '<div class="section">' + card('데이터 현황', '', '<dl class="kv"><dt>방문 기록</dt><dd>' + fmt(info.events.n) + '건</dd><dt>첫 기록</dt><dd>' + (info.events.first ? dateTime(info.events.first) : '–') + '</dd><dt>마지막 기록</dt><dd>' + (info.events.last ? dateTime(info.events.last) : '–') + '</dd><dt>신청</dt><dd>' + fmt(info.submissions) + '건</dd></dl>') + '</div>';
      html += '<div class="section">' + card('관리자 비밀번호', '', '<p class="muted">비밀번호는 Cloudflare에 비밀 값으로 저장되어 있어 이 화면에서는 볼 수 없습니다. 바꾸려면 Cloudflare 대시보드 → Workers &amp; Pages → julieseo → 설정 → 변수 및 비밀에서 <b>ADMIN_PASSWORD</b> 값을 바꾼 뒤 다시 배포하세요. 바꾸면 모든 기기에서 로그아웃됩니다.</p>') + '</div>';
      $('#view').innerHTML = html;
      $('#optout').onclick = function () { var on = this.getAttribute('aria-checked') !== 'true'; this.setAttribute('aria-checked', on); if (on) LS.set('jt_off', '1'); else LS.del('jt_off'); toast(on ? '이 브라우저 방문을 집계에서 뺍니다' : '이 브라우저 방문도 집계합니다'); };
      $('#r-save').onclick = function () { api('/api/admin/settings', { method: 'PUT', body: { retention: { events: +$('#r-ev').value, submissions: +$('#r-sub').value } } }).then(function () { toast('저장했습니다'); state.settings = null; }); };
      $('#purge').onclick = function () { api('/api/admin/purge', { method: 'POST' }).then(function (r) { toast('방문 기록 ' + fmt(r.events) + '건, 신청 ' + fmt(r.submissions) + '건을 정리했습니다'); VIEWS.settings.render(); }); };
    });
  }
};

/* ---------- 라우팅 ---------- */
var RANGED = ['overview', 'traffic', 'pages', 'sources', 'behavior'];
function route() {
  var v = (location.hash || '#overview').slice(1);
  if (!VIEWS[v]) v = 'overview';
  $$('.nav a').forEach(function (a) { a.toggleAttribute('aria-current', a.dataset.view === v); if (a.dataset.view === v) a.setAttribute('aria-current', 'page'); });
  $('#range').style.visibility = RANGED.indexOf(v) > -1 ? 'visible' : 'hidden';
  document.body.classList.remove('nav-open');
  $('#view-title').textContent = VIEWS[v].title;
  var p = VIEWS[v].render();
  $('#view-sub').textContent = VIEWS[v].sub();
  return p.then(function () { $('#view-sub').textContent = VIEWS[v].sub(); }).catch(function (e) {
    if (e.message === 'auth') return;
    $('#view').classList.remove('loading');
    $('#view').innerHTML = '<div class="alert alert--warn">데이터를 불러오지 못했습니다. ' + esc((e.data && e.data.message) || e.message) + '</div>';
  });
}

/* ---------- 로그인 ---------- */
function showLogin(status) {
  $('#app').hidden = true; $('#login').hidden = false;
  if (status) {
    $('#guide-db').hidden = status.db;
    $('#guide-pw').hidden = !status.db || status.password;
    $('#login-form').hidden = !status.db || !status.password;
  }
  var i = $('#login-form input'); if (i && !$('#login-form').hidden) i.focus();
}
function showApp() {
  $('#login').hidden = true; $('#app').hidden = false;
  var pre = LS.get('jadm_preset'); if (pre && $('#preset option[value="' + pre + '"]') && pre !== 'custom') $('#preset').value = pre;
  setRange(); route();
}
$('#login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var msg = $('.login__msg'); msg.textContent = '';
  var btn = this.querySelector('button'); btn.disabled = true;
  fetch('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ password: this.password.value }) })
    .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
    .then(function (res) {
      btn.disabled = false;
      if (!res.ok) { msg.textContent = res.j.message || '로그인하지 못했습니다.'; return; }
      if (LS.get('jt_off') !== '1') { LS.set('jt_off', '1'); }
      $('#login-form').reset(); showApp();
    }).catch(function () { btn.disabled = false; msg.textContent = '서버에 연결하지 못했습니다.'; });
});
$('#logout').onclick = function () { fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }).then(function () { state.stats = state.month = state.settings = null; showLogin({ db: true, password: true }); }); };
$('#preset').onchange = function () { setRange(); if ($('#preset').value !== 'custom') route(); };
$('#apply').onclick = function () { if ($('#from').value && $('#to').value) { setRange(); route(); } };
$('#refresh').onclick = function () { state.stats = state.month = state.settings = null; route(); };
$('#menu-toggle').onclick = function () { document.body.classList.toggle('nav-open'); };
window.addEventListener('hashchange', function () { if (!$('#app').hidden) route(); });

fetch('/api/admin/status', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (st) {
  if (st.authed) showApp(); else showLogin(st);
}).catch(function () { showLogin({ db: false, password: false }); });
})();
