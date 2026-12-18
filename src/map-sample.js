import { MAP_POOL } from './data/maps.js';
import { buildBoard } from './board.js';
import { boardMarkup, paintBoard } from './board-view.js';

const host = document.querySelector('#board');
host.innerHTML = boardMarkup;
const scene = host.querySelector('.scene');
scene.classList.add('show-track-numbers');

const nav = document.querySelector('#maps');
const note = document.querySelector('#note');

function show(id) {
  const map = MAP_POOL.find(item => item.id === id);
  paintBoard(scene, buildBoard(map));
  note.textContent = map.name + ' · 길이 ' + map.length + ' · ' + map.gimmick;
  nav.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.id === id));
  });
}

MAP_POOL.forEach(map => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'small-button';
  button.dataset.id = map.id;
  button.textContent = map.name;
  button.addEventListener('click', () => show(map.id));
  nav.append(button);
});

show(MAP_POOL[0].id);
