# 서영주 Julie Seo 공식 홈페이지

서영주(줄리)의 퍼스널브랜딩, 제휴·협업, 웰니스·전인교육 플랫폼 소개를 위한 홈페이지입니다.
주소: https://julieseo.kr (영어: https://julieseo.kr/en/) · Cloudflare Pages 기본 주소 julieseo.pages.dev, www.julieseo.kr 은 julieseo.kr 로 이동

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

## 도메인과 검색엔진

- 도메인 julieseo.kr 은 Cloudflare Pages 프로젝트 `julieseo`의 Custom domains 에 연결되어 있습니다.
- www.julieseo.kr 과 julieseo.pages.dev 는 julieseo.kr 로 301 이동합니다(Cloudflare 리디렉션 규칙).
- 주소를 바꿀 때는 `tools/build.py`의 `SITE` 값과 `robots.txt`의 Sitemap 주소를 바꾼 뒤 다시 빌드합니다.
- 검색엔진 소유 확인용 메타 태그는 `tools/build.py`의 `VERIFY`에 값을 넣고 다시 빌드하면 홈 화면에 들어갑니다.
- 다음(카카오) 웹마스터도구 인증 문구는 `robots.txt` 맨 아래 줄에 있습니다.

## 글(Journal) 게시판과 RSS

- 글은 관리자 화면 **글 관리** 메뉴에서 브라우저로 씁니다(https://julieseo.kr/admin/#posts). 파이썬·깃 작업이 필요 없습니다.
- 글은 D1 데이터베이스(`posts` 표)에, 올린 사진은 `media` 표에 저장되고 `/media/번호.webp` 주소로 보입니다. 사진은 브라우저에서 긴 변 1,600px로 줄여서 올립니다(최대 1.5MB).
- 목록: `/journal/`(한국어), `/en/journal/`(영어) — 콘텐츠 페이지의 `data-board` 자리에 서버가 글 카드를 채웁니다. 분류(`?cat=`)와 쪽(`?page=`, 9개씩)을 지원합니다.
- 글 주소: `/journal/글주소/`. 상세 화면 틀은 `tools/pages/_post.html` → 빌드하면 `assets/tpl/post-ko/`, `post-en/`이 만들어집니다.
- 상태: 임시저장(비공개) / 발행 / 예약(발행 일시를 미래로). 임시저장 글은 관리자 화면의 "실제 화면 미리보기"로만 볼 수 있습니다.
- 본문은 간단한 마크다운입니다: `## 소제목`, `**굵게**`, `[글자](주소)`, `> 인용`, `- 목록`, `![설명](사진주소)`, 유튜브 주소 한 줄. HTML 태그는 글자로 보입니다.
- RSS: `/rss.xml`(한국어), `/en/rss.xml`(영어). 사이트맵 `/sitemap.xml`에는 발행한 글이 자동으로 더해집니다.
- 발행·수정·삭제 때 IndexNow(빙·네이버 등)로 바뀐 주소를 알립니다. 키 파일: `/7c1e4b9a2f5d48e3a6b0c9d2e1f3a7b5.txt`
- 관련 코드: `server/journal.js`(공개 화면·RSS·사이트맵), `server/posts.js`(저장 규칙), `assets/js/journal-core.js`(마크다운·분류, 서버와 관리자 공용), `functions/journal/`, `functions/api/admin/posts/`, `functions/api/admin/media/`

## 관리자(Admin)와 KPI

관리자 화면: `/admin/` (검색엔진에 노출되지 않음)

| 메뉴 | 보는 것 |
| --- | --- |
| 대시보드 | 방문자, 방문 수, 페이지뷰, 신청 접수, 신청 전환율, 방문당 페이지, 평균 참여 시간, 이탈률(이전 기간 대비), 일별 추이, 이번 달 목표 |
| 목표 달성 | 3대 목표별 월간 KPI 12개와 목표 대비 달성률·페이스, 목표 설정, KPI 사전 |
| 방문자 | 신규·재방문, 기기, 언어, 국가, 요일·시간대 히트맵 |
| 페이지 조회 | 페이지별 조회수, 방문자, 진입, 이탈률, 참여 시간, 스크롤 |
| 유입 경로 | 채널별 방문·신청·전환율, 참조 사이트, 랜딩 페이지, UTM 캠페인, 캠페인 링크 만들기 |
| 행동·전환 | 카카오톡·인스타그램·콘텐츠 클릭, 신청 양식 3종 퍼널 |
| 예약·신청 | 신청 목록, 상태(신규·연락함·진행 중·완료·보류·스팸), 메모, 검색, CSV 내려받기 |
| 설정 | 내 방문 제외, 데이터 보관 기간, 데이터 현황 |

### 구조

- `functions/api/track.js` 방문·클릭 기록 수집 (쿠키 없음, IP 저장 안 함)
- `functions/api/submit.js` 예약·사전신청·제휴 제안 접수 (숨은 입력칸, 작성 시간, 횟수 제한으로 스팸 방지)
- `functions/api/admin/*` 관리자 API (로그인 후 7일 유지되는 서명 쿠키)
- `server/lib.js` 공용 함수와 DB 테이블 정의 (테이블은 첫 요청 때 자동 생성)
- `assets/js/track.js` 방문 통계 스크립트, `assets/js/main.js` 신청 양식 처리
- `admin/index.html`, `assets/admin/*` 관리자 화면

### Cloudflare 설정 (한 번만)

1. D1 데이터베이스를 만들고, Pages 프로젝트 `julieseo` → 설정 → Bindings에 **D1 데이터베이스, 변수 이름 `DB`** 로 연결합니다.
2. 설정 → 변수 및 비밀에 **비밀(Secret) `ADMIN_PASSWORD`** 를 추가합니다.
3. 다시 배포하면 적용됩니다. 비밀번호를 바꿀 때도 2번 값을 바꾸고 다시 배포합니다.

### 로컬에서 테스트

```
npx wrangler pages dev . --d1 DB=julieseo-local
```
`.dev.vars` 파일에 `ADMIN_PASSWORD=테스트용비밀번호`를 넣어 두면 로그인할 수 있습니다(이 파일은 저장소에 올리지 않습니다).
