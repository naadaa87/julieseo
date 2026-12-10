# 서영주 Julie Seo 공식 홈페이지

서영주(줄리)의 퍼스널브랜딩, 제휴·협업, 웰니스·전인교육 플랫폼 소개를 위한 홈페이지입니다.
주소: https://julieseo.pages.dev (영어: https://julieseo.pages.dev/en/)

GitHub `main` 브랜치에 올리면 Cloudflare Pages가 자동으로 다시 배포합니다. 빌드 설정은 따로 없습니다(Framework: None, 출력 폴더: `/`).

## 페이지 구성

| 주소 | 내용 |
| --- | --- |
| `/` | 홈: 소개 한 줄, 세 가지 일(웰니스·전인교육·글로벌), 이끄는 사업, 제휴 안내 |
| `/about/` | 소개: 이야기, 일하는 원칙, 전체 경력(탭) |
| `/wellness/` | 웰니스: K-웰니스 커뮤니티 취지, 프로그램 구상, 공간, 인스타그램 |
| `/education/` | 전인교육: 엘리오르 MGE 연구소 관점, 프로그램, 공간, 무료 자료 |
| `/ventures/` | 사업: 엘리오르, 메가스팟, 레스텔, 웰니스 커뮤니티 |
| `/speaking/` | 활동: 통역, 한·영 사회, 강연 기록과 주제 |
| `/journal/` | 콘텐츠: 카드뉴스, 블로그 주제, 무료 워크시트, 웰니스 소식 |
| `/partnership/` | 제휴·협업: 대상, 협업 방식, 진행 순서, 문의 양식 |
| `/contact/` | 문의: 용건별 창구, 오시는 길 |
| `/en/…` | 위 페이지의 영어판 |

## 내용을 고치는 방법

페이지 원본은 `tools/pages/` 폴더에 있습니다. 최상단의 `about/index.html` 같은 파일은 자동으로 만들어진 결과물이라 직접 고치지 않습니다.

1. `tools/pages/페이지이름.html`에서 문장을 고칩니다.
   - `[[한국어 문장||English sentence]]` 형태로 두 언어가 나란히 적혀 있습니다.
   - 링크의 `~/about/`은 언어에 맞는 주소(`/about/` 또는 `/en/about/`)로 바뀝니다.
2. 저장소 최상단에서 `python3 tools/build.py`를 실행하면 한국어·영어 18개 페이지와 `sitemap.xml`이 다시 만들어집니다.
3. 바뀐 파일을 모두 `main`에 올립니다.

메뉴, 헤더, 푸터, 페이지 제목과 검색 설명은 `tools/build.py` 안에 있습니다.

## 폴더

```
tools/build.py        페이지 생성 스크립트 (공통 틀, 메뉴, 제목·설명)
tools/pages/*.html    페이지별 본문 원본
assets/css/style.css  디자인
assets/js/main.js     메뉴, 탭, 등장 효과, 제휴 문의 양식
assets/img/julie/     프로필 사진
assets/img/wellness/  웰니스 공간·컨셉 이미지 (출처: @mind_your_happy_)
assets/img/spaces/    메가스팟 사진 (출처: megaspot.kr)
assets/img/elior/     엘리오르 공간·자료 사진 (출처: elior.co.kr)
assets/img/cards/     엘리오르 카드뉴스 표지 (출처: @elior_mge_edu)
_headers, robots.txt, sitemap.xml, 404.html
```

## 도메인을 바꿀 때

전용 도메인을 연결하면 `tools/build.py`의 `SITE` 값과 `robots.txt`의 주소를 바꾼 뒤 다시 빌드합니다.

## 제휴 문의 양식

`/partnership/`의 양식은 입력 내용을 서버로 보내지 않습니다. 내용을 정리해 복사해 주고, 방문자가 카카오톡 채널에 붙여넣어 보내는 방식입니다. 전용 이메일이 생기면 메일 전송 방식으로 바꿀 수 있습니다.
