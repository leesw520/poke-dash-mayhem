// 선수 카드 표 (포켓몬 팬 게임).
// 한 줄이 카드 한 장이다: [아이디, 전국도감 번호, 이름]
//  - 아이디: 영문 소문자와 하이픈. 저장·비교에 쓰므로 한 번 정하면 바꾸지 않는다.
//  - 전국도감 번호: 이미지 파일 이름을 정한다. 실제 폴더는 실행 모드가 정한다(src/assets.js 참고).
//      카드 그림  racers/{번호}.png        배경이 투명한 그림
//      말 스프라이트 sprites/{번호}.png + sprites/{번호}.json   포켓로그 형식(TexturePacker) 움직이는 시트
//    파일이 없으면 카드는 이름 첫 글자, 말은 둥근 표식으로 대신 보여 준다.
//  - 효과 설명: 나중에 캐릭터 효과를 정하면 네 번째 칸에 적는다. 비어 있으면 카드에 표시하지 않는다.
const table = [
 ['pikachu', 25, '피카츄'],
 ['bulbasaur', 1, '이상해씨'],
 ['charmander', 4, '파이리'],
 ['squirtle', 7, '꼬부기'],
 ['jigglypuff', 39, '푸린'],
 ['psyduck', 54, '고라파덕'],
 ['meowth', 52, '나옹'],
 ['eevee', 133, '이브이'],
 ['snorlax', 143, '잠만보'],
 ['slowpoke', 79, '야돈'],
 ['rattata', 19, '꼬렛'],
 ['diglett', 50, '디그다'],
 ['ponyta', 77, '포니타'],
 ['gastly', 92, '고오스'],
 ['magikarp', 129, '잉어킹'],
 ['ditto', 132, '메타몽'],
 ['chikorita', 152, '치코리타'],
 ['cyndaquil', 155, '브케인'],
 ['totodile', 158, '리아코'],
 ['togepi', 175, '토게피'],
 ['marill', 183, '마릴'],
 ['wooper', 194, '우파'],
 ['lucario', 448, '루카리오'],
 ['mimikyu', 778, '따라큐']
];

export const RACERS = table.map(([id, dex, name, description = '']) => ({
 id, dex, name, description,
 image: 'racers/' + dex + '.png',
 sprite: 'sprites/' + dex
}));
