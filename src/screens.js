import { RACERS } from './data/racers.js';
import { TEST_MODE } from './assets.js';
import { html, button, racerCard } from './ui.js';

// 인원별 규칙. 2·3인은 경주마다 선수 2명이 나가는 변형 규칙.
export const PLAYER_OPTIONS = [
 { playerCount: 2, racersPerRace: 2, title: '2인 · 2선수 변형', detail: '경주마다 각자 2명 출전 · 각자 8장 영입' },
 { playerCount: 3, racersPerRace: 2, title: '3인 · 2선수 변형', detail: '경주마다 각자 2명 출전 · 각자 8장 영입' },
 { playerCount: 4, racersPerRace: 1, title: '4인 · 일반', detail: '경주마다 각자 1명 출전 · 각자 4장 영입' },
 { playerCount: 5, racersPerRace: 1, title: '5인 · 일반', detail: '경주마다 각자 1명 출전 · 각자 4장 영입' },
 { playerCount: 6, racersPerRace: 1, title: '6인 · 일반', detail: '경주마다 각자 1명 출전 · 각자 4장 영입' }
];

function screen(className, title, ...children) {
 const section = html('section', 'screen ' + className);
 const heading = html('h1', '', title);
 heading.tabIndex = -1;
 section.append(heading, ...children);
 return section;
}

function backButton(onBack) {
 return button('← 뒤로', onBack, 'link-button');
}

export function introScreen({ onStart, onRacers }) {
 const menu = html('div', 'menu');
 menu.append(button('게임 시작', onStart, 'menu-button primary'), button('캐릭터 목록', onRacers, 'menu-button'));
 const section = screen('intro-screen', '야단법석 포켓몬 달리기', html('p', 'tagline', '선수를 영입하고, 주사위를 굴려 결승선까지!'), menu);
 if (TEST_MODE) section.append(html('p', 'mode-badge', '테스트 모드 · 로컬 이미지 사용'));
 return section;
}

export function modeScreen({ onSingle, onBack }) {
 const menu = html('div', 'menu');
 const multi = button('멀티 플레이', null, 'menu-button');
 multi.disabled = true;
 multi.append(html('small', '', '준비 중'));
 const single = button('싱글 플레이', onSingle, 'menu-button primary');
 single.append(html('small', '', '나는 플레이어 1 · 나머지는 오토마'));
 menu.append(single, multi);
 return screen('mode-screen', '게임 방식', menu, backButton(onBack));
}

export function playerCountScreen({ onPick, onQuickStart, onBack }) {
 const menu = html('div', 'menu');
 for (const option of PLAYER_OPTIONS) {
  const choice = button(option.title, () => onPick(option), 'menu-button' + (option.playerCount === 4 ? ' primary' : ''));
  choice.append(html('small', '', option.detail));
  menu.append(choice);
 }
 const children = [menu];
 if (TEST_MODE) {
  const quick = html('div', 'test-tools');
  quick.append(html('span', '', '테스트: 드래프트 건너뛰기'));
  for (const option of PLAYER_OPTIONS) quick.append(button(option.playerCount + '인 임의 배분', () => onQuickStart(option), 'small-button'));
  children.push(quick);
 }
 children.push(backButton(onBack));
 return screen('players-screen', '인원 선택', ...children);
}

export function racerListScreen({ onBack }) {
 const grid = html('div', 'racer-grid');
 grid.append(...RACERS.map(racer => racerCard(racer)));
 return screen('racers-screen', '캐릭터 목록', html('p', 'tagline', '선수 ' + RACERS.length + '명'), grid, backButton(onBack));
}
