# 서영주 Julie Seo 개인 홈페이지

엘리오르 MGE 연구소 서영주(줄리) 소장의 개인 브랜딩 사이트입니다.
빌드 도구 없이 HTML·CSS·JS만으로 만든 정적 사이트라서 GitHub에 올리고 Cloudflare Pages에 연결하면 바로 배포됩니다.

## 폴더 구성

```
index.html            메인 페이지 (한국어 원문)
404.html              없는 주소로 들어왔을 때 보이는 페이지
_headers              Cloudflare 보안·캐시 헤더
robots.txt            검색엔진 수집 허용
sitemap.xml           검색엔진용 사이트맵
assets/
  css/style.css       디자인
  js/i18n.js          영어 문구 (KO/EN 전환)
  js/main.js          메뉴, 탭, 스크롤 효과, 언어 전환
  img/                프로필 사진, 공유용 썸네일(og-image.jpg)
  favicon.svg         브라우저 탭 아이콘
```

## Cloudflare Pages 배포 순서

1. GitHub에서 새 저장소를 만들고 이 폴더의 파일을 그대로 올립니다. (`index.html`이 저장소 최상단에 있어야 합니다)
2. Cloudflare 대시보드 → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** 에서 저장소를 선택합니다.
3. 빌드 설정은 이렇게 둡니다.
   - Framework preset: **None**
   - Build command: **비워 두기**
   - Build output directory: **/** (또는 비워 두기)
4. **Save and Deploy** 를 누르면 `프로젝트명.pages.dev` 주소가 생깁니다.
5. 이후 GitHub에 수정본을 올릴 때마다 자동으로 다시 배포됩니다.

## 배포 후 꼭 바꿀 것: 사이트 주소

공유 썸네일과 검색 등록에 쓰이는 주소가 임시로 `https://julieseo.pages.dev` 로 들어가 있습니다.
실제 주소(예: `julieseo.com` 또는 Cloudflare가 준 `xxx.pages.dev`)가 정해지면 아래 파일에서 한 번에 바꿔 주세요.

- `index.html` — canonical, og:url, og:image, JSON-LD의 url·image
- `robots.txt`, `sitemap.xml`

## 문구 수정

- 한국어: `index.html`에서 해당 문장을 직접 고치면 됩니다.
- 영어: `assets/js/i18n.js`에서 같은 키(`data-i18n` 값)를 찾아 고칩니다.
- 주소 뒤에 `?lang=en` 을 붙이면 영어 화면으로 바로 열립니다. 해외 지인이나 인스타그램 프로필 링크에는 이 주소를 쓰면 좋습니다.

## 사진 교체

`assets/img/julie-hero.webp`(배경이 투명한 누끼 사진)와 `julie-portrait.webp`를 같은 이름으로 바꿔 넣으면 됩니다.
누끼 사진은 세로가 긴 상반신 컷일 때 가장 자연스럽습니다.
