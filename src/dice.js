// Lottie 주사위. BA 뱅(arkham-card-online)의 DiceRoll 컴포넌트를 일반 자바스크립트로 옮겼다.
// 애니메이션: public/dice/dice-1.json ~ dice-6.json — LottieFiles "dice 6" (Himalay Diyora, Lottie Simple License)를
// 눈마다 따로 만든 것. 결과는 먼저 정하고, 그 눈이 나오는 애니메이션을 재생한다.
// 플레이어와 애니메이션 파일은 처음 굴릴 때 받아 온다.

let playerPromise;
const dataCache = new Map();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function loadPlayer() {
 playerPromise ??= import('lottie-web/build/player/lottie_light').then(module => module.default ?? module);
 return playerPromise;
}

function loadData(value) {
 if (!dataCache.has(value)) {
  dataCache.set(value, fetch(import.meta.env.BASE_URL + 'dice/dice-' + value + '.json').then(response => response.json()));
 }
 return dataCache.get(value);
}

export function rollDie() {
 return 1 + Math.floor(Math.random() * 6);
}

// 미리 받아 두면 첫 굴림이 끊기지 않는다.
export function preloadDice() {
 loadPlayer();
 for (let value = 1; value <= 6; value += 1) loadData(value);
}

/**
 * container 안에 주사위를 그린다.
 *  - mode 'idle': 굴리기 전 대기 주사위("?")를 보여 준다.
 *  - mode 'roll': 굴려서 value 가 나올 때까지 재생한다. 끝나면 Promise 가 풀린다.
 * 이전에 그려 둔 주사위는 지운다.
 */
export async function showDie(container, value, { mode = 'roll', speed = 1.5, delay = 0 } = {}) {
 container.__anim?.destroy();
 container.__anim = undefined;
 container.replaceChildren();
 // 굴리기 전에는 눈이 보이지 않는 대기 주사위를 보여 준다.
 if (mode === 'idle') {
  const idle = document.createElement('span');
  idle.className = 'die-idle';
  idle.textContent = '?';
  container.append(idle);
  return;
 }
 try {
  const [lottie, data] = await Promise.all([loadPlayer(), loadData(value)]);
  const anim = lottie.loadAnimation({
   container, renderer: 'svg', loop: false, autoplay: false, animationData: structuredClone(data)
  });
  container.__anim = anim;
  await new Promise(resolve => anim.addEventListener('DOMLoaded', resolve));
  if (reducedMotion.matches) {
   anim.goToAndStop(anim.totalFrames - 1, true);
   return;
  }
  anim.goToAndStop(0, true);
  anim.setSpeed(speed);
  await new Promise(resolve => {
   anim.addEventListener('complete', resolve);
   setTimeout(() => anim.play(), delay);
  });
 } catch (error) {
  // 애니메이션을 못 불러와도 게임은 계속된다. 숫자만 보여 준다.
  container.replaceChildren();
  const fallback = document.createElement('span');
  fallback.className = 'die-fallback';
  fallback.textContent = String(value);
  container.append(fallback);
 }
}
