/* 방문 통계: 쿠키를 쓰지 않고, 브라우저에 무작위 식별값만 저장합니다.
   '추적 안 함' 설정과 관리자 제외 설정(jt_off)을 존중합니다. */
(function () {
  var store = {};
  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return store[k] || null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { store[k] = v; } }
  };
  var rid = function () {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  };

  var off = LS.get('jt_off') === '1' || navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.webdriver;
  var now = Date.now();
  var vid = LS.get('jt_vid'), isNew = 0;
  if (!vid) { vid = rid(); LS.set('jt_vid', vid); isNew = 1; }
  var sid = LS.get('jt_sid'), last = +LS.get('jt_last') || 0, landing = 0;
  if (!sid || now - last > 30 * 60 * 1000) { sid = rid(); LS.set('jt_sid', sid); landing = 1; }
  LS.set('jt_last', String(now));

  var lang = document.documentElement.lang === 'en' ? 'en' : 'ko';
  var path = location.pathname;
  try { path = decodeURIComponent(path); } catch (e) {}

  function send(data, beacon) {
    if (off) return;
    data.vid = vid; data.sid = sid; data.path = path; data.lang = lang;
    var body = JSON.stringify(data);
    try {
      if (beacon && navigator.sendBeacon) {
        navigator.sendBeacon('/api/track', new Blob([body], { type: 'text/plain' }));
        return;
      }
      fetch('/api/track', { method: 'POST', body: body, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(function () {});
    } catch (e) {}
  }

  window.JT = {
    vid: vid, sid: sid,
    event: function (type, label) { send({ type: type, label: label }, true); }
  };

  // 페이지뷰
  var pv = { type: 'pageview', is_new: isNew, landing: landing };
  if (landing) {
    pv.ref = document.referrer || '';
    try {
      var q = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) pv[k] = q.get(k); });
    } catch (e) {}
  }
  send(pv);

  // 참여 시간·스크롤 깊이 (페이지를 떠나거나 숨길 때 전송)
  var active = 0, since = document.visibilityState === 'visible' ? Date.now() : 0, maxScroll = 0, scrollSent = false;
  function measureScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.round(window.scrollY / h * 100) : 100;
    if (p > maxScroll) maxScroll = Math.min(100, p);
  }
  window.addEventListener('scroll', measureScroll, { passive: true });
  measureScroll();
  function flush() {
    if (since) { active += Date.now() - since; since = 0; }
    var sec = Math.round(active / 1000);
    if (sec < 1 && scrollSent) return;
    var d = { type: 'engage', value: sec };
    if (!scrollSent) { d.scroll = maxScroll; scrollSent = true; }
    active = 0;
    send(d, true);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flush();
    else since = Date.now();
  });
  window.addEventListener('pagehide', flush);

  // 클릭: 연락 채널, 외부 사이트, 콘텐츠, 주요 버튼
  function labelOf(a) {
    if (a.dataset.track) return a.dataset.track;
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\./, '');
    if (h === 'pf.kakao.com') return 'out:kakao';
    if (h === 'instagram.com') {
      if (/^\/elior_mge_edu\/p\//.test(u.pathname)) return 'content:cardnews';
      return 'out:instagram';
    }
    if (h === 'blog.naver.com') return 'content:blog';
    if (h === 'naver.me') return 'out:place';
    if (h === 'elior.co.kr') return u.hash === '#resources' ? 'content:freebies' : 'out:elior';
    if (h === 'megaspot.kr') return 'out:megaspot';
    if (u.host === location.host) {
      if (a.closest('.lang')) return 'lang:' + (u.pathname.indexOf('/en/') === 0 ? 'en' : 'ko');
      if (a.classList.contains('btn') || a.classList.contains('more') || a.classList.contains('pillar')) {
        return 'cta:' + (u.pathname.replace(/^\/en\//, '/') + u.hash).slice(0, 60);
      }
      return null;
    }
    return 'out:other';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var label = labelOf(a);
    if (label) send({ type: 'click', label: label }, true);
  }, true);
})();
