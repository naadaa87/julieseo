(function () {
  var header = document.querySelector('.header');
  var toTop = document.querySelector('.totop');

  /* 예전 ?lang=en 링크로 들어오면 영어 홈으로 보냅니다 */
  try {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' && document.documentElement.lang !== 'en') { location.replace('/en' + location.pathname); return; }
  } catch (e) {}

  var onScroll = function () {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 10);
    if (toTop) toTop.classList.toggle('show', y > 900);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 모바일 메뉴 */
  var menuBtn = document.querySelector('.menu-btn');
  var setMenu = function (open) {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* 스크롤 등장 효과 */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* 경력 탭 */
  var tabs = [].slice.call(document.querySelectorAll('.tab'));
  var activate = function (tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('active', on);
    });
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { activate(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus(); activate(next);
      }
    });
  });

  /* 날짜 입력은 오늘(한국 시간) 이후만 고를 수 있게 */
  var todayKst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  [].slice.call(document.querySelectorAll('input[type=date]')).forEach(function (i) { i.min = todayKst; });

  /* 신청 양식: 상담·방문 예약, 웰니스 사전 신청, 제휴·협업 제안 → /api/submit */
  var en = document.documentElement.lang === 'en';
  var TYPE_TITLE = en
    ? { booking: 'Booking request', waitlist: 'Wellness waitlist', partnership: 'Partnership proposal' }
    : { booking: '상담·방문 예약 신청', waitlist: '웰니스 사전 신청', partnership: '제휴·협업 제안' };
  [].slice.call(document.querySelectorAll('form[data-form]')).forEach(function (form) {
    var type = form.getAttribute('data-form');
    var t0 = Date.now(), started = false;
    var msg = form.querySelector('.form__msg');
    var btn = form.querySelector('button[type=submit]');
    var done = document.querySelector('[data-done="' + type + '"]');
    var start = function () {
      if (started) return; started = true;
      if (window.JT) window.JT.event('form_start', 'form:' + type);
    };
    form.addEventListener('input', start);
    form.addEventListener('change', start);

    var collect = function () {
      var fd = new FormData(form), details = {}, data = { type: type, details: details };
      fd.forEach(function (v, k) {
        v = typeof v === 'string' ? v.trim() : v;
        if (['name', 'contact', 'message', 'website'].indexOf(k) > -1) data[k] = v;
        else if (k === 'consent') data.consent = true;
        else if (v) {
          if (details[k]) details[k] = [].concat(details[k], v);
          else details[k] = form.querySelectorAll('[name="' + k + '"][type=checkbox]').length > 1 ? [v] : v;
        }
      });
      if (!data.consent) data.consent = false;
      return data;
    };
    var asText = function (d) {
      var lines = ['[' + TYPE_TITLE[type] + ' · julieseo]', (en ? 'Name: ' : '이름: ') + d.name, (en ? 'Contact: ' : '연락처: ') + d.contact];
      Object.keys(d.details).forEach(function (k) { lines.push(k + ': ' + [].concat(d.details[k]).join(', ')); });
      if (d.message) lines.push((en ? 'Message:\n' : '내용:\n') + d.message);
      return lines.join('\n');
    };
    var fallback = function (d, why) {
      var text = asText(d);
      var out = form.querySelector('.form__copy');
      if (out) { out.hidden = false; out.value = text; }
      var k = form.querySelector('.form__kakao'); if (k) k.hidden = false;
      var ok = function () { msg.textContent = why + (en ? ' Your note has been copied, so please paste it into our KakaoTalk channel.' : ' 작성하신 내용을 복사해 두었으니 카카오톡 채널에 붙여넣어 보내 주세요.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () { msg.textContent = why + (en ? ' Please copy the text below and send it via KakaoTalk.' : ' 아래 내용을 복사해 카카오톡 채널로 보내 주세요.'); if (out) out.select(); });
      else ok();
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = collect();
      d.t = Date.now() - t0;
      d.path = location.pathname;
      d.lang = en ? 'en' : 'ko';
      if (window.JT) { d.vid = window.JT.vid; d.sid = window.JT.sid; }
      btn.disabled = true;
      msg.textContent = en ? 'Sending…' : '보내는 중입니다…';
      fetch('/api/submit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          btn.disabled = false;
          if (res.ok && res.j.ok) {
            form.hidden = true;
            if (done) { done.hidden = false; done.focus && done.focus(); }
            return;
          }
          if (res.j.error === 'too_fast' || res.j.error === 'rate' || res.j.error === 'required' || res.j.error === 'consent') {
            msg.textContent = en ? 'Please check the form and try again in a moment.' : (res.j.message || '입력 내용을 확인해 주세요.');
            return;
          }
          fallback(d, en ? 'We could not send this right now.' : '지금은 접수가 되지 않았습니다.');
        })
        .catch(function () {
          btn.disabled = false;
          fallback(d, en ? 'We could not send this right now.' : '지금은 접수가 되지 않았습니다.');
        });
    });
  });

  /* 글 링크 복사 (휴대폰은 공유 창) */
  [].slice.call(document.querySelectorAll('[data-share]')).forEach(function (b) {
    b.addEventListener('click', function () {
      var link = (document.querySelector('link[rel=canonical]') || {}).href || location.href;
      var doneText = b.getAttribute('data-done-text');
      if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) {
        navigator.share({ title: document.title, url: link }).catch(function () {});
        return;
      }
      var ok = function () { var t = b.textContent; b.textContent = doneText; setTimeout(function () { b.textContent = t; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(ok, function () { window.prompt('', link); });
      else window.prompt('', link);
    });
  });
})();
