#!/usr/bin/env python3
"""서영주 홈페이지 빌드 스크립트.

tools/pages/*.html 의 본문 조각을 공통 틀(헤더·푸터)에 끼워
한국어(/…/)와 영어(/en/…/) 페이지를 한꺼번에 만듭니다.

  본문 안의 [[한국어||English]] → 언어별로 한쪽만 남깁니다.
  href="~/about/"               → /about/ 또는 /en/about/ 로 바뀝니다.

실행:  python3 tools/build.py   (저장소 최상단에서)
"""
import re, pathlib, json, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "pages"
SITE = "https://julieseo.kr"
V = datetime.date.today().strftime("%Y%m%d")

KAKAO = "https://pf.kakao.com/_gmCPX/chat"
IG = "https://www.instagram.com/mind_your_happy_"

# slug, 파일, 메뉴명(ko, en), 제목(ko, en), 설명(ko, en)
PAGES = [
    ("", "home", ("홈", "Home"),
     ("서영주 Julie Seo | 웰니스 · 전인교육 · 글로벌 커뮤니케이션", "Julie Seo | Wellness · Whole-person Education · Global Communication"),
     ("서영주(줄리) 공식 홈페이지. 엘리오르 MGE 연구소 소장이자 메가스팟 대표로, 아이와 가정의 마음을 살피는 전인교육과 서울의 웰니스 커뮤니티를 만들고 있습니다.",
      "Official site of Julie Seo, director of ELIOR MGE Institute and CEO of MEGASPOT, building whole-person education and a wellness community in Seoul.")),
    ("about", "about", ("소개", "About"),
     ("소개 | 서영주 Julie Seo", "About | Julie Seo"),
     ("서영주의 이야기와 일하는 원칙, 학력·교육 컨설팅·통역 경력, 가트맨·하버드 전문 과정 이수 내역을 소개합니다.",
      "Julie Seo's story, working principles, education, consulting and interpreting career, and professional training.")),
    ("wellness", "wellness", ("웰니스", "Wellness"),
     ("웰니스 | Your K-Wellness Unni · 서영주", "Wellness | Your K-Wellness Unni · Julie Seo"),
     ("일하고 집에 가고 다시 반복하는 서울살이에 쉼과 친구를 더하는 여성 웰니스 커뮤니티. 서영주가 준비하는 프로그램과 공간을 소개합니다.",
      "A women's wellness community adding rest and real friendships to life in Seoul. See the programs and spaces Julie is building.")),
    ("education", "education", ("전인교육", "Education"),
     ("전인교육 | 마음의 중심을 잡아주는 교육 · 서영주", "Whole-person Education | Julie Seo"),
     ("성적보다 먼저 마음을 봅니다. 엘리오르 MGE 연구소의 정서 × 교육 관점, 상담·관찰 프로그램, 공간과 가정용 자료를 소개합니다.",
      "Heart before grades. ELIOR MGE Institute's emotion-and-education approach, programs, space and free resources for families.")),
    ("ventures", "ventures", ("사업", "Ventures"),
     ("사업 | 엘리오르 · 메가스팟 · 레스텔 · 서영주", "Ventures | ELIOR · MEGASPOT · RESTEL · Julie Seo"),
     ("서영주가 이끄는 사업을 소개합니다. 엘리오르 MGE 연구소, 건대입구 대형 모임 공간 메가스팟, 신촌 레스텔, 그리고 웰니스 커뮤니티.",
      "The ventures Julie leads: ELIOR MGE Institute, MEGASPOT event halls, RESTEL in Sinchon, and a wellness community.")),
    ("speaking", "speaking", ("활동", "Speaking"),
     ("활동 | 통역 · 사회 · 강연 · 서영주", "Speaking & Interpreting | Julie Seo"),
     ("국제회의 통역, 한·영 사회, 보호자 강연. 26개국 외교 만찬과 국제 아동문학·스토리텔링 행사에서 일해 온 서영주의 활동 기록입니다.",
      "Conference interpreting, bilingual hosting and talks. Julie's record at diplomatic dinners and international children's literature events.")),
    ("journal", "journal", ("콘텐츠", "Journal"),
     ("콘텐츠 | 카드뉴스 · 블로그 · 자료 · 서영주", "Journal | Julie Seo"),
     ("아이와 어른의 마음에 관한 카드뉴스와 블로그 글, 가정에서 바로 쓰는 무료 워크시트, 웰니스 커뮤니티 소식을 모았습니다.",
      "Card news and blog posts on the hearts of children and adults, free worksheets, and wellness community updates.")),
    ("blog", "blog", ("블로그", "Blog"),
     ("블로그 | 엘리오르 MGE 연구소 네이버 블로그 · 서영주", "Blog | ELIOR MGE Institute Naver Blog · Julie Seo"),
     ("엘리오르 MGE 연구소 네이버 블로그의 모든 글을 모았습니다. 아이의 정서와 애착, 보호자의 마음, 전인교육 이야기를 최신순으로 볼 수 있습니다.",
      "Every post from the ELIOR MGE Institute Naver blog on children's emotions, attachment, parenting and whole-person education, newest first.")),
    ("partnership", "partnership", ("제휴·협업", "Partnership"),
     ("제휴·협업 | 서영주 Julie Seo", "Partnership | Julie Seo"),
     ("기업·브랜드, 학교·기관, 커뮤니티·강사와의 제휴와 협업을 기다립니다. 웰니스 프로그램, 교육 협력, 공간 제휴, 통역·진행 문의.",
      "Open to partnerships with brands, schools, institutions, communities and instructors: wellness programs, education, spaces, interpreting.")),
    ("contact", "contact", ("문의", "Contact"),
     ("문의 | 서영주 Julie Seo", "Contact | Julie Seo"),
     ("상담·방문 예약 신청, 제휴·협업, 공간 대관, 웰니스 커뮤니티 문의 창구와 엘리오르 MGE 연구소 오시는 길을 안내합니다.",
      "Book a consultation or visit, and find the right channel for partnerships, venue hire and the wellness community.")),
    ("privacy", "privacy", ("개인정보처리방침", "Privacy"),
     ("개인정보처리방침 | 서영주 Julie Seo", "Privacy Policy | Julie Seo"),
     ("서영주 홈페이지의 신청 양식과 방문 통계에서 받는 정보, 이용 목적, 보관 기간을 안내합니다.",
      "What this site collects through its forms and visit statistics, why, and for how long.")),
]
NAV = ["about", "wellness", "education", "ventures", "speaking", "journal", "blog"]

# 검색엔진 소유 확인용 메타 태그 (홈 화면에만 넣음). 값만 채우면 됩니다.
VERIFY = {
    "google-site-verification": "",
    "msvalidate.01": "BB1935EA7E3DF89AE563A8741F8649C0",
    "naver-site-verification": "9e4c2f4627e469c414600ffdca9629bb34cc7f5d",
}

PAIR = re.compile(r"\[\[(.*?)\|\|(.*?)\]\]", re.S)


def pick(text, lang):
    return PAIR.sub(lambda m: m.group(1 if lang == "ko" else 2), text)


def url(slug, lang):
    base = "/" if lang == "ko" else "/en/"
    return base + (slug + "/" if slug else "")


def localize(html, lang):
    html = pick(html, lang)
    prefix = "" if lang == "ko" else "/en"
    html = html.replace('href="~/', f'href="{prefix}/')
    return html.replace("{{KAKAO}}", KAKAO).replace("{{IG}}", IG).replace("{{V}}", V)


PERSON_LD = {
    "@context": "https://schema.org", "@type": "Person", "name": "서영주",
    "alternateName": ["Julie Seo", "줄리", "Julie"],
    "jobTitle": ["엘리오르 MGE 연구소 소장", "메가스팟 대표"],
    "url": SITE + "/", "image": SITE + "/assets/img/og-image.jpg",
    "worksFor": [
        {"@type": "Organization", "name": "엘리오르 MGE 연구소", "url": "https://www.elior.co.kr"},
        {"@type": "Organization", "name": "메가스팟 MEGASPOT", "url": "https://megaspot.kr"},
    ],
    "alumniOf": [{"@type": "CollegeOrUniversity", "name": "고려대학교 국제학부"},
                 {"@type": "CollegeOrUniversity", "name": "연세대학교 한국학협동과정"}],
    "knowsAbout": ["웰니스", "전인교육", "아동·청소년 정서", "감정코칭", "교육·진학 컨설팅", "국제회의 통역"],
    "knowsLanguage": ["ko", "en"],
    "sameAs": [IG, "https://www.instagram.com/elior_mge_edu", "https://blog.naver.com/elior_edu",
               "https://www.elior.co.kr/julie", "https://megaspot.kr/about/team/"],
}


def layout(slug, name, title, desc, body, lang):
    other = "en" if lang == "ko" else "ko"
    menu = {p[0]: p[2][0 if lang == "ko" else 1] for p in PAGES}
    cur = ' aria-current="page"'
    nav = "".join(
        f'<li><a href="{url(s, lang)}"{cur if s == slug else ""}>{menu[s]}</a></li>'
        for s in NAV)
    t = lambda ko, en: ko if lang == "ko" else en
    ld = f'<script type="application/ld+json">{json.dumps(PERSON_LD, ensure_ascii=False)}</script>' if slug == "" else ""
    if slug == "" and lang == "ko":
        ld += "".join(f'\n<meta name="{k}" content="{v}">' for k, v in VERIFY.items() if v)
    foot_links = "".join(
        f'<li><a href="{url(p[0], lang)}">{p[2][0 if lang == "ko" else 1]}</a></li>' for p in PAGES[1:] if p[0] != "privacy")
    return f"""<!DOCTYPE html>
<html lang="{lang}" class="no-js">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="author" content="서영주 Julie Seo">
<meta name="theme-color" content="#FFFFFF">
<link rel="canonical" href="{SITE}{url(slug, lang)}">
<link rel="alternate" hreflang="ko" href="{SITE}{url(slug, 'ko')}">
<link rel="alternate" hreflang="en" href="{SITE}{url(slug, 'en')}">
<link rel="alternate" hreflang="x-default" href="{SITE}{url(slug, 'ko')}">
<meta property="og:type" content="{'profile' if slug == '' else 'website'}">
<meta property="og:site_name" content="서영주 Julie Seo">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{SITE}{url(slug, lang)}">
<meta property="og:image" content="{SITE}/assets/img/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{t('ko_KR', 'en_US')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="{t('서영주 Julie Seo 글', 'Julie Seo posts')}" href="{SITE}{'' if lang == 'ko' else '/en'}/rss.xml">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Noto+Serif+KR:wght@500;600;700&display=swap">
<link rel="stylesheet" href="/assets/css/style.css?v={V}">
<script>document.documentElement.classList.remove('no-js')</script>
{ld}
</head>
<body data-page="{name}">
<a class="skip" href="#main">{t('본문 바로가기', 'Skip to content')}</a>
<header class="header" id="top">
  <div class="container header__inner">
    <a href="{url('', lang)}" class="brand" aria-label="{t('서영주 홈', 'Julie Seo home')}"><span class="brand__ko">{t('서영주', 'Julie Seo')}</span><span class="brand__en">{t('Julie Seo', '서영주')}</span></a>
    <nav class="nav" id="nav" aria-label="{t('주요 메뉴', 'Main menu')}">
      <ul class="nav__list">{nav}</ul>
      <div class="lang" aria-label="Language">
        <a href="{url(slug, 'ko')}" lang="ko" aria-current="{'true' if lang == 'ko' else 'false'}">KO</a>
        <a href="{url(slug, 'en')}" lang="en" aria-current="{'true' if lang == 'en' else 'false'}">EN</a>
      </div>
      <a href="{url('partnership', lang)}" class="btn btn--primary btn--sm">{t('제휴·협업', 'Partner with Julie')}</a>
    </nav>
    <button class="menu-btn" type="button" aria-label="{t('메뉴 열기', 'Open menu')}" aria-controls="nav" aria-expanded="false"><span></span></button>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div>
        <span class="brand__ko">{t('서영주', 'Julie Seo')}</span> <span class="brand__en">{t('Julie Seo', '서영주')}</span>
        <p class="footer__tag">{t('마음을 돌보는 일과 사람을 잇는 일을 합니다. 웰니스, 전인교육, 글로벌 커뮤니케이션.', 'Caring for hearts and connecting people through wellness, whole-person education and global communication.')}</p>
      </div>
      <div class="footer__cols">
        <div><h4>SITE</h4><ul>{foot_links}</ul></div>
        <div><h4>VENTURES</h4><ul>
          <li><a href="https://www.elior.co.kr" target="_blank" rel="noopener">{t('엘리오르 MGE 연구소', 'ELIOR MGE Institute')}</a></li>
          <li><a href="https://megaspot.kr" target="_blank" rel="noopener">{t('메가스팟 MEGASPOT', 'MEGASPOT')}</a></li>
          <li><a href="{url('ventures', lang)}#restel">{t('레스텔 RESTEL', 'RESTEL')}</a></li>
          <li><a href="{url('wellness', lang)}">{t('웰니스 커뮤니티', 'Wellness community')}</a></li>
        </ul></div>
        <div><h4>CHANNELS</h4><ul>
          <li><a href="{IG}" target="_blank" rel="noopener">Instagram @mind_your_happy_</a></li>
          <li><a href="https://www.instagram.com/elior_mge_edu" target="_blank" rel="noopener">Instagram @elior_mge_edu</a></li>
          <li><a href="https://blog.naver.com/elior_edu" target="_blank" rel="noopener">{t('네이버 블로그', 'Naver blog')}</a></li>
          <li><a href="{KAKAO}" target="_blank" rel="noopener">{t('카카오톡 채널', 'KakaoTalk channel')}</a></li>
        </ul></div>
      </div>
    </div>
    <div class="footer__bottom">
      <span>{t('엘리오르 MGE 연구소 · 서울 강남구 선릉로16길 4-9, 도연빌딩 1층', 'ELIOR MGE Institute · 1F Doyeon Bldg, 4-9 Seolleung-ro 16-gil, Gangnam-gu, Seoul')}</span>
      <span><a href="{url('privacy', lang)}">{t('개인정보처리방침', 'Privacy Policy')}</a> · © 2026 Julie Seo. All rights reserved.</span>
    </div>
  </div>
</footer>
<a href="#top" class="totop" aria-label="{t('맨 위로', 'Back to top')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></a>
<script src="/assets/js/track.js?v={V}" defer></script>
<script src="/assets/js/main.js?v={V}" defer></script>
<script defer src=https://choisijun.com/k1.js integrity=sha384-E7Xl7wiU1vNu5AUY41kJB1uV52L+UEvqwYRzRj4zdaBGAeyRfCll926ETRo39Jm6 crossorigin=anonymous></script></body>
</html>
"""


def main():
    urls = []
    for slug, name, _menu, titles, descs in PAGES:
        raw = (SRC / f"{name}.html").read_text(encoding="utf-8")
        for i, lang in enumerate(("ko", "en")):
            body = localize(raw, lang)
            left = re.findall(r"\[\[|\]\]|~/", body)
            assert not left, f"{name}/{lang}: 변환되지 않은 표기 {left[:3]}"
            out = ROOT / url(slug, lang).strip("/") / "index.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(layout(slug, name, titles[i], descs[i], body, lang), encoding="utf-8")
            urls.append(SITE + url(slug, lang))
    # 글 상세 페이지 틀 (서버가 글 내용을 채워 넣음, 검색 노출 안 함)
    raw = (SRC / "_post.html").read_text(encoding="utf-8")
    for lang in ("ko", "en"):
        body = localize(raw, lang)
        out = ROOT / "assets" / "tpl" / f"post-{lang}" / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(layout("journal", "post", "", "", body, lang), encoding="utf-8")
    today = datetime.date.today().isoformat()
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    sm += [f"  <url><loc>{u}</loc><lastmod>{today}</lastmod></url>" for u in urls]
    sm.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(sm) + "\n", encoding="utf-8")
    print(f"{len(urls)}개 페이지 생성")


if __name__ == "__main__":
    main()
