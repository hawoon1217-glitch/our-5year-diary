# 우리의 5년 다이어리

2026년 12월부터 2031년 12월까지, 같은 날을 여섯 번 읽는 둘만의 다이어리.
미니룸 · 미니미 꾸미기 · 손글씨 일기 · 공유 일기함이 한 페이지에 들어 있어요.

**바로 열기 → https://hawoon1217-glitch.github.io/our-5year-diary/**

- 설치 없이 브라우저에서 바로 열려요. 아이폰은 **공유 → 홈 화면에 추가**를 누르면 앱처럼 전체 화면으로 떠요.
- 이 저장소에는 개인 일기 내용이나 비밀번호가 하나도 들어 있지 않아요. 빈 일기장에서 시작합니다.

## 쓰는 법

1. 처음 열면 **오늘은 누구로 들어갈까요?** 에서 자기 자리(나 / 친구)를 골라요.
2. 내 일기장과 내 공간은 4자리 비밀번호로 잠겨 있어요. 처음 한 번 만들면 그다음부터는 그 번호로 열려요.
3. 미니룸에서 캐릭터를 꾸미고, 달력에서 날짜를 눌러 일기를 써요. 글씨체와 잉크도 바꿀 수 있어요.
4. 쓴 일기는 **공유하기**를 켠 날만 친구의 공유 일기함에 보여요.

## 저장 방식 1 · 혼자 쓰기 모드 (기본)

`index.html` 맨 위의 `CONFIG` 가 비어 있으면, 모든 기록은 **그 브라우저(IndexedDB)** 에만 저장돼요.
인터넷에 아무것도 올라가지 않는 대신, 폰을 바꾸거나 브라우저 기록을 지우면 사라져요.
그래서 설정(⋯) 안에 **백업 내보내기 / 가져오기 (JSON)** 가 있어요. 가끔 내보내 두세요.

일기·사진·손글씨처럼 큰 값은 **IndexedDB** 에 담겨요(기기에 따라 수백 MB). 이름·비밀번호·꾸미기처럼
작은 설정값만 `localStorage` 에도 함께 남겨 둬요. 예전 버전에서 `localStorage` 에 쌓여 있던 일기는
처음 열 때 IndexedDB 로 옮겨지고, **옮긴 것이 확인된 뒤에만** localStorage 에서 지워져요.

### 임시저장 (자동)

일기를 쓰는 중에는 400ms 뒤에, 사진을 넣거나 뺄 때와 앱을 나갈 때는 바로 그 날짜의 임시저장이 남아요.
앱이 꺼지거나 새로고침돼도 그 날짜를 다시 열면 **“💾 임시저장 복구됨”** 으로 글이·사진이·손글씨가 되살아나요.
**저장**을 누르면 임시저장은 지워지고, 복구 배너의 **지우기**로 직접 지울 수도 있어요.
임시저장은 그 기기에만 남고 친구와 동기화되지 않아요(`cy_draft_` 키는 주고받지 않아요).

설정 화면에는 지금 상태가 이렇게 보여요.

> 혼자 쓰기 모드
> 친구와 실시간 공유를 켜려면 저장소 연결이 필요해요

## 저장 방식 2 · 친구와 실시간 공유 (Supabase)

두 사람이 각자 다른 폰에서 같은 일기장을 보려면 작은 저장소 하나를 연결하면 돼요. (Supabase 무료 플랜으로 충분해요.)

1. [supabase.com](https://supabase.com) 에서 새 프로젝트를 만들어요.
2. **SQL Editor** 에 이 저장소의 [`supabase-setup.sql`](supabase-setup.sql) 을 붙여 넣고 Run 해요. (`diary_kv` 표가 생겨요.)
3. **Project Settings → API** 에서 **Project URL** 과 **anon public key** 를 복사해요.
4. `index.html` 맨 위 두 줄을 채워요.

   ```js
   var CONFIG = { supabaseUrl: "https://xxxxx.supabase.co", supabaseAnonKey: "eyJhbGciOi..." };
   ```

5. 다시 올리면(push) 끝이에요. 이제 미니미·글씨체·일기·공유·좋아요·비밀번호까지 전부 `diary_kv` 로 오가고,
   5초마다 새 내용을 확인해서 두 폰이 같은 화면을 봐요.

### 방 코드로 일기장 나누기

같은 배포본을 여러 커플이 같이 쓸 수 있게, 모든 데이터는 **방 코드**로 나뉘어요.

- `https://hawoon1217-glitch.github.io/our-5year-diary/?room=abcd-1234` 처럼 `?room=` 을 붙이면 그 방을 써요.
- 아무것도 붙이지 않으면 `our5y` 방이에요. 한 번 들어간 방 코드는 그 기기에 기억돼요(홈 화면 앱으로 열어도 유지).
- 설정(⋯) → **친구 초대 링크 복사** 로 지금 방 링크를 그대로 보내면 돼요.

> ⚠️ anon 키는 배포된 페이지 안에 그대로 보이는 공개 키예요. 위 SQL 은 방 코드를 아는 사람이 읽고 쓸 수 있게 열어 두는 방식이라,
> 진짜 비밀이 필요한 일기라면 방 코드를 길고 추측하기 어렵게 잡고 링크를 아무 데나 붙이지 마세요.
> 더 조이는 방법(방마다 다른 키, Supabase Auth 로그인)은 나중에 붙일 수 있어요.

## 화면

| 탭 | 내용 |
| --- | --- |
| 🏠 미니룸 | 두 캐릭터가 사는 방. 배경 6종, TODAY/TOTAL 방문 수, 오늘의 한마디 |
| 📔 내 일기 | 2026–2031 달력, 그날의 여섯 해를 한 번에 읽기, 키보드/손글씨 일기, 4자리 잠금 |
| 💌 공유 일기 | 친구가 공유한 날 + 좋아요·한마디 |
| 🎨 꾸미기 | 미니미 소품(모자·안경·가방·소품·펫·반짝이), 글씨체·잉크·크기, 미니룸 배경 |

## 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 앱 전체 (HTML/CSS/JS 한 장, 바깥 라이브러리 없음. 웹폰트만 CDN) |
| `HaunHand.woff2`, `HaunHand.woff` | 하운 손글씨 글씨체 파일 (기본 글씨체, `@font-face` 로 들어 있어요) |
| `char1.png`, `char2.png` | 사진에서 딴 두 캐릭터 (픽셀 아트) |
| `icon.png`, `icon-192.png` | 홈 화면 아이콘 (512 / 192) |
| `manifest.json` | PWA 매니페스트 (standalone 전체 화면) |
| `sw.js` | 알림용 서비스 워커 (푸시를 받아 알림을 띄우고, 누르면 앱을 열어요) |
| `supabase-setup.sql` | 공유 저장소 표 만들기 |

## 알림 (웹 푸시)

세 가지 알림이 와요.

1. **밤 10시 리마인드** — 오늘 일기를 아직 안 쓴 사람에게 (매일 22:00 KST)
2. **공유 일기** — 친구가 일기를 공유하면 상대에게
3. **댓글** — 공유 일기에 댓글이 달리면 상대에게

켜는 법: 앱의 설정(⋯) → **🔔 푸시 알림** → **켜기**. 아이폰은 **공유 → 홈 화면에 추가**로 연 앱에서만
알림을 받을 수 있어요(iOS 16.4 이상). Safari 탭에서 누르면 그 안내가 떠요.

동작 방식

- 기기의 구독 정보는 Supabase `push_subscriptions` 표에 (방 코드 · 역할 · 기기) 로 저장돼요. → [`push-subscriptions.sql`](../supabase/push-subscriptions.sql)
- 앱을 열어 접속자를 고르면, 기기의 구독이 서버 표에 그대로 있는지 확인하고 빠져 있으면 **조용히 다시 올려요**.
  (폰에서는 "켜짐"인데 서버 줄이 사라져 그 사람만 알림이 안 오던 문제를 막아요. 앱이 앞으로 나올 때·인터넷이 돌아올 때도 확인해요.)
- 설정의 🔔 줄은 기기 상태만 보지 않고 서버 등록까지 확인해서 **켜짐 · 서버 연결됨 / 다시 연결** 로 보여 줘요.
  "다시 연결"이 뜨면 버튼 한 번으로 다시 올릴 수 있어요.
- 표의 한 줄은 기기 + 역할 단위예요. 같은 폰에서 접속자를 바꿔도 서로 덮어쓰지 않아요.
- `send-push` 는 구독이 끝났다고 푸시 서비스가 확정한 경우(404/410, `Unregistered`, `VapidPkHashMismatch`)에만 표에서 지워요.
  토큰 만료 같은 잠깐의 오류로는 지우지 않아요.
- 알림 발송은 Edge Function 두 개가 맡아요. → [`deploy/supabase/functions/`](../supabase/functions)
  - `send-push`: Web Push(VAPID + AES-128-GCM). 문구는 서버가 정하고, `remind` 는 내부 키가 있어야 보내요.
  - `daily-remind`: 오늘(KST) 일기를 안 쓴 (방, 역할) 을 찾아 `send-push` 로 리마인드를 보내요.
- 매일 22:00 KST 발송은 `pg_cron` + `pg_net` 이 `daily-remind` 를 부르는 방식이에요. (13:00 UTC)
- 비밀값(VAPID 공개/비밀 키, 내부 키)은 Edge Function secrets 에만 있고 저장소에는 없어요.

직접 확인하기

```bash
curl -s "https://ycehlkagdmtpdbitgqyb.supabase.co/functions/v1/daily-remind?dry=1"   # 오늘 누가 안 썼는지
curl -s -X POST "https://ycehlkagdmtpdbitgqyb.supabase.co/functions/v1/send-push" \
  -H 'Content-Type: application/json' -d '{"room":"our5y","type":"share","excludeRole":"p1"}'
```

## 개발 메모

- 빌드 도구 없음. `index.html` 하나만 고치면 바로 반영돼요.
- 하운 손글씨 글씨체는 원본 `downloads/HaunHand.ttf` → `deploy/tools/make_font.py` 로 `fonts/` 에
  ttf·woff·woff2 를 만들고, `deploy/tools/build.py` 가 이 폴더로 복사해요. (미니앱에는 woff 만 들어가요.)
- 손글씨 일기는 그림(PNG data URL)으로 저장돼서 5년 뒤에도, 친구 폰에서도 그대로 보여요. 대신 한 편이 커질 수 있어요.
- 글씨체 파일(ttf/otf)은 그 기기의 IndexedDB 에만 저장돼요(공유되지 않아요).
  업로드한 글씨체의 CSS 이름은 `cyf_...` (따옴표 없음) — FontFace 와 CSS 의 family 이름이 같아야
  미리보기·일기에 적용돼요.
- 데이터 키는 모두 `cy_` 로 시작해요. 공유 모드는 이 키들만 `diary_kv` 로 주고받고, 기기별 설정은 건드리지 않아요.
  `cy_draft_` (임시저장)는 기기 안에만 두고 주고받지 않아요.
- 저장소는 `miniapps/cyworld-diary/index.html` 안의 `CY_STORE` (IndexedDB `cy_diary_store` / `kv`) 가 맡아요.
  앱 코드는 예전처럼 `lsGet`/`lsSet` 을 쓰고, 그 아래에서 메모리 + IndexedDB 로 동작해요.
  브라우저가 IndexedDB 를 못 쓰면 예전처럼 `localStorage` 로 돌아가요.
