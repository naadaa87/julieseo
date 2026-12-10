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

  /* 제휴 문의서: 내용을 정리해 복사한 뒤 카카오톡 채널로 보냅니다 (서버로 전송하지 않음) */
  var form = document.getElementById('inquiry');
  if (form) {
    var msg = form.querySelector('.form__msg');
    var en = document.documentElement.lang === 'en';
    var build = function () {
      var v = function (n) { return (form.elements[n].value || '').trim(); };
      var L = en
        ? ['[Partnership inquiry · julieseo]', 'Type', 'Name / Organization', 'Contact', 'Preferred timing', 'Details']
        : ['[제휴·협업 문의 · 서영주 홈페이지]', '협업 유형', '이름 / 소속', '연락처', '희망 시기', '내용'];
      return [L[0], L[1] + ': ' + v('type'), L[2] + ': ' + v('name'), L[3] + ': ' + v('contact'), L[4] + ': ' + (v('when') || '-'), L[5] + ':\n' + v('body')].join('\n');
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var text = build();
      var done = function (ok) {
        msg.textContent = ok
          ? (en ? 'Copied. Paste it into the KakaoTalk channel chat and send.' : '복사했습니다. 카카오톡 채널 채팅창에 붙여넣어 보내 주세요.')
          : (en ? 'Could not copy automatically. Please select the text below and copy it.' : '자동 복사가 되지 않았습니다. 아래 내용을 직접 복사해 주세요.');
        var out = document.getElementById('inquiry-out');
        out.hidden = false; out.value = text;
        if (!ok) out.select();
        document.getElementById('inquiry-kakao').hidden = false;
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else { done(false); }
    });
  }
})();
