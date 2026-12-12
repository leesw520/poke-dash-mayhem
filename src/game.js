import { assetUrl, imageAvailable, loadSprite, TEST_MODE } from './assets.js';
import { showDie, rollDie, preloadDice } from './dice.js';
import { RACE_COUNT } from './draft.js';
import { html, button, playerName, boardName, isBot, shuffled, racerCard, racerPortrait, burst, PLAYER_COLORS, HUMAN } from './ui.js';

// 결승 순서별 점수. 앞에서부터 1등, 2등이며, 이 수만큼 결승에 들어오면 경주가 끝난다.
const PLACE_POINTS = [3, 1];
const svgNamespace = 'http://www.w3.org/2000/svg';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// ---------- 게임판 모양 ----------
const tileColors = ['#ebc883', '#cad59e', '#a8c8b9', '#e3ad96'];
const side = 100;
const lastColumn = 14;
const bottomRow = 3;
const firstColumn = 3;
const numberedRoute = [
 ...Array.from({ length: lastColumn - firstColumn + 1 }, (_, index) => [firstColumn + index, 0]),
 ...Array.from({ length: bottomRow }, (_, index) => [lastColumn, index + 1]),
 ...Array.from({ length: lastColumn }, (_, index) => [lastColumn - 1 - index, bottomRow])
];
// 1번 칸 앞의 윗줄은 하나로 합쳐진 출발 칸이다.
const startWidth = firstColumn * side;
const route = [[firstColumn - 1, 0], ...numberedRoute, [0, 2]];
const finish = route.length - 1;
// 칸 번호별 그림. 적지 않은 칸은 일반 칸.
const tileOverrides = {
 1: { type: 'special', image: 'tiles/star-1.png' },
 3: { type: 'special', image: 'tiles/forward-1.png' },
 [finish]: { image: 'tiles/finish.png' }
};
const mapTiles = route.map(([column, row], index) => ({
 index, column, row,
 label: index === 0 ? '출발' : index === finish ? '결승' : '',
 type: 'normal', image: '',
 ...tileOverrides[index]
}));

const boardMarkup = `
<svg class="scene" viewBox="40 0 920 385" role="img" aria-label="출발점과 결승점이 분리된 직사각형 트랙과 선수 말">
 <defs>
  <linearGradient id="surface" x2="1" y2="1"><stop stop-color="#e6edc9"/><stop offset="1" stop-color="#a5ba84"/></linearGradient>
  <linearGradient id="base" x2="0" y2="1"><stop stop-color="#588b69"/><stop offset="1" stop-color="#173b32"/></linearGradient>
  <g id="pawn-template">
   <ellipse data-part="shadow" cx="3" cy="2" rx="17" ry="5" fill="#1b3a31" opacity=".36"/>
   <ellipse class="pawn-glow pawn-glow-ring" cy="-2" rx="48" ry="17"/>
   <g data-part="lift">
    <g data-part="model">
     <circle class="pawn-glow pawn-glow-halo" cy="-71" r="56"/>
     <path d="M-37 -13v11a37 14 0 0 0 74 0v-11Z" fill="url(#base)"/>
     <ellipse data-part="base" cy="-13" rx="37" ry="14" stroke="#cee2a9" stroke-width="2"/>
     <path d="M-20 -13H20" stroke="#315d49" stroke-width="5" stroke-linecap="round"/>
     <g data-part="token">
      <circle data-part="token-circle" cy="-71" r="44" stroke="#fff9e4" stroke-width="6"/>
      <text data-part="token-label" y="-54" text-anchor="middle" font-size="48" font-weight="800" fill="#fff9e4"></text>
     </g>
    </g>
   </g>
  </g>
 </defs>
 <path d="M56 293 866 320 942 152v13L866 333 56 306Z" fill="#426852"/>
 <path d="M866 320 942 152v13L866 333Z" fill="#25483e"/>
 <g transform="matrix(.54 .018 -.19 .42 132 125)">
  <rect width="1500" height="400" fill="url(#surface)"/>
  <rect x="98" y="98" width="1304" height="204" rx="16" fill="#b4ca93" stroke="#718e62" stroke-width="3"/>
  <path d="M156 178Q271 141 422 175T679 158T963 175T1337 147M155 262Q279 218 437 250T685 240T969 260T1344 235" fill="none" stroke="#8fab78" stroke-width="4"/>
  <text x="750" y="218" fill="#345642" text-anchor="middle" font-size="46" font-weight="800">숲속 달리기</text>
  <g data-layer="tiles"></g>
 </g>
 <g data-layer="pawns"></g>
 <g data-layer="badges" aria-hidden="true" pointer-events="none"></g>
</svg>`;

function svg(tag, attributes, parent, text) {
 const node = document.createElementNS(svgNamespace, tag);
 for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
 if (text) node.textContent = text;
 parent?.append(node);
 return node;
}

function renderTile(tiles, { index, column, row, label, type, image }) {
 const x = index === 0 ? 0 : column * side;
 const y = row * side;
 const group = svg('g', { 'data-cell': index, 'data-type': type }, tiles);
 const bounds = {
  x: x + 3, y: y + (index === 0 ? 14 : index === finish ? -59 : 3),
  width: index === 0 ? startWidth - 6 : 94, height: index === 0 ? 77 : index === finish ? 156 : 94
 };
 const radius = bounds.width / 2;
 const archBase = bounds.y + radius;
 const shape = index === finish
  ? { d: 'M' + bounds.x + ' ' + (bounds.y + bounds.height) + ' V' + archBase
    + ' a' + radius + ' ' + radius + ' 0 0 1 ' + bounds.width + ' 0'
    + ' V' + (bounds.y + bounds.height) + ' Z' }
  : { ...bounds, rx: 9 };
 const shapeTag = index === finish ? 'path' : 'rect';
 svg(shapeTag, { ...shape, fill: index === 0 ? '#426e46' : index === finish ? '#284b43' : tileColors[index % tileColors.length] }, group);
 if (image) {
  const clipId = 'tile-image-clip-' + index;
  const clip = svg('clipPath', { id: clipId }, group);
  svg(shapeTag, shape, clip);
  svg('image', { ...bounds, href: assetUrl(image), 'clip-path': 'url(#' + clipId + ')', preserveAspectRatio: 'xMidYMid slice' }, group);
 }
 if (type === 'special') svg('rect', { ...bounds, rx: 9, fill: 'none', stroke: '#814cb2', 'stroke-width': 4 }, group);
 if (index === finish) {
  group.setAttribute('aria-label', '결승 · 위쪽 1등, 아래쪽 2등');
  svg('path', { ...shape, fill: 'none', stroke: '#f5efcf', 'stroke-width': 3 }, group);
  return;
 }
 svg('text', {
  class: (label ? 'track-endpoint' : 'track-number') + (image ? ' tile-number-on-image' : ''),
  x: x + (index === 0 ? startWidth / 2 : 50), y: y + (label ? 82 : 60), 'text-anchor': 'middle',
  'font-size': label ? 25 : 24, 'font-weight': 750,
  fill: label || image ? '#fff9e4' : '#425b47'
 }, group, label ? (index === 0 ? label + ' →' : label) : String(index));
}

function project([column, row], offsetX = 50, offsetY = 50) {
 const x = column * side + offsetX;
 const y = row * side + offsetY;
 return [132 + .54 * x - .19 * y, 125 + .018 * x + .42 * y];
}

/**
 * 게임 화면. 라운드(선수 선택 → 공개 → 선 정하기 → 경주 → 점수)를 RACE_COUNT 번 돌고 최종 결과를 보여 준다.
 */
export function gameScreen(option, hands, { onExit, onReplay }) {
 const { playerCount, racersPerRace } = option;
 const section = html('section', 'screen game-screen');
 section.innerHTML = `
  <header class="game-head">
   <h1 tabindex="-1">야단법석 포켓몬 달리기</h1>
   <p><span class="round-info"></span></p>
  </header>
  <div class="board">${boardMarkup}</div>
  <div class="controls">
   <div class="movement">
    <button class="roll-button primary-button" type="button">🎲 주사위 굴리기</button>
    <output class="turn-label" aria-live="polite">게임 준비 중</output>
   </div>
   <details class="view-options">
    <summary>보기 설정</summary>
    <label>말 크기 <output class="piece-value">36%</output></label>
    <input class="piece-size" type="range" min="20" max="45" value="36" step="1" aria-label="말 크기">
    <label>기본 시점
     <select class="camera-view"><option value="board" selected>전체 화면</option><option value="pawn">현재 선수 중심</option></select>
    </label>
    <label>관찰 시점 <select class="observe-player"><option value="">관찰 안 함</option></select></label>
   </details>
  </div>
  <section class="player-roster" aria-label="플레이어별 점수와 출전 선수"></section>
  <dialog class="phase-dialog" aria-labelledby="phase-title"><div class="phase-body"></div></dialog>`;
 const $ = selector => section.querySelector(selector);
 const head = $('.game-head p');
 head.append(button('처음으로', () => { if (confirm('게임을 그만두고 처음 화면으로 갈까요?')) leave(onExit); }, 'link-button'));

 // 테스트 모드에서만 주사위 눈을 고정할 수 있다.
 let testDice;
 if (TEST_MODE) {
  const label = html('label', 'test-dice', '주사위 눈 (테스트) ');
  testDice = html('select');
  testDice.append(new Option('무작위', ''), ...Array.from({ length: 12 }, (_, index) => new Option(String(index + 1))));
  label.append(testDice);
  $('.movement').append(label);
 }

 const camera = $('.scene');
 const tiles = camera.querySelector('[data-layer="tiles"]');
 const pawnLayer = camera.querySelector('[data-layer="pawns"]');
 const occupancyBadges = camera.querySelector('[data-layer="badges"]');
 const template = camera.querySelector('#pawn-template');
 const fullBoardView = camera.getAttribute('viewBox');
 const [, , boardViewWidth, boardViewHeight] = fullBoardView.split(' ').map(Number);
 const slider = $('.piece-size');
 const sizeValue = $('.piece-value');
 const rollButton = $('.roll-button');
 const chooser = html('div', 'racer-chooser');
 chooser.hidden = true;
 rollButton.before(chooser);
 const cameraView = $('.camera-view');
 const observePlayer = $('.observe-player');
 const turnLabel = $('.turn-label');
 const roundInfo = $('.round-info');
 const playerRoster = $('.player-roster');
 const phaseDialog = $('.phase-dialog');
 const phaseBody = $('.phase-body');
 mapTiles.forEach(tile => renderTile(tiles, tile));

 const game = {
  hands, used: hands.map(() => new Set()), scores: hands.map(() => 0), roundScores: [],
  round: 0, picks: [], firstPlayer: 0, phase: 'select'
 };
 let racers = [];
 let active;
 let turn;
 let shownRacer;
 let cardView;
 let moving = false;
 let busy = false;
 let overviewTimer;
 let rosterCards = [];
 let closed = false;
 const finishOrder = [];
 const timers = new Set();
 const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!closed) fn(); }, ms); timers.add(id); return id; };

 function leave(next) {
  closed = true;
  timers.forEach(clearTimeout);
  closeCardView();
  pageListeners.abort();
  document.querySelectorAll('.column-overlay, .pick-overlay, .move-dice').forEach(node => node.remove());
  next();
 }

 // ---------- 말 ----------
 function createRacers(entries) {
  pawnLayer.replaceChildren();
  return entries.map(({ player, racer }) => {
   const node = template.cloneNode(true);
   node.removeAttribute('id');
   node.setAttribute('aria-label', playerName(player) + ' · ' + racer.name);
   pawnLayer.append(node);
   const parts = Object.fromEntries(Array.from(node.querySelectorAll('[data-part]'), part => [part.getAttribute('data-part'), part]));
   const color = PLAYER_COLORS[player];
   const key = player + '-' + racer.id;
   parts.base.setAttribute('fill', color);
   parts['token-circle'].setAttribute('fill', color);
   parts['token-label'].textContent = racer.name[0];
   // 선수 이미지가 있으면 원 안에 넣는다.
   imageAvailable(racer.image).then(found => {
    if (!found) return;
    const clipId = 'pawn-clip-' + key;
    const clip = svg('clipPath', { id: clipId }, parts.token);
    svg('circle', { cy: -71, r: 41 }, clip);
    svg('image', { x: -36, y: -107, width: 72, height: 72, href: assetUrl(racer.image), 'clip-path': 'url(#' + clipId + ')', preserveAspectRatio: 'xMidYMid meet' }, parts.token);
    parts['token-label'].setAttribute('visibility', 'hidden');
   });
   const pawn = { player, racer, name: racer.name, color, key, ...parts, node, cell: 0, point: [0, 0], facing: 1 };
   // 움직이는 스프라이트가 있으면 둥근 표식 대신 받침 위에 세운다.
   loadSprite(racer.sprite).then(atlas => {
    if (!atlas || closed) return;
    attachSprite(pawn, atlas);
   });
   return pawn;
  });
 }

 // ---------- 스프라이트 말 ----------
 // 포켓로그 시트는 프레임마다 잘린 조각(frame)과 원래 칸 안의 자리(spriteSourceSize)를 갖는다.
 // 프레임마다 작은 svg 창의 viewBox 를 시트 위 조각으로 옮겨 그린다.
 const SPRITE_HEIGHT = 124;
 const SPRITE_FPS = 24;
 const animatedPawns = new Set();
 let spriteTicker;

 function attachSprite(pawn, atlas) {
  const scale = SPRITE_HEIGHT / atlas.source.h;
  const group = svg('g', { class: 'pawn-sprite' });
  const view = svg('svg', { preserveAspectRatio: 'none', overflow: 'hidden' }, group);
  svg('image', { width: atlas.size.w, height: atlas.size.h, href: atlas.url }, view);
  pawn.token.replaceWith(group);
  pawn.sprite = { atlas, scale, group, view, frame: -1, offset: Math.floor(Math.random() * atlas.frames.length) };
  setFacing(pawn, pawn.facing);
  drawSpriteFrame(pawn, 0);
  animatedPawns.add(pawn);
  if (!spriteTicker) spriteTicker = requestAnimationFrame(tickSprites);
 }

 function drawSpriteFrame(pawn, index) {
  const { atlas, scale, view } = pawn.sprite;
  if (pawn.sprite.frame === index) return;
  pawn.sprite.frame = index;
  const { frame, spriteSourceSize: inner } = atlas.frames[index];
  // 받침(가운데 y = -13) 위에 발이 닿도록, 원래 칸의 아래 가운데를 기준으로 놓는다.
  const left = -atlas.source.w * scale / 2;
  const top = -6 - atlas.source.h * scale;
  view.setAttribute('x', left + inner.x * scale);
  view.setAttribute('y', top + inner.y * scale);
  view.setAttribute('width', inner.w * scale);
  view.setAttribute('height', inner.h * scale);
  view.setAttribute('viewBox', [frame.x, frame.y, frame.w, frame.h].join(' '));
 }

 function tickSprites(time) {
  if (closed) return;
  const step = Math.floor(time / (1000 / SPRITE_FPS));
  for (const pawn of animatedPawns) {
   if (!pawn.node.isConnected) {
    animatedPawns.delete(pawn);
    continue;
   }
   const count = pawn.sprite.atlas.frames.length;
   drawSpriteFrame(pawn, reducedMotion.matches ? 0 : (step + pawn.sprite.offset) % count);
  }
  spriteTicker = animatedPawns.size ? requestAnimationFrame(tickSprites) : undefined;
 }

 // 포켓로그 앞모습 스프라이트는 왼쪽을 본다. 오른쪽으로 갈 때는 좌우를 뒤집는다.
 function setFacing(pawn, direction) {
  pawn.facing = direction;
  pawn.sprite?.group.setAttribute('transform', direction > 0 ? 'scale(-1 1)' : '');
 }

 function opponentsAt(racer, cell) {
  return racers.filter(other => other !== racer && other.cell === cell && (!moving || other !== active));
 }

 function observedRacer() {
  return racers.find(racer => racer.key === observePlayer.value);
 }

 function visibleRacers(group) {
  return [...new Set([active, shownRacer, observedRacer(), ...group])].filter(racer => group.includes(racer)).slice(0, 3);
 }

 function restingPoint(racer, cell, group) {
  const slot = group.indexOf(racer);
  if (cell === finish) {
   const recordedRank = finishOrder.indexOf(racer);
   const rank = recordedRank < 0 ? finishOrder.length : recordedRank;
   if (rank === 0) return project(route[cell], 62, 12);
   if (rank === 1) return project(route[cell], 66, 67);
   return project(route[cell], 32, 83);
  }
  if (cell === 0) return project([0, route[cell][1]], startWidth * (slot + 1) / (group.length + 1), 58);
  const slots = [[[50, 58]], [[35, 54], [67, 64]], [[29, 52], [51, 69], [73, 52]]];
  return project(route[cell], ...slots[group.length - 1][slot]);
 }

 function showOccupancyBadge(cell, hiddenCount) {
  const [x, y] = project(cell === 0 ? [0, route[cell][1]] : route[cell], cell === 0 ? startWidth - 26 : 67, 82);
  const badge = svg('g', { transform: 'translate(' + x + ' ' + y + ')' }, occupancyBadges);
  svg('rect', { x: -11, y: -7, width: 22, height: 14, rx: 5, fill: '#142522' }, badge);
  svg('text', { 'text-anchor': 'middle', y: 3.5, 'font-size': 10, 'font-weight': 750, fill: '#fff5ad' }, badge, '+' + hiddenCount);
 }

 function placePawn(racer, x, y) {
  racer.point = [x, y];
  racer.node.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
 }

 function resize() {
  const size = Number(slider.value) / 100;
  for (const racer of racers) {
   const shared = racer.cell > 0 && opponentsAt(racer, racer.cell).length > 0;
   const scale = shared && (!moving || racer !== active) ? Math.min(size, .25) : size;
   racer.model.setAttribute('transform', 'scale(' + scale + ')');
   racer.shadow.setAttribute('rx', 46 * scale);
   racer.shadow.setAttribute('ry', 14 * scale);
  }
  sizeValue.textContent = slider.value + '%';
 }

 function layoutRacers() {
  const cells = new Map();
  occupancyBadges.replaceChildren();
  for (const racer of racers) {
   if (moving && racer === active) continue;
   if (!cells.has(racer.cell)) cells.set(racer.cell, []);
   cells.get(racer.cell).push(racer);
  }
  for (const [cell, group] of cells) {
   const visible = visibleRacers(group);
   for (const racer of group) {
    const shown = visible.includes(racer);
    racer.node.setAttribute('visibility', shown ? 'visible' : 'hidden');
    if (!shown) continue;
    placePawn(racer, ...restingPoint(racer, cell, visible));
    racer.base.setAttribute('stroke', racer === active ? '#fff5ad' : '#cee2a9');
    racer.base.setAttribute('stroke-width', racer === active ? 4 : 2);
   }
   if (group.length > visible.length) showOccupancyBadge(cell, group.length - visible.length);
  }
  racers.slice().sort((a, b) => a.point[1] - b.point[1]).forEach(racer => pawnLayer.append(racer.node));
  if (moving) pawnLayer.append(active.node);
  resize();
 }

 function updateCamera() {
  const observed = observedRacer();
  let target;
  if (moving) target = active;
  else if (overviewTimer === undefined) target = observed || (cameraView.value === 'pawn' ? active || finishOrder[0] : undefined);
  if (!target) {
   camera.setAttribute('viewBox', fullBoardView);
   return;
  }
  const [x, y] = target.point;
  const width = 415;
  const height = boardViewHeight * width / boardViewWidth;
  camera.setAttribute('viewBox', [x - width / 2, y - 26 - height / 2, width, height].join(' '));
 }

 function clearOverview() {
  clearTimeout(overviewTimer);
  overviewTimer = undefined;
 }

 // ---------- 선수 카드 펼쳐 보기 ----------
 function toggleCardView(racer) {
  if (shownRacer === racer) {
   closeCardView();
   return;
  }
  closeCardView();
  shownRacer = racer;
  racer.node.classList.add('pawn-highlight');
  racer.face?.setAttribute('aria-expanded', 'true');
  racer.face?.classList.add('is-open');
  cardView = html('div', 'card-view');
  cardView.setAttribute('role', 'dialog');
  cardView.setAttribute('aria-label', racer.name + ' 카드');
  cardView.style.setProperty('--player', racer.color);
  const close = button('✕', closeCardView, 'card-view-close');
  close.setAttribute('aria-label', '카드 닫기');
  cardView.append(html('p', 'card-view-owner', playerName(racer.player)), racerCard(racer.racer, { color: racer.color }), close);
  document.body.append(cardView);
  placeCardView();
  layoutRacers();
 }

 // 초상화 바로 위에서 펼쳐지도록 자리를 잡는다(스크롤해도 따라간다).
 function placeCardView() {
  if (!cardView || !shownRacer?.face) return;
  const from = shownRacer.face.getBoundingClientRect();
  const width = cardView.offsetWidth;
  const left = Math.min(Math.max(8, from.left + from.width / 2 - width / 2), innerWidth - width - 8);
  cardView.style.left = left + 'px';
  cardView.style.setProperty('--origin-x', (from.left + from.width / 2 - left) + 'px');
  cardView.style.bottom = Math.max(8, innerHeight - from.top + 10) + 'px';
 }

 function closeCardView() {
  if (!shownRacer) return;
  shownRacer.node.classList.remove('pawn-highlight');
  shownRacer.face?.setAttribute('aria-expanded', 'false');
  shownRacer.face?.classList.remove('is-open');
  shownRacer = undefined;
  cardView?.remove();
  cardView = undefined;
 }

 // ---------- 화면 표시 ----------
 function racerStatus(racer) {
  const rank = finishOrder.indexOf(racer);
  if (rank >= 0) return (rank + 1) + '위';
  return racer.cell === 0 ? '출발' : racer.cell + ' / ' + finish + '칸';
 }

 // 아래쪽 선수 표시: 플레이어마다 출전 수만큼 초상화를 둔다(일반 규칙 1명, 2선수 변형 2명).
 // 초상화를 누르면 카드를 펼쳐 보이고, 게임판의 그 말에 빛이 들어온다.
 function renderRoster() {
  closeCardView();
  playerRoster.style.setProperty('--slots', String(racersPerRace));
  playerRoster.style.setProperty('--players', String(playerCount));
  rosterCards = game.hands.map((hand, player) => {
   const card = html('article', 'player-card');
   card.style.setProperty('--player', PLAYER_COLORS[player]);
   card.append(html('h2', '', boardName(player) + ' · ' + game.scores[player] + '점'));
   const slots = html('ol', 'racer-slots');
   const current = racers.filter(item => item.player === player);
   for (let index = 0; index < racersPerRace; index += 1) {
    const racer = current[index];
    const slot = html('li', 'racer-slot' + (racer ? '' : ' racer-slot--empty'));
    if (racer) {
     const face = button('', () => toggleCardView(racer), 'racer-face');
     face.style.setProperty('--player', racer.color);
     face.setAttribute('aria-expanded', 'false');
     face.setAttribute('aria-label', racer.name + ' 카드 보기');
     racer.face = face;
     racer.status = html('span', 'face-rank');
     face.append(racerPortrait(racer.racer, racer.color, 'face-portrait'), racer.status, html('strong', 'face-name', racer.name));
     slot.append(face);
    } else {
     slot.append(html('span', 'face-portrait face-portrait--empty', '?'), html('strong', 'face-name', '선택 전'));
    }
    slots.append(slot);
   }
   card.append(slots, html('p', 'hand-left', '남은 선수 ' + (hand.length - game.used[player].size) + '명'));
   return card;
  });
  playerRoster.replaceChildren(...rosterCards);
 }

 function refreshRace() {
  layoutRacers();
  updateCamera();
  if (active) turnLabel.textContent = boardName(active.player) + ' · ' + active.name + ' 차례';
  else if (game.phase === 'race' && turn?.choosing) turnLabel.textContent = boardName(turn.player) + ' 차례 · 움직일 선수를 고르세요';
  else turnLabel.textContent = game.phase === 'race' ? '경주 종료' : '경주 준비 중';
  roundInfo.textContent = Math.min(game.round + 1, RACE_COUNT) + ' / ' + RACE_COUNT + '라운드';
  const turnPlayer = game.phase === 'race' ? turn?.player : undefined;
  rosterCards.forEach((card, player) => { card.dataset.active = String(turnPlayer === player); });
  for (const racer of racers) {
   if (!racer.status) continue;
   const rank = finishOrder.indexOf(racer);
   racer.status.textContent = rank >= 0 ? (rank + 1) + '위' : '';
   racer.status.hidden = rank < 0;
  }
  const canMove = Boolean(active) && game.phase === 'race' && !busy && !isBot(active.player);
  rollButton.disabled = !canMove;
  if (testDice) testDice.disabled = !canMove;
  renderChooser();
 }

 function rebuildObserveOptions() {
  observePlayer.replaceChildren(new Option('관찰 안 함', ''), ...racers.map(racer => new Option(playerName(racer.player) + ' · ' + racer.name, racer.key)));
 }

 // ---------- 진행 창 ----------
 function showPhase({ title, note, content = [], actions = [] }) {
  const heading = html('h2', '', title);
  heading.id = 'phase-title';
  heading.tabIndex = -1;
  const nodes = [heading];
  if (note) nodes.push(html('p', 'phase-note', note));
  nodes.push(...content);
  const bar = html('div', 'phase-actions');
  bar.append(...actions);
  nodes.push(bar);
  phaseBody.replaceChildren(...nodes);
  if (!phaseDialog.open) phaseDialog.showModal();
  ([...bar.children].reverse().find(item => !item.disabled) || heading).focus();
 }

 function hidePhase() {
  if (phaseDialog.open) phaseDialog.close();
 }

 function table(headers, rows) {
  const grid = html('table', 'score-table');
  const headRow = html('tr');
  headRow.append(...headers.map(text => html('th', '', text)));
  grid.append(headRow);
  for (const row of rows) {
   const line = html('tr');
   if (row.highlight) line.className = 'highlight';
   line.append(...row.cells.map(text => html('td', '', String(text))));
   grid.append(line);
  }
  return grid;
 }

 // 게임판 위에 뜨는 세로 칸 배치(왼쪽부터 플레이어 1, 2, 3, 4). 구분선은 긋지 않는다.
 function columnOverlay(className) {
  const overlay = html('div', 'column-overlay ' + className);
  overlay.style.setProperty('--columns', String(playerCount));
  overlay.dataset.columns = String(playerCount);
  overlay.dataset.cards = String(racersPerRace);
  const columns = Array.from({ length: playerCount }, (_, player) => {
   const column = html('section', 'overlay-column');
   column.style.setProperty('--player', PLAYER_COLORS[player]);
   column.append(html('h3', 'overlay-player', playerName(player)));
   return column;
  });
  const footer = html('div', 'overlay-footer');
  const title = html('h2', '');
  title.tabIndex = -1;
  const note = html('p', 'overlay-note');
  const action = button('', null, 'primary-button');
  footer.append(title, note, action);
  overlay.append(...columns, footer);
  document.body.append(overlay);
  return { overlay, columns, title, note, action };
 }

 // ---------- 라운드 흐름 ----------
 function beginRound() {
  game.phase = 'select';
  game.picks = [];
  refreshRace();
  // 오토마는 남은 선수 중에서 무작위로 고른다.
  for (let player = 0; player < playerCount; player += 1) {
   if (!isBot(player)) continue;
   const available = game.hands[player].filter(racer => !game.used[player].has(racer.id));
   game.picks[player] = shuffled(available).slice(0, racersPerRace);
  }
  showSelection(HUMAN);
 }

 // 1. 선수 선택: 나는 카드를 펼쳐 고르고, 오토마는 미리 자동으로 고른다.
 function showSelection(player) {
  hidePhase();
  const available = game.hands[player].filter(racer => !game.used[player].has(racer.id));
  const chosen = new Set(available.length === racersPerRace ? available.map(racer => racer.id) : []);
  const overlay = html('div', 'pick-overlay');
  overlay.style.setProperty('--player', PLAYER_COLORS[player]);
  const head = html('div', 'pick-head');
  const title = html('h2');
  title.append(html('span', '', (game.round + 1) + '라운드'), ' · 출전 선수 ' + racersPerRace + '명 고르기');
  const counter = html('p', 'pick-count');
  head.append(title, counter);
  const cards = html('div', 'pick-cards');
  const perRow = Math.min(available.length, 4);
  cards.style.setProperty('--per-row', String(perRow));
  cards.style.setProperty('--rows', String(Math.ceil(available.length / perRow)));
  const confirm = button('선택 완료', () => {
   game.picks[player] = available.filter(racer => chosen.has(racer.id));
   overlay.remove();
   showReveal();
  }, 'primary-button');
  const foot = html('div', 'pick-foot');
  foot.append(confirm);
  const choices = available.map((racer, index) => {
   const choice = racerCard(racer, { tag: 'button', className: 'pick-card', color: PLAYER_COLORS[player] });
   choice.type = 'button';
   choice.style.setProperty('--i', String(index % 4));
   choice.addEventListener('click', () => {
    if (chosen.has(racer.id)) chosen.delete(racer.id);
    else if (racersPerRace === 1) { chosen.clear(); chosen.add(racer.id); }
    else if (chosen.size < racersPerRace) chosen.add(racer.id);
    update();
   });
   return { choice, racer };
  });
  function update() {
   for (const { choice, racer } of choices) choice.setAttribute('aria-pressed', String(chosen.has(racer.id)));
   counter.textContent = chosen.size + ' / ' + racersPerRace + '명 선택';
   confirm.disabled = chosen.size !== racersPerRace;
  }
  cards.append(...choices.map(item => item.choice));
  update();
  overlay.append(head, cards, foot);
  document.body.append(overlay);
  choices[0]?.choice.focus();
 }

 // 2. 선수 공개: 플레이어마다 한 칸씩, 뒤집힌 카드를 한 번에 앞면으로 뒤집는다.
 function showReveal() {
  game.phase = 'reveal';
  hidePhase();
  const { overlay, columns, title, note, action } = columnOverlay('reveal-overlay');
  columns.forEach((column, player) => {
   const cards = html('div', 'flip-cards');
   cards.append(...game.picks[player].map(racer => {
    const holder = html('div', 'flip-card');
    const inner = html('div', 'flip-inner');
    const back = html('div', 'flip-face flip-back');
    back.setAttribute('aria-hidden', 'true');
    back.append(html('span', 'flip-back-mark', '?'));
    const front = racerCard(racer, { tag: 'div', className: 'flip-face flip-front', color: PLAYER_COLORS[player] });
    inner.append(back, front);
    holder.append(inner);
    return holder;
   }));
   column.append(cards);
  });
  title.textContent = (game.round + 1) + '라운드 · 출전 선수 공개';
  note.textContent = '모든 플레이어의 카드를 동시에 공개합니다.';
  action.textContent = '카드 공개';
  let flipped = false;
  action.addEventListener('click', async () => {
   if (flipped) {
    overlay.remove();
    showOrderRoll();
    return;
   }
   flipped = true;
   action.disabled = true;
   overlay.classList.add('revealed');
   if (!reducedMotion.matches) {
    await wait(400);
    overlay.querySelectorAll('.flip-card').forEach(card => burst(card));
    await wait(650);
   }
   note.textContent = '다음은 먼저 출발할 플레이어를 정합니다.';
   action.textContent = '선 플레이어 정하기';
   action.disabled = false;
   action.focus();
  });
  action.focus();
 }

 // 3. 선 플레이어 정하기 (원작 규칙서 기준)
 //  - 첫 경주: 모두 주사위를 굴린다. 다른 사람과 같은 눈은 제외하고, 남은 눈 중 가장 높은 플레이어가 선.
 //    모두 겹치면 다시 굴린다.
 //  - 두 번째 경주부터: 직전 경주에서 가장 뒤처진 선수의 플레이어가 선.
 //    2인 변형은 직전 경주에서 점수를 덜 받은 플레이어가 선. 같으면 해당 플레이어끼리 주사위로 정한다.
 function firstPlayerRule() {
  const everyone = Array.from({ length: playerCount }, (_, player) => player);
  if (game.round === 0) return { candidates: everyone, reason: '첫 경주는 주사위로 정합니다.', info: () => '' };
  if (playerCount === 2 && racersPerRace > 1) {
   const last = game.roundScores.at(-1);
   const low = Math.min(...last);
   return {
    candidates: everyone.filter(player => last[player] === low),
    reason: '직전 경주에서 점수를 덜 받은 플레이어가 먼저 출발합니다.',
    info: player => '직전 경주 ' + last[player] + '점'
   };
  }
  const behind = game.lastRace.filter(racer => !racer.finished);
  const lowest = Math.min(...behind.map(racer => racer.cell));
  return {
   candidates: [...new Set(behind.filter(racer => racer.cell === lowest).map(racer => racer.player))].sort((x, y) => x - y),
   reason: '직전 경주에서 가장 뒤처진 선수의 플레이어가 먼저 출발합니다.',
   info: player => {
    const mine = game.lastRace.filter(racer => racer.player === player);
    const cells = mine.filter(racer => !racer.finished).map(racer => racer.cell);
    return cells.length ? '가장 뒤 선수 ' + Math.min(...cells) + '칸' : '모두 결승';
   }
  };
 }

 function showOrderRoll() {
  game.phase = 'order';
  const { candidates, reason, info } = firstPlayerRule();
  const rolling = candidates.length > 1;
  const { overlay, columns, title, note, action } = columnOverlay('order-overlay');
  const rollRule = '가장 높은 눈이 선입니다. 같은 눈이 나온 사람끼리는 제외되고 그다음 높은 눈이 선이 됩니다.';
  const intro = game.round === 0 ? rollRule : rolling ? reason + ' 같은 조건인 플레이어끼리 주사위로 정합니다. ' + rollRule : reason;
  title.textContent = '선 플레이어 정하기';
  note.textContent = intro;
  action.hidden = true;
  const results = new Map();
  const parts = columns.map((column, player) => {
   const detail = info(player);
   if (detail) column.append(html('p', 'order-info', detail));
   const box = html('div', 'die-box');
   const number = html('div', 'die-number');
   number.setAttribute('aria-live', 'polite');
   const tag = html('div', 'tie-tag');
   const roll = button('주사위 굴리기', () => rollFor(player), 'roll-small');
   const joined = rolling && candidates.includes(player);
   column.append(box, number, tag);
   if (joined) {
    column.append(roll);
    roll.hidden = isBot(player);
    showDie(box, 1, { mode: 'idle' });
   } else if (rolling) {
    column.classList.add('out');
    tag.textContent = '대상 아님';
   }
   return { column, box, number, tag, roll };
  });

  async function rollFor(player) {
   const { box, number, roll } = parts[player];
   roll.disabled = true;
   roll.textContent = '굴리는 중…';
   const value = rollDie();
   await showDie(box, value, { speed: 1.6 });
   if (closed) return;
   number.textContent = String(value);
   number.classList.add('shown');
   roll.hidden = true;
   results.set(player, value);
   if (candidates.every(candidate => results.has(candidate))) settle();
  }

  function resetRolls() {
   results.clear();
   for (const player of candidates) {
    const { column, box, number, tag, roll } = parts[player];
    column.classList.remove('tied', 'out');
    number.textContent = '';
    number.classList.remove('shown');
    tag.textContent = '';
    roll.hidden = isBot(player);
    roll.disabled = false;
    roll.textContent = '다시 굴리기';
    showDie(box, 1, { mode: 'idle' });
   }
   title.textContent = '선 플레이어 정하기';
   note.textContent = intro;
   action.hidden = true;
   startRolls();
  }

  // 오토마는 차례로 알아서 굴린다. 내가 굴릴 차례면 버튼에 초점.
  function startRolls() {
   candidates.filter(isBot).forEach((player, index) => later(() => rollFor(player), 600 + index * 450));
   if (candidates.includes(HUMAN)) parts[HUMAN].roll.focus();
  }

  function settle() {
   const counts = new Map();
   for (const player of candidates) counts.set(results.get(player), (counts.get(results.get(player)) || 0) + 1);
   const unique = candidates.filter(player => counts.get(results.get(player)) === 1)
    .sort((x, y) => results.get(y) - results.get(x));
   const clashed = candidates.filter(player => counts.get(results.get(player)) > 1);
   for (const player of clashed) {
    parts[player].column.classList.add('tied');
    parts[player].tag.textContent = '같은 눈 · 제외';
   }
   if (unique.length === 0) {
    title.textContent = '모두 겹쳤습니다!';
    note.textContent = '모든 눈이 다른 사람과 같아 선을 정할 수 없습니다. 다시 굴립니다.';
    action.hidden = false;
    action.textContent = '다시 굴리기';
    action.onclick = resetRolls;
    action.focus();
    return;
   }
   const winner = unique[0];
   const beaten = clashed.filter(player => results.get(player) > results.get(winner));
   declare(winner, beaten.length ? beaten.map(playerName).join(', ') + '은(는) 같은 눈이 나와 제외됐습니다.' : '');
  }

  function declare(winner, detail) {
   game.firstPlayer = winner;
   parts.forEach(({ column }, player) => column.classList.toggle('out', player !== winner));
   const { column, box } = parts[winner];
   if (!rolling) box.append(html('span', 'crown', '👑'));
   column.classList.add('winner');
   column.insertBefore(html('div', 'winner-badge', '선!'), box);
   burst(box, { count: 26, distance: 120, color: '#fff5ad' });
   later(() => burst(box, { count: 18, distance: 80, color: PLAYER_COLORS[winner] }), 220);
   title.textContent = playerName(winner) + ' 먼저 출발!';
   note.textContent = [detail, '이후 플레이어 번호 순서대로 돌아갑니다.'].filter(Boolean).join(' ');
   action.hidden = false;
   action.textContent = '경주 시작';
   action.onclick = () => {
    overlay.remove();
    startRace();
   };
   action.focus();
  }

  if (rolling) startRolls();
  else later(() => declare(candidates[0], reason), reducedMotion.matches ? 0 : 450);
 }

 // 4. 경주: 선 플레이어부터 시계 방향(플레이어 번호 순)으로 차례가 돈다.
 //    선수가 둘이면 내 차례에 둘 다 움직이고, 어느 선수부터 움직일지는 매 차례 고른다.
 //    2인 변형에서는 경주의 첫 차례에 한 선수만 움직인다.
 function startRace() {
  const entries = [];
  game.picks.forEach((picked, player) => picked.forEach(racer => entries.push({ player, racer })));
  game.picks.forEach((picked, player) => picked.forEach(racer => game.used[player].add(racer.id)));
  clearOverview();
  racers = createRacers(entries);
  finishOrder.length = 0;
  active = undefined;
  game.hadTurn = new Set();
  game.phase = 'race';
  rebuildObserveOptions();
  renderRoster();
  startPlayerTurn(game.firstPlayer);
 }

 function turnCandidates() {
  return racers.filter(racer => racer.player === turn.player && racer.cell < finish && !turn.moved.includes(racer));
 }

 function startPlayerTurn(player) {
  const firstTurnOnly = playerCount === 2 && racersPerRace > 1 && !game.hadTurn.has(player);
  game.hadTurn.add(player);
  turn = { player, moved: [], limit: firstTurnOnly ? 1 : racersPerRace, firstTurnOnly, choosing: false };
  nextInTurn();
 }

 // 이번 차례에 움직일 선수를 정한다. 고를 선수가 하나뿐이면 바로 그 선수로.
 function nextInTurn() {
  const options = turnCandidates();
  if (turn.moved.length >= turn.limit || options.length === 0) {
   advancePlayer();
   return;
  }
  if (options.length === 1) {
   active = options[0];
   turn.choosing = false;
   refreshRace();
   if (isBot(turn.player)) botRoll();
   else rollButton.focus();
   return;
  }
  active = undefined;
  turn.choosing = true;
  refreshRace();
  if (isBot(turn.player)) {
   // 오토마: 더 뒤처진 선수부터 움직인다.
   const behind = options.slice().sort((a, b) => a.cell - b.cell)[0];
   later(() => pickRacer(behind), 700);
  } else chooser.querySelector('button')?.focus();
 }

 function botRoll() {
  const racer = active;
  later(() => { if (active === racer) takeTurn(); }, 750);
 }

 function pickRacer(racer) {
  if (!turn?.choosing || busy) return;
  active = racer;
  turn.choosing = false;
  refreshRace();
  if (isBot(turn.player)) botRoll();
  else rollButton.focus();
 }

 function advancePlayer() {
  for (let offset = 1; offset <= playerCount; offset += 1) {
   const player = (turn.player + offset) % playerCount;
   if (racers.some(racer => racer.player === player && racer.cell < finish)) {
    startPlayerTurn(player);
    return;
   }
  }
 }

 function renderChooser() {
  const show = game.phase === 'race' && Boolean(turn?.choosing) && !busy && !isBot(turn.player);
  chooser.hidden = !show;
  if (!show) return;
  const prompt = turn.firstTurnOnly ? '첫 차례에는 한 선수만 움직입니다 · 움직일 선수:' : '먼저 움직일 선수:';
  chooser.replaceChildren(html('span', 'chooser-note', prompt), ...turnCandidates().map(racer => {
   const choice = button('', () => pickRacer(racer), 'chooser-button');
   choice.style.setProperty('--player', racer.color);
   choice.append(racerPortrait(racer.racer, racer.color, 'racer-token'), html('span', '', racer.name));
   return choice;
  }));
 }

 // 주사위 연출을 보여 준 뒤 이동한다. 테스트용 고정 눈이 7 이상이면 연출 없이 바로 이동.
 async function takeTurn() {
  if (!active || moving || busy || game.phase !== 'race') return;
  busy = true;
  refreshRace();
  const value = testDice?.value ? Number(testDice.value) : rollDie();
  if (value <= 6) {
   const overlay = html('div', 'move-dice');
   overlay.style.setProperty('--player', active.color);
   const label = html('p', 'move-dice-label', playerName(active.player) + ' · ' + active.name);
   const box = html('div', 'die-box');
   const number = html('div', 'die-number');
   overlay.append(label, box, number);
   document.body.append(overlay);
   await showDie(box, value, { speed: 1.9 });
   number.textContent = String(value);
   number.classList.add('shown');
   await wait(reducedMotion.matches ? 300 : 650);
   overlay.classList.add('leaving');
   await wait(180);
   overlay.remove();
  }
  if (closed) return;
  moveCells(value);
 }

 function moveCells(rolled) {
  clearOverview();
  const racer = active;
  const steps = Math.min(rolled, finish - racer.cell);
  const next = racer.cell + steps;
  const path = route.slice(racer.cell, next + 1).map(cell => project(cell));
  path[0] = racer.point;
  moving = true;
  camera.classList.add('show-track-numbers');
  path[steps] = restingPoint(racer, next, visibleRacers([racer, ...opponentsAt(racer, next)]));
  const segments = [];
  let duration = 0;
  for (let remaining = steps; remaining > 0; remaining -= 1) {
   const segmentDuration = Math.round(620 / (1 + Math.sqrt(remaining - 1)));
   segments.push({ start: duration, duration: segmentDuration });
   duration += segmentDuration;
  }
  let start;
  turnLabel.textContent = racer.name + ' 🎲 ' + rolled + ' · 이동 중';
  layoutRacers();
  updateCamera();

  function draw(time) {
   if (closed) return;
   start ??= time;
   const elapsed = Math.min(time - start, duration);
   const nextSegment = segments.findIndex(timing => elapsed < timing.start + timing.duration);
   const segment = nextSegment === -1 ? steps - 1 : nextSegment;
   const timing = segments[segment];
   const progress = (elapsed - timing.start) / timing.duration;
   const lastStep = segment === steps - 1;
   const travel = lastStep ? progress * progress * (3 - 2 * progress) : progress;
   const [fromX, fromY] = path[segment];
   const [toX, toY] = path[segment + 1];
   const direction = Math.sign(toX - fromX) || 1;
   if (direction !== racer.facing) setFacing(racer, direction);
   const bounce = reducedMotion.matches ? 0 : Math.sin(Math.PI * progress);
   placePawn(racer, fromX + (toX - fromX) * travel, fromY + (toY - fromY) * travel);
   updateCamera();
   const tilt = reducedMotion.matches ? 0 : direction * 8 * Math.sin(2 * Math.PI * progress);
   racer.lift.setAttribute('transform', 'translate(0 ' + (-(lastStep ? 24 : 16) * bounce) + ') rotate(' + tilt + ')');
   racer.shadow.setAttribute('opacity', .36 - .2 * bounce);
   if (elapsed < duration) {
    requestAnimationFrame(draw);
    return;
   }
   racer.lift.removeAttribute('transform');
   camera.classList.remove('show-track-numbers');
   racer.lift.classList.add('pawn-landing');
   if (rolled === 6) camera.classList.add('heavy-impact');
   racer.shadow.setAttribute('opacity', rolled === 6 ? .62 : .36);
   turnLabel.textContent = '🎲 ' + rolled + ' · ' + (rolled === 6 ? '쿵! ' : '') + racer.name + (next === finish ? ' 결승 도착' : ' 도착 · ' + next + '칸');
   later(completeMove, 450);
  }

  function completeMove() {
   racer.lift.classList.remove('pawn-landing');
   camera.classList.remove('heavy-impact');
   racer.shadow.setAttribute('opacity', .36);
   racer.cell = next;
   if (next === finish) finishOrder.push(racer);
   moving = false;
   busy = false;
   if (finishOrder.length >= Math.min(PLACE_POINTS.length, racers.length)) {
    active = undefined;
    turn = undefined;
    refreshRace();
    turnLabel.textContent = '경주 종료 · ' + finishOrder.map((item, place) => (place + 1) + '등 ' + item.name).join(', ');
    later(endRace, 900);
    return;
   }
   turn.moved.push(racer);
   active = undefined;
   overviewTimer = later(() => {
    overviewTimer = undefined;
    updateCamera();
   }, 800);
   nextInTurn();
  }

  requestAnimationFrame(draw);
 }

 // 5. 라운드 점수 → 전체 순위
 function endRace() {
  const points = game.hands.map(() => 0);
  finishOrder.forEach((racer, place) => { points[racer.player] += PLACE_POINTS[place] || 0; });
  game.lastRace = racers.map(racer => ({ player: racer.player, cell: racer.cell, finished: finishOrder.includes(racer) }));
  game.roundScores.push(points);
  points.forEach((value, player) => { game.scores[player] += value; });
  game.phase = 'score';
  renderRoster();
  refreshRace();
  showPhase({
   title: (game.round + 1) + '라운드 결과',
   note: PLACE_POINTS.map((value, place) => (place + 1) + '등 ' + value + '점').join(' · '),
   content: [table(['플레이어', '출전 선수 (결과)', '획득 점수'], game.hands.map((_, player) => ({
    cells: [
     playerName(player),
     racers.filter(racer => racer.player === player).map(racer => racer.name + ' (' + racerStatus(racer) + ')').join(', '),
     '+' + points[player]
    ]
   })))],
   actions: [button('전체 순위 보기', showStandings, 'primary-button')]
  });
 }

 function ranking() {
  return game.scores
   .map((score, player) => ({ player, score, rank: 1 + game.scores.filter(other => other > score).length }))
   .sort((a, b) => a.rank - b.rank || a.player - b.player);
 }

 function standingsTable() {
  return table(['순위', '플레이어', ...game.roundScores.map((_, index) => (index + 1) + 'R'), '합계'], ranking().map(({ player, score, rank }) => ({
   highlight: rank === 1,
   cells: [rank + '위', playerName(player), ...game.roundScores.map(points => points[player]), score]
  })));
 }

 function showStandings() {
  const last = game.round + 1 >= RACE_COUNT;
  showPhase({
   title: '전체 순위 · ' + (game.round + 1) + ' / ' + RACE_COUNT + '라운드 후',
   content: [standingsTable()],
   actions: [last
    ? button('최종 결과 보기', showFinal, 'primary-button')
    : button('다음 라운드', () => { game.round += 1; beginRound(); }, 'primary-button')]
  });
 }

 // 게임 종료: 최종 순위와 우승자
 function showFinal() {
  game.phase = 'final';
  refreshRace();
  const winners = ranking().filter(entry => entry.rank === 1);
  const banner = html('p', 'winner-banner',
   '🏆 ' + (winners.length > 1 ? '공동 우승 · ' : '우승 · ') + winners.map(entry => playerName(entry.player)).join(', ') + ' (' + winners[0].score + '점)');
  showPhase({
   title: '게임 종료 · 최종 순위',
   content: [banner, standingsTable()],
   actions: [
    button('처음 화면으로', () => { hidePhase(); leave(onExit); }, 'secondary-button'),
    button('같은 선수 구성으로 다시', () => { hidePhase(); leave(onReplay); }, 'primary-button')
   ]
  });
 }

 slider.addEventListener('input', resize);
 rollButton.addEventListener('click', takeTurn);
 cameraView.addEventListener('change', updateCamera);
 observePlayer.addEventListener('change', () => { layoutRacers(); updateCamera(); });
 // 진행 창은 버튼으로만 넘긴다(Esc 로 닫으면 진행이 멈추므로 막는다).
 phaseDialog.addEventListener('cancel', event => event.preventDefault());
 const pageListeners = new AbortController();
 document.addEventListener('keydown', event => { if (event.key === 'Escape') closeCardView(); }, { signal: pageListeners.signal });
 document.addEventListener('pointerdown', event => {
  if (cardView && !cardView.contains(event.target) && !event.target.closest('.racer-face')) closeCardView();
 }, { signal: pageListeners.signal });
 addEventListener('scroll', placeCardView, { passive: true, signal: pageListeners.signal });
 addEventListener('resize', placeCardView, { signal: pageListeners.signal });

 preloadDice();
 renderRoster();
 refreshRace();
 // 화면이 붙은 뒤 첫 라운드를 시작한다.
 queueMicrotask(() => beginRound());
 return section;
}
