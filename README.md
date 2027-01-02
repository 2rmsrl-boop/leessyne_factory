# LEESSY HUB — 전계정 프로필 링크 허브

인포크(InpockLink) 없이 **0원**으로 운영하는 계정별 컨셉 매거진 프로필 링크.
순수 HTML/CSS/JS + `data/<account>.json` 구조라 GitHub Pages · Cloudflare Pages 같은 무료 정적 호스팅에 폴더째 올리면 그대로 동작합니다.

> 이 허브는 **프로필 링크(링크 인 바이오) 페이지**입니다. 인포크의 DM 자동응답은 대체하지 않습니다. (1/2 이후 `@leessyne` 인포크 DM 자동화는 기존대로 유지)

---

## 1. 미리보기 (390×844 모바일, 실제 캡처)

| 화면 | 파일 |
| --- | --- |
| `@leessyne` 전체 | `previews/01_leessyne_390.png` |
| `@zipsooni_note` 전체 (대가성 문구 고정 포함) | `previews/02_zipsooni_390.png` |
| `@visizca` 전체 | `previews/03_visizca_390.png` |
| 검색 결과 — `냄새` (전체 11개 중 6개) | `previews/04_leessyne_search_390.png` |
| 검색 결과 — 뷰포트 컷 (390×844) | `previews/04b_leessyne_search_viewport_390.png` |
| 대가성 문구 sticky 확인(스크롤 후) | `previews/02b_zipsooni_scrolled_390.png` |
| 상세 시트(하단 시트) | `previews/05_leessyne_sheet_390.png` |
| 허브 디렉터리 (모바일 / 데스크톱 3열) | `previews/06_hub_390.png` · `previews/11_hub_desktop.png` |
| 그 외 계정 (`@zipbab_memo` · `@oneroom_honey` · `@cart_yojung`) | `previews/08_zipbab_390.png` · `previews/09_oneroom_390.png` · `previews/10_cart_390.png` |

### v2 — 계정별 폰트 개편 후 (2026-12-31, `previews_v2/`)

| 계정 | 전체 페이지 | 뷰포트 390×844 |
| --- | --- | --- |
| `@leessyne` · Gowun Batang | `previews_v2/01_leessyne_v2.png` | `previews_v2/01_leessyne_v2_top.png` |
| `@zipsooni_note` · Maru Buri | `previews_v2/02_zipsooni_v2.png` | `previews_v2/02_zipsooni_v2_top.png` |
| `@zipbab_memo` · Hahmlet | `previews_v2/03_zipbab_v2.png` | `previews_v2/03_zipbab_v2_top.png` |
| `@oneroom_honey` · SUIT | `previews_v2/04_oneroom_v2.png` | `previews_v2/04_oneroom_v2_top.png` |
| `@visizca` · Pretendard 800 + JetBrains Mono | `previews_v2/05_visizca_v2.png` | `previews_v2/05_visizca_v2_top.png` |
| `@cart_yojung` · Gmarket Sans | `previews_v2/06_cart_v2.png` | `previews_v2/06_cart_v2_top.png` |
| 허브 디렉터리 | `previews_v2/07_hub_v2.png` | — |

폰트 로드·회귀 QA 결과: `tools/fonts_v2_result.json`

---

## 2. 폴더 구조

```
bio-hub/
├─ index.html                전체 계정 허브 디렉터리
├─ account.html              계정 페이지 (account.html?a=leessyne) — 같은 화면의 대체 진입점
├─ leessyne/index.html       계정별 진입점 (→ /leessyne_factory/leessyne/)
├─ zipsooni/index.html       ⋮ 6개 계정: leessyne · zipsooni · zipbab · oneroom · visizca · cart
├─ data/
│   ├─ accounts.json         허브 카드 순서 ["leessyne", ...]
│   └─ <account>.json        계정 1개 = 파일 1개 (테마·카테고리·아이템 전부 여기)
├─ assets/
│   ├─ styles.css            매거진 스타일 (계정 테마는 CSS 변수로 주입)
│   ├─ app.js                렌더 · 검색 · 필터 · 정렬 · 시트 · URL 쿼리
│   ├─ favicon.svg
│   ├─ fonts/                Pretendard · Nanum Myeongjo (자체 호스팅 woff / CDN 폴백)
│   ├─ covers/               실제 캐러셀 표지 크롭 이미지 (5장)
│   └─ pdf/                  무료 공개 PDF 자료 (zipbab-menu-board-v2.1.pdf — 메뉴판 v2.1, 53쪽·89종)
├─ previews/                 QA 스크린샷 (v1)
├─ previews_v2/              계정별 폰트 개편 후 390px 스크린샷 (v2)
├─ tools/qa_shots.py         Playwright QA + 캡처 스크립트 (v1)
├─ tools/qa_v2_shots.py      폰트 로드(document.fonts) 확인 + v2 캡처/회귀 QA
├─ .nojekyll                 GitHub Pages Jekyll 처리 생략
└─ README.md
```

**모든 경로는 상대 경로**입니다. (`../assets/...`, `../data/<account>.json`)
그래서 `https://2rmsrl-boop.github.io/leessyne_factory/leessyne/` 처럼 하위 폴더 배포에서도 깨지지 않습니다.

### 로컬에서 보기

```bash
cd work/bio-hub
python3 -m http.server 8765
# http://127.0.0.1:8765/            → 허브
# http://127.0.0.1:8765/leessyne/   → @leessyne
```

> `fetch()`로 JSON을 읽으므로 `file://`로 열지 말고 **로컬 서버로** 여세요.

---

## 3. 계정별 테마

| id | 핸들 | 이름 | 컨셉 | 팔레트 | 디스플레이 폰트 (v2) | 제휴 모드 |
| --- | --- | --- | --- | --- | --- | --- |
| `leessyne` | `@leessyne` | 리씨네 살림메모 | 종합 리믹스 허브 · 아카이브 | 아이보리 리넨 + 테라코타 | **Gowun Batang** 700 (Google Fonts) — 우아한 잡지 표지 | `affiliateEnabled: false` (아카이브 모드) |
| `zipsooni` | `@zipsooni_note` | 집순이 리빙노트 | 향·옷장·헤어/바디 | 크림 · 세이지 · 앰버 | **Maru Buri** 400 (jsDelivr) — 얇고 넓은 자간의 향수 룩북 | `true` |
| `zipbab` | `@zipbab_memo` | 오늘의 집밥메모 | 1인 식탁 / Table Journal | 웜 우드 · 베이지 · 에스프레소 | **Hahmlet** 600/700 (Google Fonts) — 따뜻한 레시피북 | `true` |
| `oneroom` | `@oneroom_honey` | 원룸일기 | 조명·무타공·수납 | 소프트 샌드 · 올리브 | **SUIT** Variable (jsDelivr) — 명조 없이 조밀한 인테리어 산스 | `true` |
| `visizca` | `@visizca` | 비지스카 · 일잘러의 엑셀·한글 | 직장인 엑셀·한글 1분 팁 + 실습파일/템플릿 | 라이트 슬레이트 · 딥 그린 | **Pretendard** 800 + **JetBrains Mono** (EP·수식·카운터) | `false` (별도 고지 문구) |
| `cart` | `@cart_yojung` | 장바구니 요정 | 발견형 꿀템 큐레이션 | 오프화이트 · 코랄 | **Gmarket Sans** Bold (jsDelivr @font-face) — 볼드 편집숍 | `true` |

### 계정별 타이포그래피 (v2 · 2026-12-31)

- 본문은 6개 계정 공통으로 자체 호스팅 **Pretendard**(`assets/fonts/`)를 쓰고, 제목·배지·숫자만 계정별 디스플레이 폰트로 갈린다.
  (`oneroom`은 본문까지 SUIT — `--font-body` 자체를 계정 CSS에서 덮어씀)
- 폰트 규칙은 `styles.css` 맨 아래 **ACCOUNT TYPOGRAPHY (v2)** 블록: `body[data-account="<id>"]` 선택자로 `--font-display`·자간·굵기·배지 모양을 지정.
- CDN 폰트 로드는 계정 HTML `<head>`의 `<link>`(Gowun Batang·Hahmlet·JetBrains Mono = Google Fonts / Maru Buri·SUIT = jsDelivr), Gmarket Sans는 `styles.css`의 `@font-face`(jsDelivr projectnoonnu).
  `account.html?a=<id>` 같은 동적 진입은 `app.js`의 `ACCOUNT_FONTS`가 같은 `<link>`를 주입한다.
- CDN이 막혀도 로컬 폴백(`Nanum Myeongjo` · `Pretendard` · 시스템 산스)으로 읽힌다. 허브(`index.html`) 카드 제목도 계정별 디스플레이 폰트로 미리보기된다(`data-acct`).
- 검증: `python3 tools/qa_v2_shots.py` → `tools/fonts_v2_result.json`에 계정별 `document.fonts` loaded 목록·적용 폰트·콘솔 에러 0·검색/카테고리/시트 회귀 결과가 남는다.

### CTA·상세 리뉴얼 (v3 · 2027-01-02)

- **주요 CTA 버튼**: 카드 footer와 상세 시트 상단·하단 모두 동일한 `.btn.btn--primary` 버튼을 쓴다.
  `min-height:48px`(카드 52px · 상세 54/56px), `font-weight:700`, 흰 글자, 계정별 `theme.cta` 색을 채운다.
  계정별 `theme.cta` — `zipbab #C2410C`(웜 오렌지레드) · `visizca #1D4ED8`(딥 인디고블루) · `leessyne #047857`(에메랄드) · `oneroom #4F6B2F` · `zipsooni #4E6B3D` · `cart #C9351C`. 미지정이면 `accent`를 쓴다.
- **버튼 위치**: 카드 하단(상태 줄 + 주 버튼), 상세 시트 히어로 바로 아래(top CTA)와 시트 하단 고정 바(bottom CTA, 스크롤해도 항상 보임). *(→ v3.1에서 하단 고정 바는 제거되고 히어로 CTA만 남았다. 아래 'v3.1 한 화면 슬림판' 참고)*
  외부 링크 카드(PDF 다운로드·Gumroad·인스타)에도 상태 줄 오른쪽에 **'자세히 보기'** 보조 진입점이 있어 상세를 열 수 있다.
  링크가 없는 항목의 상세 하단 CTA는 **'같은 주제 더 보기'** — `moreQuery`(없으면 첫 keyword)로 보드 검색을 다시 건다.
- **상세 시트**: 미니 랜딩페이지 구조 — 배지(`badges`) → 제목 → 요약 → top CTA → `detail` 리드 → **이런 분께 딱 좋아요**(`audience`) → **안에 담긴 내용**(`contents`) → **바로 쓰는 방법**(`steps`) → **안내 사항**(`notes`) → 검색 태그 → 상태 안내 → 하단 고정 CTA.
- 기존 `.cta` 클래스는 빈 상태· 오류 화면용 보조 버튼으로만 남아 있다.

### 한 화면 슬림판 (v3.1 · 2027-01-02)

GG님 피드백 — *"자세히 보기 들어가서 내용이 또 너무 많으면 사람들이 안 보게 되거든. 쇼츠, 릴스 시대에 스크롤하고 상세히 읽는 거 힘들어함. 심플하고 직관적이고 한눈에 들어올 수 있도록!"*

- **첫 화면(390×844)에 다 들어오는 시트**: 헤더(뱃지 최대 3개 · 제목 · 요약) → **큰 기본 CTA**(`PDF 무료 받기 ↓` / `유료 팩 자세히 보기 ↗` / `게시물 보기 ↗` · 링크 없는 항목은 `같은 주제 더 보기`) → **'이런 분께 딱 좋아요' 3줄**(한 줄짜리 짧은 체크 3개, `highlights`) → **`자세한 구성 · 안내 보기 ▾`** 토글.
- **긴 섹션은 접어 둔다**: `detail` 리드문 · `안에 담긴 내용` · `바로 쓰는 방법` · `안내 사항` · 검색 태그 · 상태 안내는 `<details class="sheet-more">` 안에 기본 **접힘** 상태로 들어간다. 열면 토글이 스크롤 영역 맨 위로 부드럽게 올라온다.
- **하단 고정 CTA(`sheet__foot`) 제거**: 상단 CTA와 중복이라 없애고, `.sheet__scroll` 하단 패딩 `calc(80px + env(safe-area-inset-bottom))`으로 Netlify 무료 플랜이 주입하는 `#nl-badge-frame`(우하단 188×64, `Powered by Netlify`)이 버튼·본문을 가리지 않게 했다.
- **`highlights` 필드**: '이런 분께 딱 좋아요'의 짧은 한 줄 3개(`string[]`, 각 14~19자). 없으면 `audience` 앞 3개로 대체한다. `audience`(긴 문장 목록)는 데이터에 그대로 남아 있고, 시트에서는 `highlights`만 먼저 보여 준다.
- 검증: `work/leessyne-qa-v3/qa_v31.py` — 390×844에서 제목·뱃지 3개·CTA·3줄(각 1줄)·접힘 토글이 첫 화면 안에(토글 bottom < 배지 top 780) 들어오고, 글자 잘림 0 · 배지 겹침 0 · 가로 넘침 0 · 콘솔 에러 0.

### 법규·신뢰 규칙 (자동)

- `affiliateEnabled: true` 인 계정은 페이지 최상단에 **sticky** 공정위 문구가 항상 고정됩니다.
  > 이 페이지의 일부 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.
- `leessyne`은 **`affiliateEnabled: false`** — 2027-01-02 링크 제한 해제 전까지 제휴 링크 없이 순수 아카이브/큐레이션 모드. 해제 후 `true`로 바꾸면 그 즉시 상단 문구가 자동 노출됩니다.
- `affiliate: true`가 붙은 항목 링크에는 `rel="sponsored nofollow noopener noreferrer"`가 자동으로 붙습니다. `url`이 없는 항목은 무엇도 열지 않고 안내 시트만 띄웁니다.

---

## 4. JSON 스키마 (계정 파일 1장 요약)

`data/<account>.json`

```json
{
  "schemaVersion": 1,
  "id": "leessyne",
  "handle": "@leessyne",
  "name": "리씨네 살림메모",
  "kicker": "LEESSYNE — LIVING ARCHIVE",
  "tagline": "한 줄 소개 (헤더 문장)",
  "moodBadges": ["종합 살림", "리믹스 허브", "아카이브 모드"],
  "theme": {
    "display": "serif",
    "bg": "#F7F2E8", "surface": "#FFFDF9", "ink": "#26221C", "muted": "#7A7062",
    "line": "#E5DAC7", "accent": "#B05026", "accentSoft": "#F1E3D1", "onAccent": "#FFFFFF"
  },
  "affiliateEnabled": false,
  "archiveModeNote": "아카이브 모드 — 2027-01-02 전까지 순수 아카이브 · 큐레이션으로만 운영합니다.",
  "disclosureNote": "affiliateEnabled: false 인데 별도 고지가 필요할 때만 (선택)",
  "updatedAt": "2026-12-31",
  "quickSearches": ["무드", "보풀", "냄새", "호텔"],
  "categories": [
    { "id": "scent", "label": "향·바디", "en": "SCENT NOTE", "icon": "droplet" }
  ],
  "items": [
    {
      "id": "ep02-scent-mood",
      "ep": "EP.02",
      "title": "좋아하는 향끼리도 섞이면 어수선해져요",
      "summary": "샴푸·바디·빨래향을 하나의 무드로 묶는 법 — 오늘의 무드 3갈래.",
      "category": "scent",
      "kind": "무드 노트",
      "productName": "제품명 (선택 — 검색·카드에 노출)",
      "coverWord": "무드",
      "image": "assets/covers/leessyne-ep02.jpg",
      "keywords": ["무드", "살냄새", "코튼·머스크"],
      "tags": ["향", "빨래향"],
      "publishedAt": "2026-12-31",
      "status": "ready",
      "stateLabel": "제작 완료 / 링크 연결 전",
      "url": null,
      "affiliate": false,
      "ctaLabel": "게시물 보기",
      "detail": "시트에 보여 줄 본문 (\\n 줄바꿈)"
    }
  ]
}
```

### 필드 규칙

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| `items[].id` | ✔ | 계정 안에서 고유한 슬러그(영문·숫자·하이픈). 시트·버튼 연결에 사용 |
| `items[].ep` | ✔ | 시리즈 번호 배지 (`EP.02`, `NO.03`, `FILE.01` 등). 검색 대상 |
| `items[].title` | ✔ | 카드 제목 (디스플레이 폰트) |
| `items[].summary` | ✔ | 한 줄 요약 |
| `items[].category` | ✔ | `categories[].id` 중 하나 |
| `items[].kind` |  | 구분 라벨 (`무드 노트`, `실사용템`, `무료 실습파일`, `크몽 템플릿` 등) |
| `items[].productName` |  | 제품명 (있으면 카드에 `제품` 라벨로 노출 + 검색) |
| `items[].coverWord` |  | 타이포 표지 중앙 단어 (없으면 첫 keyword) |
| `items[].image` |  | 커버 사진 경로 (root 기준 `assets/covers/...`). 없으면 타이포 표지 자동 생성 |
| `items[].keywords` / `tags` |  | 검색어. 시트 하단에 `#키워드`로 표시 |
| `items[].publishedAt` | ✔ | `YYYY-MM-DD`. **최신순 정렬 기준** |
| `items[].status` | ✔ | `published` / `ready` / `sample`. **`published`만 공개 보드·검색·최신 목록에 노출**되고, `ready`·`sample`(및 필드 누락)은 데이터에만 남고 렌더링에서 제외된다 |
| `items[].stateLabel` | ✔ | 카드 하단 상태 문구. 시안 단계에선 **`예시 / 링크 연결 전`** 처럼 솔직하게 |
| `items[].url` |  | 실제 링크가 확인된 항목만. 없으면 `null` → 버튼은 안내 시트만 연다 |
| `items[].affiliate` |  | 제휴 링크면 `true` (`rel="sponsored nofollow"`) |
| `items[].detail` |  | 시트 리드 문단 (2~3문장) |
| `items[].badges` |  | 상세 상단 배지 (무료/유료 · 쪽수/종수 · 업데이트 날짜 등). 카드에는 앞 3개까지 노출 |
| `items[].audience` |  | '이런 분께 딱 좋아요' 원본 체크리스트 (`string[]`) — `highlights`가 없을 때 앞 3개를 시트 첫 화면에 쓴다 |
| `items[].highlights` |  | 시트 첫 화면 '이런 분께 딱 좋아요' 3줄 (`string[]`, 짧은 한 줄 3개 · 각 14~19자) |
| `items[].contents` |  | '안에 담긴 내용' 목록 (`[{ "label": "...", "text": "..." }]`) |
| `items[].steps` |  | '바로 쓰는 방법' 번호 목록 (`string[]`) |
| `items[].notes` |  | '안내 사항' 주의·면책 (`string[]`) |
| `items[].ctaLabel` / `ctaNote` |  | 대표 CTA 문구 · 버튼 아래 한 줄 안내 |
| `items[].moreQuery` |  | 링크 없는 항목의 '같은 주제 더 보기' 검색어 (없으면 첫 keyword) |
| `theme.cta` / `theme.onCta` |  | 대표 CTA 버튼 배경/글자색 (미지정 시 `accent`/흰색) |
| `categories[]` | ✔ | `id`, `label`, `en`(표지 영문 라벨), `icon` |
| `theme.display` | ✔ | `serif` 또는 `sans` |
| `quickSearches` |  | 검색창 아래 추천 검색어 칩 (2~4개, **`published` 항목에서 최소 1개 매칭되는 말만** 넣는다) |

**아이콘 키**: `droplet` `shirt` `bath` `snow` `lamp` `box` `sparkle` `grid` `doc` `tag` `plate` `bag` `door` `cup` `hair` `cart`

---

## 5. 에이전트가 새 항목을 추가하는 규칙

1. **파일 하나만 수정** — `data/<account>.json`의 `items` 배열 **맨 앞**에 새 객체를 추가합니다. (정렬은 JS가 하므로 위치는 상관없지만 맨 앞이 보기 편함) 새 항목은 `status: "sample"`(또는 `"ready"`)로 두면 방문자에게 보이지 않고, 실제로 게시한 뒤 `status: "published"`로 바꾸면 그때부터 공개 보드에 나타납니다.
2. **`publishedAt`을 오늘 날짜로** 넣으면 자동으로 최신순 맨 위에 올라가고 **`NEW` 배지**가 붙습니다. (공개 항목 중 가장 큰 `publishedAt`이 자동 NEW — 별도 플래그 불필요, `sample`·`ready`는 정렬·NEW 계산에서 빠짐)
3. **`ep` 번호는 기존 최대값 +1**로 맞춥니다. (예: 마지막 `NO.09` → `NO.10`) `EP.` 시리즈는 시리즈물만.
4. **가짜 링크·가짜 최저가 금지** — 확인된 URL이 없으면 `url: null`, `stateLabel: "예시 / 링크 연결 전"`. 실측 가격을 쓸 땐 기준일을 함께 적습니다(`2026-12-22 실측 기준`).
5. **실제 게시/링크 연결 후** — `url`·`status: "published"`·`stateLabel: "게시됨 · 원문 링크"`로 갱신. 제휴 링크면 `affiliate: true`.
6. **제휴 링크가 생기는 계정**은 `affiliateEnabled: true` 유지 (상단 공정위 문구 자동 노출). `leessyne`은 1/2 해제 전까지 `false` 고정.
7. **`updatedAt`**을 오늘 날짜로 갱신합니다. (헤더 `UPDATED`는 공개 항목 중 최신 `publishedAt`을 우선 표시하고, 공개 항목이 없으면 `—`입니다)
8. **새 카테고리**가 필요하면 `categories`에 `{id,label,en,icon}`을 추가하고 `items[].category`에 그 id를 씁니다. 카테고리 칩·개수는 자동 계산됩니다.
9. **새 계정**을 추가하려면 `data/<new>.json` 생성 → `data/accounts.json`의 `order`에 추가 → `new/index.html`은 기존 계정 stub을 복사해 `data-account="new"`만 바꿈.
10. 수정 후 로컬 서버로 열어 **JSON 문법 오류·검색 동작**을 확인합니다. `tools/qa_shots.py`로 자동 QA/캡처 가능.

### 검색 동작

- 대상: `ep` · `seriesNo` · `title` · `summary` · `productName` · `kind` · 카테고리 라벨/ID · `keywords` · `tags` · `searchExtra`
- 정규화: 소문자 + 공백·`·` `.` `-` `_` `/` `+` `,` 제거 → `EP.02` / `ep 02` / `EP02` 모두 매칭, `Ctrl+E` / `ctrl e` 모두 매칭
- 여러 단어는 **AND** (예: `패딩 냄새` → 둘 다 포함한 항목)
- 입력 즉시 필터 + 결과 수 `전체 11개 중 6개` + 지우기 버튼 + 결과 없음 상태

### 직행 URL 파라미터

```
/leessyne/                        전체
/leessyne/?q=무드                 검색어 적용 상태로 열림
/leessyne/?q=무드&cat=향·바디      검색 + 카테고리 동시 적용
/leessyne/?cat=향·바디            카테고리만 적용
/visizca/?q=Ctrl+E                (URL 인코딩은 브라우저가 처리)
```

검색·칩을 조작하면 주소창에도 `?q=&cat=`가 자동 반영되므로, 그 주소를 그대로 인스타 프로필/댓글 안내에 쓸 수 있습니다. (예: "프로필 링크에서 `무드` 검색하세요" → `https://2rmsrl-boop.github.io/leessyne_factory/leessyne/?q=무드`)

---

## 6. GitHub Pages 0원 배포 (승인 후 실행)

대상: GitHub 계정 **`@2rmsrl-boop`**, 저장소 이름 **`leessyne_factory`** (Public).

### 한 번만 하면 되는 설정

1. GitHub → **New repository** → Repository name `leessyne_factory` → **Public** → Create (README/ignore 없이 빈 저장소).
2. 이 폴더에서 최초 push:

```bash
cd work/bio-hub
git init -b main
git add .
git commit -m "feat: Leessy Hub 프로필 링크 허브 v1"
git remote add origin https://github.com/2rmsrl-boop/leessyne_factory.git
git push -u origin main
```

> `gh`가 `@2rmsrl-boop`로 로그인돼 있으면 `gh repo create 2rmsrl-boop/leessyne_factory --public --source=. --push` 한 줄로도 됩니다. (현재 시안 단계에서는 저장소 생성·push 보류 — 배포 승인 후 진행)

3. 저장소 → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main` / `/ (root)` → **Save**.
4. 1~2분 뒤 아래 주소가 열립니다.

| 용도 | URL |
| --- | --- |
| 전체 허브 | `https://2rmsrl-boop.github.io/leessyne_factory/` |
| `@leessyne` | `https://2rmsrl-boop.github.io/leessyne_factory/leessyne/` |
| `@zipsooni_note` | `https://2rmsrl-boop.github.io/leessyne_factory/zipsooni/` |
| `@zipbab_memo` | `https://2rmsrl-boop.github.io/leessyne_factory/zipbab/` |
| `@oneroom_honey` | `https://2rmsrl-boop.github.io/leessyne_factory/oneroom/` |
| `@visizca` | `https://2rmsrl-boop.github.io/leessyne_factory/visizca/` |
| `@cart_yojung` | `https://2rmsrl-boop.github.io/leessyne_factory/cart/` |

5. 각 인스타그램 프로필 → 링크에 해당 계정 주소를 넣습니다.

### 업데이트할 때

```bash
git add data/<account>.json && git commit -m "content(<account>): EP.03 추가" && git push
```

- 배포 후 1~2분이면 반영. GitHub Pages CDN 캐시 때문에 가끔 수 분 지연될 수 있습니다.
- 브라우저는 JSON을 `cache: "no-cache"`로 읽어 캐시를 줄입니다.

### 대안 — Cloudflare Pages (역시 0원)

1. Cloudflare 대시보드 → Workers & Pages → **Create → Pages → Connect to Git** → `leessyne_factory` 선택.
2. Framework preset **None**, Build command **비움**, Build output directory **`/`**.
3. 배포 → `https://leessyne_factory.pages.dev/...`.

### 커스텀 도메인(선택)

도메인이 있으면 Pages 설정 → Custom domain에 `hub.도메인`을 연결하고 DNS CNAME을 `2rmsrl-boop.github.io`로 지정. (도메인 비용 외 추가 비용 0)

---

## 7. QA 자동화

```bash
cd work/bio-hub
python3 -m http.server 8765 &
python3 tools/qa_shots.py   # Playwright Chromium 필요
```

검증 항목: 6개 계정 로드·카드 수·NEW 배지·최신순 첫 카드, 검색(`냄새`·`EP.02`·`보풀`·`Ctrl+E`·`TEXTBEFORE`), 지우기, 빈 결과, 카테고리 칩, `?q=`·`?cat=` 직행, 추천 검색어 칩, 상세 시트 열기/닫기, sticky 대가성 문구, 390px 가로 넘침(`scrollWidth`), 허브 링크 6개, 콘솔 에러 0건.

최근 실행 결과: **전 항목 PASS · 콘솔 에러 0건 · 390px overflow 0건**.

---

## 8. 시안 단계에서 남은 것 (배포 승인 후)

- [ ] GitHub `2rmsrl-boop/leessyne_factory` 저장소 생성 + 첫 push + Pages 활성화
- [ ] 각 계정 `data/*.json`의 `url`·`stateLabel`을 실제 게시물/상품 링크로 갱신
- [ ] `leessyne`은 2027-01-02 제한 해제 확인 후 `affiliateEnabled: true` 전환 검토
- [ ] 실사용 커버 이미지 추가 (현재 5장 — 나머지는 타이포 표지 자동 생성)
