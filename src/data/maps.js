// final-bend maps.json 의 추첨 맵. 확장 보드 트위스트·워프홀은 보류라 넣지 않는다.
// 칸 번호는 출발 0, 결승은 length. 효과 판정은 아직 경주에 연결하지 않는다.

export const MAP_POOL = [
  {
    id: 'mild-mile', name: '기본', length: 30, shape: 'u',
    corners: { first: 12, second: 15 },
    gimmick: '특수 칸 없음',
    spaces: []
  },
  {
    id: 'wild-wilds', name: '와일드', length: 30, shape: 'u',
    corners: { first: 12, second: 15 },
    gimmick: '별, 화살표, 넘어짐',
    spaces: [
      { at: 1, type: 'star', amount: 1 },
      { at: 5, type: 'trip' },
      { at: 7, type: 'arrow', delta: 3 },
      { at: 11, type: 'arrow', delta: 1 },
      { at: 13, type: 'star', amount: 1 },
      { at: 16, type: 'arrow', delta: -4 },
      { at: 17, type: 'trip' },
      { at: 23, type: 'arrow', delta: 2 },
      { at: 24, type: 'arrow', delta: -2 },
      { at: 26, type: 'trip' }
    ]
  },
  {
    id: 'dirt', name: '더트', length: 26, shape: 'u',
    corners: { first: 10, second: 13 },
    gimmick: '단단한 흙이 아니면 주요 이동 −1',
    course: { mainMoveDelta: -1, except: 'firm' },
    spaces: [
      { at: 3, type: 'trip' }, { at: 4, type: 'firm' }, { at: 7, type: 'trip' },
      { at: 10, type: 'trip' }, { at: 11, type: 'firm' }, { at: 14, type: 'trip' },
      { at: 18, type: 'firm' }, { at: 19, type: 'trip' }, { at: 22, type: 'trip' },
      { at: 23, type: 'firm' }
    ]
  },
  {
    id: 'relay', name: '계주', length: 30, shape: 'u',
    corners: { first: 12, second: 15 },
    gimmick: '배턴 칸을 지나면 +2',
    spaces: [
      { at: 10, type: 'baton', bonus: 2 },
      { at: 20, type: 'baton', bonus: 2 }
    ]
  },
  {
    id: 'item', name: '아이템', length: 38, shape: 'u',
    corners: { first: 14, second: 19 },
    gimmick: '아이템 칸을 지나면 카드 1장',
    spaces: [
      { at: 7, type: 'item' }, { at: 17, type: 'item' },
      { at: 27, type: 'item' }, { at: 34, type: 'item' }
    ]
  },
  {
    id: 'ladder', name: '사다리', length: 50, shape: 'zigzag',
    corners: { first: 10, second: 20 },
    gimmick: '멈추면 사다리나 낙하로 이동',
    spaces: [
      { at: 4, type: 'warp', to: 14, dir: 'up' },
      { at: 6, type: 'arrow', delta: 2 },
      { at: 8, type: 'arrow', delta: -2 },
      { at: 11, type: 'arrow', delta: 2 },
      { at: 12, type: 'warp', to: 23, dir: 'up' },
      { at: 15, type: 'arrow', delta: -3 },
      { at: 16, type: 'arrow', delta: 3 },
      { at: 18, type: 'warp', to: 9, dir: 'down' },
      { at: 21, type: 'arrow', delta: 2 },
      { at: 22, type: 'warp', to: 33, dir: 'up' },
      { at: 25, type: 'arrow', delta: -2 },
      { at: 26, type: 'arrow', delta: 2 },
      { at: 28, type: 'warp', to: 19, dir: 'down' },
      { at: 30, type: 'arrow', delta: -3 },
      { at: 31, type: 'warp', to: 42, dir: 'up' },
      { at: 34, type: 'arrow', delta: 3 },
      { at: 36, type: 'warp', to: 29, dir: 'down' },
      { at: 37, type: 'arrow', delta: -2 },
      { at: 38, type: 'warp', to: 47, dir: 'up' },
      { at: 39, type: 'arrow', delta: 2 },
      { at: 43, type: 'arrow', delta: -3 },
      { at: 44, type: 'arrow', delta: 2 },
      { at: 45, type: 'warp', to: 35, dir: 'down' },
      { at: 48, type: 'arrow', delta: -2 }
    ]
  }
];

export function mapById(id) {
  return MAP_POOL.find(map => map.id === id);
}
