import { RACERS } from './data/racers.js';
import { html, button, playerName, isBot, shuffled, racerCard, PLAYER_COLORS } from './ui.js';

// 각자 필요한 선수 수: 경주 4번 × 경주마다 출전 수
export const RACE_COUNT = 4;

export function draftSize({ playerCount, racersPerRace }) {
 const cardsPerPlayer = RACE_COUNT * racersPerRace;
 return { cardsPerPlayer, cardsPerRound: playerCount * 2, roundCount: cardsPerPlayer / 2 };
}

// 테스트용: 드래프트 없이 무작위로 나눈다.
export function randomHands(option) {
 const { cardsPerPlayer } = draftSize(option);
 const deck = shuffled(RACERS);
 return Array.from({ length: option.playerCount }, (_, player) => deck.slice(player * cardsPerPlayer, (player + 1) * cardsPerPlayer));
}

/**
 * 드래프트 화면. 공개 카드에서 정방향 → 역방향 순서로 한 장씩 고른다.
 * 끝나면 onComplete(hands) 를 부른다.
 */
export function draftScreen(option, { onComplete, onBack }) {
 const { playerCount } = option;
 const { cardsPerPlayer, cardsPerRound, roundCount } = draftSize(option);
 const state = {
  deck: shuffled(RACERS), hands: Array.from({ length: playerCount }, () => []),
  round: 0, order: [], pick: 0, cards: [], complete: false
 };

 const section = html('section', 'screen draft-screen');
 section.style.setProperty('--columns', String(playerCount));
 const header = html('header', 'screen-head');
 const heading = html('h1', '', '선수 영입');
 heading.tabIndex = -1;
 const actions = html('div', 'head-actions');
 const start = button('경기 시작 →', () => onComplete(state.hands), 'primary-button');
 start.hidden = true;
 actions.append(button('← 처음으로', onBack, 'link-button'), start);
 header.append(heading, actions);
 const players = html('div', 'draft-players');
 const marketHead = html('div', 'market-head');
 const marketTitle = html('h2');
 const status = html('p', 'draft-status');
 status.setAttribute('role', 'status');
 marketHead.append(marketTitle, status);
 const orderList = html('ol', 'draft-order');
 const market = html('div', 'draft-market');
 section.append(header, html('p', 'tagline', option.title + ' · ' + option.detail), players, marketHead, orderList, market);

 function openRound(round) {
  const forward = Array.from({ length: playerCount }, (_, index) => (index + round) % playerCount);
  state.round = round;
  state.order = [...forward, ...forward.slice().reverse()];
  state.pick = 0;
  state.cards = state.deck.splice(0, cardsPerRound).map(racer => ({ racer, owner: null }));
 }

 function render() {
  const active = state.complete ? null : state.order[state.pick];
  status.textContent = state.complete
   ? '드래프트 완료 · 각자 ' + cardsPerPlayer + '명 영입'
   : (isBot(active) ? playerName(active) + ' 고르는 중…' : '내 선택 차례') + ' · ' + (state.pick < playerCount ? '정방향' : '역방향');
  marketTitle.textContent = (state.round + 1) + ' / ' + roundCount + '차 공개 · ' + (cardsPerRound - state.pick) + '장 남음';
  players.replaceChildren(...state.hands.map((hand, index) => {
   const panel = html('article', 'draft-player');
   panel.style.setProperty('--player', PLAYER_COLORS[index]);
   panel.dataset.active = String(index === active);
   const head = html('div', 'draft-player-head');
   head.append(html('h2', '', playerName(index)), html('span', '', index === active ? '선택 중' : hand.length + '/' + cardsPerPlayer));
   const picks = html('ul', 'draft-picks');
   picks.append(...hand.map(racer => {
    const item = html('li', '', racer.name);
    return item;
   }));
   panel.append(head, picks);
   return panel;
  }));
  orderList.replaceChildren(...state.order.map((player, index) => {
   const step = html('li', '', playerName(player));
   step.style.setProperty('--player', PLAYER_COLORS[player]);
   step.dataset.done = String(index < state.pick);
   if (index === state.pick && !state.complete) step.setAttribute('aria-current', 'step');
   return step;
  }));
  market.replaceChildren(...state.cards.map(card => {
   const choice = racerCard(card.racer, {
    tag: 'button', className: 'draft-card',
    color: card.owner === null ? undefined : PLAYER_COLORS[card.owner]
   });
   choice.type = 'button';
   choice.disabled = card.owner !== null || state.complete || isBot(active);
   if (card.owner !== null) {
    choice.classList.add('taken');
    choice.append(html('span', 'owner-tag', playerName(card.owner)));
   }
   choice.addEventListener('click', () => choose(card));
   return choice;
  }));
  start.hidden = !state.complete;
 }

 function choose(card) {
  if (state.complete || card.owner !== null) return;
  const active = state.order[state.pick];
  card.owner = active;
  state.hands[active].push(card.racer);
  state.pick += 1;
  if (state.pick === cardsPerRound) {
   if (state.round + 1 === roundCount) state.complete = true;
   else openRound(state.round + 1);
  }
  render();
  if (state.complete) start.focus();
  else if (isBot(state.order[state.pick])) botPick();
  else market.querySelector('button:not(:disabled)')?.focus();
 }

 // 오토마: 잠깐 뜸을 들인 뒤 남은 카드 중 하나를 무작위로 고른다.
 function botPick() {
  setTimeout(() => {
   if (!section.isConnected || state.complete || !isBot(state.order[state.pick])) return;
   const open = state.cards.filter(card => card.owner === null);
   choose(open[Math.floor(Math.random() * open.length)]);
  }, 650);
 }

 openRound(0);
 render();
 if (isBot(state.order[0])) botPick();
 return section;
}
