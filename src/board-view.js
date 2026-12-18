import { assetUrl } from './assets.js';

const svgNamespace = 'http://www.w3.org/2000/svg';
const tileColors = ['#ebc883', '#cad59e', '#a8c8b9', '#e3ad96'];

export const boardMarkup = `
<svg class="scene" viewBox="40 0 920 385" role="img" aria-label="트랙">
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
 <g data-layer="ground" transform="matrix(.54 .018 -.19 .42 132 125)">
  <rect data-part="surface" width="1500" height="400" fill="url(#surface)"/>
  <rect data-part="infield" x="98" y="98" width="1304" height="204" rx="16" fill="#b4ca93" stroke="#718e62" stroke-width="3"/>
  <text data-part="map-title" x="750" y="218" fill="#345642" text-anchor="middle" font-size="46" font-weight="800">기본</text>
  <g data-layer="tiles"></g>
 </g>
 <g data-layer="pawns"></g>
 <g data-layer="badges" aria-hidden="true" pointer-events="none"></g>
</svg>`;

export function svg(tag, attributes, parent, text) {
  const node = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  if (text) node.textContent = text;
  parent?.append(node);
  return node;
}

function renderTile(tiles, board, { index, column, row, label, type, image, mark }) {
  const side = board.side;
  const finish = board.finish;
  const startWidth = board.startWidth;
  const x = index === 0 ? (column - 2) * side : column * side;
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
    x: x + (index === 0 ? startWidth / 2 : 50), y: y + (label ? 82 : mark ? 46 : 60), 'text-anchor': 'middle',
    'font-size': label ? 25 : 24, 'font-weight': 750,
    fill: label || image ? '#fff9e4' : '#425b47'
  }, group, label ? (index === 0 ? label + ' →' : label) : String(index));
  if (mark && !image) svg('text', {
    class: 'tile-mark', x: x + 50, y: y + 74, 'text-anchor': 'middle',
    'font-size': 16, 'font-weight': 750, fill: '#425b47'
  }, group, mark);
}

function viewBoxFor(board) {
  const project = ([column, row], offsetX = 0, offsetY = 0) => {
    const x = column * board.side + offsetX;
    const y = row * board.side + offsetY;
    return [132 + .54 * x - .19 * y, 125 + .018 * x + .42 * y];
  };
  const points = [
    project([0, 0]),
    project([board.columns, 0]),
    project([0, board.rows]),
    project([board.columns, board.rows])
  ];
  const xs = points.map(point => point[0]);
  const ys = points.map(point => point[1]);
  const left = Math.min(...xs) - 40;
  const top = Math.min(...ys) - 90;
  const width = Math.max(...xs) - left + 50;
  const height = Math.max(...ys) - top + 40;
  return [left, top, width, height].join(' ');
}

export function paintBoard(scene, board) {
  const tiles = scene.querySelector('[data-layer="tiles"]');
  tiles.replaceChildren();
  board.tiles.forEach(tile => renderTile(tiles, board, tile));
  const surface = scene.querySelector('[data-part="surface"]');
  const infield = scene.querySelector('[data-part="infield"]');
  const title = scene.querySelector('[data-part="map-title"]');
  surface.setAttribute('width', board.width);
  surface.setAttribute('height', board.height);
  infield.setAttribute('width', Math.max(200, board.width - 196));
  infield.setAttribute('height', Math.max(80, board.height - 196));
  title.setAttribute('x', board.width / 2);
  title.setAttribute('y', board.height / 2 + 16);
  title.textContent = board.map.name;
  const view = viewBoxFor(board);
  scene.setAttribute('viewBox', view);
  scene.setAttribute('aria-label', board.map.name + ' 트랙');
  return view;
}
