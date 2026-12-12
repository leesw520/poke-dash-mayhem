// 이미지 경로를 실행 모드에 맞게 만든다.
//  - 웹 모드(npm run build, npm run dev:web): public/assets/ 아래 파일. GitHub Pages 에 함께 배포된다.
//  - 테스트 모드(npm run dev): 개발 서버의 /__local-assets/ 경로.
//    로컬 이미지 폴더(기본 local-assets/, .env.local 의 LOCAL_ASSET_DIR 로 변경)에서 먼저 찾고,
//    없으면 public/assets/ 의 같은 파일을 쓴다. 로컬 폴더는 저장소에 올라가지 않는다.
export const TEST_MODE = import.meta.env.MODE === 'test';

const base = TEST_MODE ? '/__local-assets/' : import.meta.env.BASE_URL + 'assets/';

export function assetUrl(path) {
 return base + path.split('/').map(encodeURIComponent).join('/');
}

// 이미지가 실제로 있는지 한 번만 확인하고 결과를 기억한다. 없으면 이름 표식으로 대신한다.
const checks = new Map();
export function imageAvailable(path) {
 if (!path) return Promise.resolve(false);
 if (!checks.has(path)) {
  checks.set(path, new Promise(resolve => {
   const image = new Image();
   image.onload = () => resolve(true);
   image.onerror = () => resolve(false);
   image.src = assetUrl(path);
  }));
 }
 return checks.get(path);
}
