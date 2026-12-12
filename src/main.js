import './styles.css';
import { introScreen, modeScreen, playerCountScreen, racerListScreen } from './screens.js';
import { draftScreen, randomHands } from './draft.js';
import { gameScreen } from './game.js';

const app = document.getElementById('app');

// 화면 하나를 띄우고 제목으로 초점을 옮긴다.
function show(section) {
 app.replaceChildren(section);
 window.scrollTo(0, 0);
 section.querySelector('h1')?.focus({ preventScroll: true });
}

function intro() {
 show(introScreen({ onStart: chooseMode, onRacers: racerList }));
}

function racerList() {
 show(racerListScreen({ onBack: intro }));
}

function chooseMode() {
 show(modeScreen({ onSingle: choosePlayers, onBack: intro }));
}

function choosePlayers() {
 show(playerCountScreen({
  onPick: draft,
  onQuickStart: option => play(option, randomHands(option)),
  onBack: chooseMode
 }));
}

function draft(option) {
 show(draftScreen(option, { onComplete: hands => play(option, hands), onBack: intro }));
}

function play(option, hands) {
 show(gameScreen(option, hands, { onExit: intro, onReplay: () => play(option, hands) }));
}

intro();
