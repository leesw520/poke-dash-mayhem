// 선수 카드 표.
// 한 줄이 카드 한 장이다: [아이디, 이미지 파일, 이름, 설명]
//  - 아이디: 영문 소문자와 하이픈. 저장·비교에 쓰므로 한 번 정하면 바꾸지 않는다.
//  - 이미지 파일: 이미지 폴더 아래의 상대 경로. 실제 폴더는 실행 모드가 정한다(src/assets.js 참고).
//    파일이 없으면 이름 첫 글자 표식으로 대신 보여 준다.
//  - 이름, 설명: 카드에 그대로 표시된다.
const table = [
 ['umbrella-mole', 'racers/umbrella-mole.png', '우산 두더지', '기본 이동으로 전진한 뒤 바로 앞 칸에 선수가 둘 이상 있으면 옆으로 비켜 서며 1점을 얻는다. 경주당 한 번.'],
 ['pinecone-runner', 'racers/pinecone-runner.png', '솔방울 주자', '두 번째 코너를 처음 돌면 솔방울을 줍는다. 이후 첫 후퇴를 1칸 줄이고 솔방울을 버린다.'],
 ['glass-snail', 'racers/glass-snail.png', '유리달팽이', '자기 차례에 연속 두 번 같은 눈을 굴리면 이번 기본 이동을 2칸 늘린다.'],
 ['mushroom-courier', 'racers/mushroom-courier.png', '버섯 배달부', '시작 전에 빈 칸 하나를 정한다. 처음 그곳에 멈춘 선수가 1점을 얻고, 나도 1칸 전진한다.'],
 ['sunflower-otter', 'racers/sunflower-otter.png', '해바라기 수달', '차례를 시작할 때 앞뒤 한 칸에 선수가 모두 있으면 기본 이동을 1칸 늘린다.'],
 ['cloud-keeper', 'racers/cloud-keeper.png', '구름 지기', '자기 차례에 처음 4를 굴렸을 때, 원하면 4칸 이동을 2칸씩 두 번으로 나눌 수 있다.'],
 ['chestnut-rabbit', 'racers/chestnut-rabbit.png', '밤송이 토끼', '같은 칸의 다른 선수가 출발할 때 그 선수가 떠난 자리에 밤송이를 놓을 수 있다. 다음에 이 칸에 멈추면 밤송이를 회수해 1점을 얻는다.'],
 ['reed-penguin', 'racers/reed-penguin.png', '갈대 펭귄', '두 번째 코너 이후에 뒤로 움직이면 그 이동이 끝난 뒤 1칸 전진한다. 차례당 한 번.'],
 ['steppingstone-bird', 'racers/steppingstone-bird.png', '개울 징검새', '기본 이동 전에 바로 앞 두 칸이 모두 비어 있으면 1칸 먼저 움직일 수 있다. 경주당 한 번.'],
 ['leaf-lizard', 'racers/leaf-lizard.png', '나뭇잎 도마뱀', '특수 칸 때문에 뒤로 움직였다면 다음 자기 차례의 기본 이동에 1칸을 더한다.'],
 ['echo-fox', 'racers/echo-fox.png', '메아리 여우', '자신보다 앞선 선수가 추가 이동 없이 차례를 마칠 때, 그 선수와 정확히 3칸 떨어져 있다면 1칸 전진한다. 차례당 한 번.'],
 ['pebble-frog', 'racers/pebble-frog.png', '조약돌 개구리', '기본 이동을 1칸 줄여 바로 앞에 있는 별 칸에 멈출 수 있다면, 이동을 줄일 수 있다.'],
 ['moonlight-marten', 'racers/moonlight-marten.png', '달빛 담비', '직전 자기 차례보다 낮은 눈을 굴렸고 그 눈이 3이라면 이번 기본 이동에 2칸을 더한다.'],
 ['windmill-sparrow', 'racers/windmill-sparrow.png', '풍차 참새', '세 번째 코너를 돌 때 자신이 지나온 칸 중 빈 칸 하나를 고른다. 다음 자기 차례 시작에 그 칸으로 돌아가 2점을 얻을 수 있다.'],
 ['acorn-statue', 'racers/acorn-statue.png', '잣 도토리상', '기본 이동으로 출발점부터 열 번째 칸을 처음 통과하면, 즉시 1점을 얻거나 다음 기본 이동을 2칸 늘릴 수 있다.'],
 ['bubble-duck', 'racers/bubble-duck.png', '비눗방울 오리', '경주당 한 번, 자신이 받은 뒤로 이동 효과의 거리를 절반으로 줄일 수 있다. 홀수는 내림한다.'],
 ['bamboo-panda', 'racers/bamboo-panda.png', '대나무 판다', '두 명 이상 있는 칸에 기본 이동으로 멈추면 다음 자기 차례 시작에 1칸 전진할 수 있다.'],
 ['lilac-hedgehog', 'racers/lilac-hedgehog.png', '라일락 고슴도치', '자기 차례에 2를 굴렸을 때 현재 칸이 짝수 번호라면 3칸을 움직일 수 있다.'],
 ['raindrop-squirrel', 'racers/raindrop-squirrel.png', '빗방울 다람쥐', '이전 차례에 특수 칸에 멈췄다면 이번 기본 이동으로 빈 칸에 멈출 때 1점을 얻는다. 경주당 한 번.'],
 ['pumpkin-bat', 'racers/pumpkin-bat.png', '호박 박쥐', '앞서 달리던 선수를 후퇴로 다시 지나쳤다면 다음 기본 이동의 첫 한 칸을 추가로 이동한다. 차례당 한 번.'],
 ['snail-post', 'racers/snail-post.png', '달팽이 우체국', '경주 시작 전에 자기 이름으로 점수 한 점을 맡긴다. 결승에 도착하면 두 점으로 되돌려 받는다.'],
 ['firefly-reindeer', 'racers/firefly-reindeer.png', '반딧불 순록', '홀수 번호 칸에서 차례를 시작하고 3을 굴리면, 3칸 이동 뒤 1칸을 추가로 전진할 수 있다.'],
 ['pollen-raccoon', 'racers/pollen-raccoon.png', '꽃가루 너구리', '자기 차례에 처음 도착한 일반 칸에 다른 선수가 있으면, 그중 한 명에게 1점을 주고 자신은 2칸 전진할 수 있다.'],
 ['moss-turtle', 'racers/moss-turtle.png', '이끼 거북이', '첫 번째 코너를 돌기 전에 자기 차례를 끝낼 때마다 이끼를 하나 얻는다. 이끼 세 개를 버리면 다음 기본 이동을 2칸 늘릴 수 있다.']
];

export const RACERS = table.map(([id, image, name, description]) => ({ id, image, name, description }));
