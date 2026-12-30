# CLAUDE.md

Claude Code가 이 저장소에서 작업할 때 따르는 안내서입니다.

## 1. 작업 규칙

- 답변·문서·주석은 한국어로 씁니다. 코드·경로·명령어는 원문 그대로 둡니다.
- **작업 브랜치의 커밋, push, PR 생성은 관련 테스트가 통과하면 묻지 않고 합니다. 테스트할 것이 없는 문서 변경도 묻지 않습니다. 테스트가 실패했거나 실행하지 못했거나 요청 범위를 벗어나면 먼저 묻습니다.** `main`에 직접 커밋하지 않고 새 브랜치 → push → PR로 진행합니다. 머지는 사용자가 합니다.
- 코드를 바꾸면 Jest 테스트를 함께 작성하고, 끝나면 IntelliJ에서 실행하는 방법을 안내합니다(README 6장).
- 화면을 바꾸면 `npm run web`으로 띄워 캡처를 보여 줍니다. 실제 기기에서 확인하지 못했으면 그렇게 말합니다.
- 실행 방법·환경 변수·구조가 바뀌면 `README.md`도 고칩니다.
- 비밀 값은 코드·`.env`·로그에 넣지 않습니다. `EXPO_PUBLIC_*` 값은 앱에 그대로 노출됩니다.

## 2. 명령어

```
npm start             # 개발 서버 (휴대폰 Expo Go)
npm run web           # 브라우저 미리보기 (3000)
npm run verify        # 타입 + 린트 + 포맷 + 테스트
npm run build         # Android 번들 만들기 확인 (dist/)
npx jest src/shared/api/http.test.ts   # 파일 하나
```

## 3. 구조와 규칙

- 의존 방향: `app → pages → features → shared`. 다른 기능은 `index.ts`로만 가져옵니다.
- `src/app`에는 주소 연결만 두고 화면 내용은 `src/pages`에 둡니다.
- 로그인 여부에 따른 화면 이동은 `src/app/_layout.tsx`의 `Stack.Protected`만 담당합니다. `redirectTo`를 꼭 적습니다.
- API는 기능 폴더의 `api/*Api.ts`에 두고 공통 `http`(`src/shared/api`)로 부릅니다. 서버 규칙의 근거는 nova-api `docs/api-client-guide.md`입니다.
- 기기 저장소는 `src/shared/storage`로만 씁니다. 토큰은 `secureStorage`에만 둡니다. SecureStore 키에는 영문·숫자·`.`·`-`·`_`만 쓸 수 있습니다.
- 소개·친구·채팅 목록처럼 회원 관계에 따라 바뀌는 조회는 키를 `RELATION_KEY`로 시작합니다. 관계를 바꾼 뒤 `refreshRelations`로 한꺼번에 다시 받습니다.
- 사진·첨부 파일 주소에는 토큰이 필요합니다. `AuthImage`, `downloadProtectedFile`을 씁니다.
- 화면 문구는 번역 키로 쓰고 4개 언어(ko·en·ja·zh)에 모두 넣습니다(`i18n.test.ts`가 검사).
- 색은 `src/shared/theme/colors.json`에서만 바꿉니다.

## 4. 주의할 점

- 네이티브 패키지는 `npx expo install`로 추가합니다. 버전이 Expo SDK와 맞아야 합니다.
- NativeWind 4는 Tailwind **3**을 씁니다. Tailwind 4, tailwind-merge 3으로 올리지 않습니다.
- `process.env.EXPO_PUBLIC_이름`은 글자 그대로 적어야 값이 들어갑니다.
- React Native Testing Library 14의 `render`·`renderHook`·`act`는 모두 `await`합니다.
- 테스트에서 Expo가 `fetch`를 바꾸면 MSW가 요청을 받지 못해 `src/test/keepNodeFetch.js`로 되돌려 둡니다.
- `headerRight`는 라우터가 일반 함수로 부릅니다. 그 안에서 훅을 쓰지 말고 `() => <버튼 />`처럼 컴포넌트를 돌려줍니다.
- 앱 전체를 그리는 테스트는 `src/test/renderApp.tsx`를 씁니다. `renderRouter`는 가짜 시계를 켜서 MSW 응답이 오지 않습니다.
- `nativewind-env.d.ts`는 자동 생성 파일입니다. 고치지 않습니다.

## 기획서

- 기획서는 비공개 저장소 `anonymous7planet/jollyo-rules`의 `projects/nova/docs/plans/`에 있습니다. 화면을 만들거나 바꾸기 전에 먼저 확인합니다.
  - 화면: `md/4-화면기획서.md`, 그림은 `pdf/4-화면기획서-앱_v*.pdf`
  - 규칙: `md/2-기능정의서.md`(F-번호), 메뉴와 이동 흐름: `md/3-메뉴구조도.md`, 알림: `md/5-알림목록.md`
- 화면의 구분이 "신규"나 "변경"이면 아직 구현하지 않은 내용이 있을 수 있습니다.
- 기획서 내용을 이 공개 저장소에 옮겨 적지 않습니다.
