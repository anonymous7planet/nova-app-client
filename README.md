# nova-app-client

NOVA 모바일 앱입니다. React Native + Expo로 만들었고, 백엔드는 `nova-api`입니다.

- Expo SDK 58, React Native 0.88, React 19, TypeScript 6
- 화면 이동: Expo Router
- 스타일: NativeWind 4 (Tailwind 클래스)
- 서버 데이터: TanStack Query, axios
- 상태·입력 폼: Zustand, React Hook Form + Zod
- 다국어: i18next (한국어·영어·일본어·중국어)
- 테스트: Jest(jest-expo) + React Native Testing Library + MSW

## 1. 준비

1. Node.js 24를 설치합니다 (`.nvmrc`).
2. 휴대폰에 **Expo Go** 앱을 설치합니다.
3. 패키지를 설치합니다. 약 900MB를 씁니다.

```powershell
npm ci
```

## 2. 휴대폰에서 실행

1. `nova-api`를 PC에서 실행합니다 (게이트웨이 8080).
2. 휴대폰과 PC를 같은 와이파이에 연결합니다.
3. 개발 서버를 켭니다.

```powershell
npm start
```

4. Expo Go로 화면의 QR 코드를 찍습니다.

휴대폰에서 API가 연결되지 않으면 Windows 방화벽에서 8080(게이트웨이)·8081(개발 서버) 포트를 확인합니다.

휴대폰 없이 브라우저로 볼 수도 있습니다. 개발 확인용이며 웹으로 배포하지 않습니다.

```powershell
npm run web
```

`http://localhost:3000`으로 열립니다. 게이트웨이의 CORS가 이 주소를 허용합니다.

## 3. 환경 변수

- `.env`: 모두가 쓰는 기본값 (커밋함)
- `.env.local`: 내 PC에서만 쓰는 값 (커밋 안 함)

이름은 모두 `EXPO_PUBLIC_`으로 시작합니다.

- `API_BASE_URL`: 게이트웨이 주소. 개발 중에 비우면 개발 서버를 띄운 PC의 8080을 씁니다. 배포용 앱에는 https 주소가 꼭 필요합니다.
- `NOVA_SECRET`: 앱 구분용 이름표(`X-Nova-Secret`). 백엔드의 값과 같아야 합니다.
- `API_TIMEOUT`: 요청 제한 시간(ms)
- `DEFAULT_LANGUAGE`: 기본 언어

이 값들은 앱 파일에 그대로 들어가 누구나 볼 수 있습니다. **비밀 값을 넣지 않습니다.**

## 4. 폴더 구조

의존 방향은 `app → pages → features → shared`입니다. 반대로 가져오지 않습니다.

- `src/app`: 주소와 화면을 잇는 파일. 파일 이름이 곧 주소입니다.
- `src/pages`: 화면
- `src/providers`: 앱 전체를 감싸는 설정, 전역 이벤트 처리
- `src/features`: 기능
  - `auth` 로그인, `signup` 회원가입, `recovery` 비밀번호 찾기
  - `profile` 내 정보·프로필 수정, `photo` 프로필 사진
  - `account` 비밀번호·약관·탈퇴·이상형·내 모드(친구찾기, 소개팅/맞선)·가입 승인·제재
  - `mode` 친구·채팅 화면의 모드 전환
  - `member` 소개·친구·차단·신고, `chat` 채팅, `survey` 맞선 설문
  - `notification` 알림, `support` 고객센터·공지, `display` 팝업·배너, `settings` 화면 테마
- `src/shared`: 공통 코드 (`api`, `auth`, `storage`, `ui`, `hooks`, `i18n`, `theme`, `utils`)
- `src/test`: 테스트 설정과 가짜 API

새 화면 추가:

1. `src/pages/XxxPage.tsx`를 만듭니다.
2. `src/app/xxx.tsx`에서 내보냅니다.
3. `src/app/_layout.tsx`의 목록에 한 줄 추가합니다. 로그인이 필요하면 위쪽 묶음에 넣습니다.
4. `src/providers/parentRoute.ts`에 뒤로가기가 갈 위 화면을 적습니다. 이전 화면 없이(새로고침, 알림·주소) 열었을 때 쓰며, 빠뜨리면 `src/test/headerBack.test.tsx`가 실패합니다.

하단 탭 4개(홈·친구·채팅·내 정보)는 `src/app/(tabs)`에 있습니다. 괄호로 묶은 폴더 이름은 주소에 나오지 않습니다.

## 5. 로그인 상태

1. 로그인하면 access token은 메모리에, refresh token은 기기의 암호화 저장소(SecureStore)에 둡니다.
2. access token이 만료되면 자동으로 한 번만 재발급받고 요청을 다시 보냅니다.
3. 재발급이 거절되면 로그인 화면으로 갑니다. 연결 문제로 실패한 것이면 로그아웃하지 않습니다.

### 가입과 승인

- 가입은 서버에 두 번 나눠 보냅니다: 계정 만들기(`POST /signup`) → 받은 토큰으로 프로필 저장(`POST /members/me/profile`, 닉네임·사진 3~5장·관심사). 키·직업·학력 같은 나머지 항목은 가입한 뒤 프로필 수정에서 채웁니다.
- 계정만 있고 프로필이 없으면 서버가 회원 기능을 `MEMBER-403-04`로 막습니다. 이 오류를 받으면 어디서든 프로필 입력 화면(`/profile-setup`)만 열리고(여기서 로그아웃과 탈퇴는 할 수 있습니다), 저장하면 홈으로 갑니다.
- 가입 승인을 기다리는 회원에게는 소개·친구·채팅 대신 승인 상태를 보여 줍니다(`ApprovalGate`).
- 본인인증은 아직 업체와 연결하지 않았습니다. 개발 중에는 임시 값으로 통과하지만, **배포용 앱에서는 가입할 수 없습니다.** 업체가 정해지면 `src/features/signup/api/identityVerification.ts`를 바꿉니다.

### 내 모드

- 친구찾기와 소개팅/맞선을 따로 켜고 끕니다(`/modes`). 둘 중 하나는 켜 두어야 합니다.
- 친구·채팅·알림은 모드별로 나뉩니다. 두 모드를 켰거나 끈 모드에 친구·받은 요청·대화가 남아 있으면 친구·채팅 화면 위에 모드 전환이 보입니다(`src/features/mode`). 알림함은 모드를 나누지 않고, 알림을 누르면 그 모드로 엽니다.
- 새 회원은 친구찾기만 켜져 있습니다. 소개팅/맞선이 꺼져 있으면 홈에 소개 대신 켜기 안내가 보입니다.
- 소개팅/맞선은 필수 항목(증명사진 1장을 포함한 사진 3장, 관심사, 이상형 등)을 다 채워야 켤 수 있습니다. 모자란 항목은 내 모드 조회의 `requirements`로 오고, 항목별 입력 화면은 `src/features/account/model/modes.ts`에 있습니다.
- 프로필(8개)과 이상형(6개)은 묶음별로 고칩니다(`/profile-edit/{묶음}`, `/preference/{묶음}`). 서버는 보낸 묶음 안에서 뺀 항목을 비우므로 묶음의 칸은 모두 보냅니다. 묶음의 칸은 `src/features/signup/model/profileGroups.ts`, `src/features/account/model/preference.ts`에 있습니다.
- `serviceMode`는 꺼져 있어도 값이 옵니다. 켜졌는지는 `datingEnabled`로 판단합니다.

### 언어 국기

설정의 국기는 `assets/images/flags/`에 언어 코드 이름으로 둡니다. [flag-icons](https://github.com/lipis/flag-icons)(MIT)의 그림이며, 바꿀 때는 `src/shared/ui/LanguageSelect.tsx`의 목록도 봅니다.

### 새 대화와 알림

앱이 꺼져 있을 때 오는 푸시 알림은 없습니다. 앱을 보고 있는 동안은 웹소켓 연결(`src/features/chat/api/chatSocket.ts`)로 새 대화·읽음 신호를 바로 받습니다.

- 신호에는 대화 내용이 없습니다. 신호를 받으면 기존 채팅 API로 새 대화를 받습니다.
- 연결이 끊겨 있거나 웹 버전이면 채팅방은 3초, 채팅 목록은 10초마다 확인합니다.
- 연결되어 있어도 30초마다 한 번 확인합니다. 친구 삭제·차단은 신호가 오지 않기 때문입니다.

## 6. 테스트와 검사

```powershell
npm run verify
```

타입·린트·포맷·테스트를 한 번에 검사합니다. 테스트만 실행할 때:

```powershell
npm run test:run
```

IntelliJ에서 실행하기:

1. 테스트 파일(예: `src/features/auth/components/LoginForm.test.tsx`)을 엽니다.
2. 왼쪽 줄 번호 옆 초록색 ▶를 누르고 **Run**을 고릅니다.
3. ▶가 없으면 `Settings → Languages & Frameworks → JavaScript → Jest`에서 Jest package를 `node_modules/jest`, Configuration file을 `jest.config.js`로 정합니다.

## 7. nova-web에서 가져온 것

공통 코드(`shared`의 API·토큰·유틸·번역·훅)와 로그인·가입·비밀번호 찾기·계정·설정 기능을 가져와 앱에 맞게 바꿨습니다.

- `localStorage` → SQLite 저장소와 SecureStore
- HTML 태그 → React Native 컴포넌트
- React Router → Expo Router
- Vitest → Jest. React Native는 Vitest를 공식 지원하지 않습니다.

아직 없는 기능: 이메일 찾기(서버 API 없음), 푸시 알림

## 8. 패키지 추가

Expo 버전에 맞는 버전을 골라 주는 명령을 씁니다.

```powershell
npx expo install 패키지이름
```
