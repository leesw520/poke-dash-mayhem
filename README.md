# 야단법석 포켓몬 달리기

선수를 영입하고 주사위를 굴려 결승선까지 달리는 보드게임. 브라우저에서 플레이한다.

진행 흐름: 인트로(게임 시작 · 캐릭터 목록) → 게임 방식(싱글 · 멀티는 준비 중) → 인원 선택 → 선수 영입(드래프트) → 게임판에서 4라운드 진행 → 최종 결과

## 실행

처음 한 번:

```
npm install
```

| 명령 | 용도 |
| --- | --- |
| `npm run dev` | **테스트 모드.** 로컬 이미지 폴더를 쓰고, 주사위 눈 고정·드래프트 건너뛰기 같은 테스트 도구가 보인다. |
| `npm run dev:web` | 웹과 같은 설정으로 로컬에서 확인 |
| `npm run build` | 웹 배포용 빌드 (`dist/`) |

`main` 브랜치에 올리면 GitHub Actions 가 빌드해 GitHub Pages 에 배포한다 (`.github/workflows/pages.yml`).

## 폴더

```
index.html            진입 페이지
src/
  main.js             화면 전환
  screens.js          인트로 · 게임 방식 · 인원 선택 · 캐릭터 목록
  draft.js            선수 영입(드래프트)
  game.js             게임판 · 라운드 진행 · 카드 공개 · 선 정하기 · 점수
  dice.js             Lottie 주사위
  ui.js               공통 UI (선수 카드, 불꽃 효과 등)
  assets.js           실행 모드별 이미지 경로
  data/racers.js      선수 카드 표 (아이디 · 이미지 · 이름 · 설명)
  styles.css
public/
  assets/tiles/       칸 이미지
  assets/racers/      선수 이미지 (웹 배포용)
  dice/               주사위 애니메이션
```

## 선수 카드

`src/data/racers.js` 의 표에 한 줄씩 적는다: `[아이디, 이미지 파일, 이름, 설명]`.
이미지 파일은 이미지 폴더 아래의 상대 경로(예: `racers/umbrella-mole.png`)이고, 파일이 없으면 이름 첫 글자 표식으로 대신 보여 준다.

## 이미지 경로와 테스트 모드

같은 상대 경로를 실행 모드에 따라 다른 곳에서 찾는다.

- **웹 모드** (`build`, `dev:web`): `public/assets/` 아래 파일. 배포에 포함된다.
- **테스트 모드** (`dev`): 로컬 이미지 폴더에서 먼저 찾고, 없으면 `public/assets/` 의 같은 파일을 쓴다.
  로컬 폴더는 기본이 `local-assets/` 이고, 다른 곳을 쓰려면 저장소에 올라가지 않는 `.env.local` 에 적는다:

  ```
  LOCAL_ASSET_DIR=다른/폴더/경로
  ```

  `local-assets/` 와 `.env.local` 은 `.gitignore` 에 들어 있어 공개 저장소에 올라가지 않는다.

## 출처

- 주사위 애니메이션: LottieFiles "dice 6" (Himalay Diyora, Lottie Simple License) — 눈마다 따로 나눈 버전
