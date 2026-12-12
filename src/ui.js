import { assetUrl, imageAvailable } from './assets.js';

export const PLAYER_COLORS = ['#739d6f', '#d77e4d', '#65a6c7', '#b58ac6', '#c9a944', '#d6708f'];

export function html(tag, className, text) {
 const node = document.createElement(tag);
 if (className) node.className = className;
 if (text !== undefined) node.textContent = text;
 return node;
}

export function button(label, onClick, className = '') {
 const node = html('button', className, label);
 node.type = 'button';
 if (onClick) node.addEventListener('click', onClick);
 return node;
}

export function playerName(index) {
 return '플레이어 ' + (index + 1);
}

// 싱글 플레이: 플레이어 1이 나, 나머지는 오토마(자동 진행).
export const HUMAN = 0;
export function isBot(index) {
 return index !== HUMAN;
}
// 게임판에서만 쓰는 이름: 오토마는 (자동)을 붙인다.
export function boardName(index) {
 return playerName(index) + (isBot(index) ? ' (자동)' : '');
}

export function shuffled(items) {
 const copy = items.slice();
 for (let index = copy.length - 1; index > 0; index -= 1) {
  const other = Math.floor(Math.random() * (index + 1));
  [copy[index], copy[other]] = [copy[other], copy[index]];
 }
 return copy;
}

// 선수 그림. 이미지가 있으면 이미지를, 없으면 이름 첫 글자 표식을 보여 준다.
export function racerPortrait(racer, color, className = 'portrait') {
 const box = html('span', className);
 box.setAttribute('aria-hidden', 'true');
 if (color) box.style.setProperty('--player', color);
 const initial = html('span', 'portrait-initial', racer.name[0]);
 box.append(initial);
 imageAvailable(racer.image).then(found => {
  if (!found) return;
  const image = html('img');
  image.src = assetUrl(racer.image);
  image.alt = '';
  box.replaceChildren(image);
  box.classList.add('has-image');
 });
 return box;
}

// 선수 카드: 네모난 카드에 위쪽 그림, 이름, 효과 설명.
// 그림이 없으면 플레이어 색 바탕에 이름 첫 글자를 보여 준다.
export function racerCard(racer, { color, tag = 'article', className = '' } = {}) {
 const card = html(tag, ('racer-card ' + className).trim());
 if (color) card.style.setProperty('--player', color);
 const body = html('div', 'card-body');
 body.append(html('strong', 'racer-card-name', racer.name));
 card.title = racer.name + (racer.description ? '\n' + racer.description : '');
 card.append(racerPortrait(racer, color, 'card-art'), body);
 // 효과 설명이 없으면 그림을 크게 보여 준다.
 if (!racer.description) {
  card.classList.add('no-text');
  return card;
 }
 const text = html('span', 'racer-card-text', racer.description);
 body.append(text);
 // 설명이 다 들어가면 아래쪽 흐림을 끈다.
 requestAnimationFrame(() => requestAnimationFrame(() => {
  text.classList.toggle('fits', text.scrollHeight <= text.clientHeight + 1);
 }));
 return card;
}

// 불꽃 튀는 효과. 요소 가운데에서 사방으로 퍼진다.
export function burst(target, { count = 14, distance = 90, color } = {}) {
 if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const layer = html('div', 'burst');
 layer.setAttribute('aria-hidden', 'true');
 if (color) layer.style.setProperty('--spark', color);
 for (let index = 0; index < count; index += 1) {
  const spark = html('span', 'spark');
  const angle = (index / count) * Math.PI * 2 + Math.random() * .4;
  const reach = distance + Math.random() * distance * .8;
  spark.style.setProperty('--dx', Math.cos(angle) * reach + 'px');
  spark.style.setProperty('--dy', Math.sin(angle) * reach + 'px');
  spark.style.animationDelay = Math.round(Math.random() * 80) + 'ms';
  layer.append(spark);
 }
 target.append(layer);
 setTimeout(() => layer.remove(), 1300);
}
