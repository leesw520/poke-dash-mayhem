const side = 100;
const startCols = 3;

function spaceAt(map, at) {
  return map.spaces.find(space => space.at === at);
}

function tileImage(space) {
  if (!space) return '';
  if (space.type === 'star') return 'tiles/star-1.png';
  if (space.type === 'trip') return 'tiles/trip-1.png';
  if (space.type === 'arrow' && space.delta > 0 && space.delta <= 3) return 'tiles/forward-' + space.delta + '.png';
  if (space.type === 'arrow' && space.delta < 0 && -space.delta <= 4) return 'tiles/back-' + (-space.delta) + '.png';
  return '';
}

function tileMark(map, at, space) {
  if (space?.type === 'firm') return '단단';
  if (space?.type === 'baton') return '배턴+' + space.bonus;
  if (space?.type === 'item') return '카드';
  if (space?.type === 'warp') return (space.dir === 'up' ? '↑' : '↓') + space.to;
  if (space?.type === 'arrow' && !tileImage(space)) return (space.delta > 0 ? '+' : '') + space.delta;
  if (map.course && at > 0 && at < map.length && space?.type !== 'firm' && space?.type !== 'trip') return '−1';
  return '';
}

function shiftRight(cells, amount) {
  if (amount <= 0) return;
  cells.forEach(cell => { cell.column += amount; });
}

function buildU(map) {
  const first = map.corners.first;
  const second = map.corners.second;
  const cells = [];
  cells[0] = { column: startCols - 1, row: 0 };
  for (let index = 1; index <= first; index += 1) cells[index] = { column: startCols - 1 + index, row: 0 };
  const rightColumn = cells[first].column;
  const rightCount = Math.max(0, second - first - 1);
  for (let step = 0; step < rightCount; step += 1) cells[first + 1 + step] = { column: rightColumn, row: 1 + step };
  const bottomRow = rightCount + 1;
  for (let index = second; index < map.length; index += 1) {
    cells[index] = { column: rightColumn - (index - second), row: bottomRow };
  }
  const minColumn = Math.min(...cells.map(cell => cell.column));
  shiftRight(cells, minColumn < 1 ? 1 - minColumn : 0);
  const last = cells[map.length - 1];
  cells[map.length] = { column: Math.max(0, last.column - 1), row: Math.max(0, bottomRow - 1) };
  if (cells.some((cell, index) => index < map.length && cell.column === cells[map.length].column && cell.row === cells[map.length].row)) {
    shiftRight(cells, 1);
    cells[map.length] = { column: 0, row: Math.max(0, bottomRow - 1) };
  }
  return cells;
}

function buildZigzag(map) {
  const cells = [];
  cells[0] = { column: startCols - 1, row: 1 };
  for (let index = 1; index < map.length; index += 1) {
    const row = Math.floor((index - 1) / 10);
    const col = (index - 1) % 10;
    cells[index] = { column: startCols + (row % 2 === 0 ? col : 9 - col), row: row + 1 };
  }
  cells[map.length] = { column: startCols + 10, row: 5 };
  return cells;
}

export function buildBoard(map) {
  const cells = map.shape === 'zigzag' ? buildZigzag(map) : buildU(map);
  const columns = Math.max(...cells.map(cell => cell.column)) + 1;
  const rows = Math.max(...cells.map(cell => cell.row)) + 1;
  const tiles = cells.map((cell, index) => {
    const space = spaceAt(map, index);
    const image = index === map.length ? 'tiles/finish.png' : tileImage(space);
    return {
      index,
      column: cell.column,
      row: cell.row,
      label: index === 0 ? '출발' : index === map.length ? '결승' : '',
      type: space ? 'special' : 'normal',
      image,
      mark: index === 0 || index === map.length ? '' : tileMark(map, index, space),
      space
    };
  });
  return {
    map,
    side,
    startWidth: startCols * side,
    finish: map.length,
    route: cells.map(cell => [cell.column, cell.row]),
    tiles,
    columns,
    rows,
    width: columns * side,
    height: rows * side
  };
}
