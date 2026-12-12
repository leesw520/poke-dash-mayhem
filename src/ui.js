import { assetUrl, imageAvailable } from './assets.js';

export const PLAYER_COLORS = ['#739d6f', '#d77e4d', '#65a6c7', '#b58ac6'];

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

// 선수 카드 (블루아카이브 뱅 카드처럼): 그림이 카드 전체를 덮고, 이름 · 설명은 아래 띠에 겹쳐 그린다.
// 그림이 없으면 플레이어 색 바탕에 이름 첫 글자를 크게 그린다. 글자 크기는 카드 폭(cqw) 기준.
export function racerCard(racer, { color, tag = 'article', className = '' } = {}) {
 const card = html(tag, ('racer-card ' + className).trim());
 if (color) card.style.setProperty('--player', color);
 const art = racerPortrait(racer, color, 'card-art');
 const corner = html('span', 'card-corner', racer.name[0]);
 corner.setAttribute('aria-hidden', 'true');
 const band = html('div', 'card-band');
 band.append(html('strong', 'racer-card-name', racer.name), html('i', 'card-rule'), html('span', 'racer-card-text', racer.description));
 card.append(art, corner, band);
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
