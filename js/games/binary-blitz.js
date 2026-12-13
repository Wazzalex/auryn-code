// Binary Blitz: make as many target numbers as you can before time runs out.
import { bulbRow } from "../bulbs.js";
import { play } from "../fx.js";

export function binaryBlitz(container, { seconds = 60, size = 5, best = 0, onStart }, onDone) {
  const max = 2 ** size - 1;
  let score = 0;
  let target = 0;
  let timeLeft = seconds;
  let timer = null;

  container.innerHTML = `
    <div class="game">
      <div class="game-intro">
        <div class="game-emoji">⚡</div>
        <h2>Binary Blitz</h2>
        <p>A number appears. Turn on the right bulbs to make it.<br>
           It changes as soon as you get it right. Go fast!</p>
        <p class="muted">${seconds} seconds · Your best: <b>${best}</b></p>
        <button class="btn primary big" data-start>Start!</button>
      </div>
    </div>`;

  container.querySelector("[data-start]").addEventListener("click", start);

  function newTarget() {
    let t;
    do { t = 1 + Math.floor(Math.random() * max); } while (t === target);
    target = t;
  }

  function start() {
    play("click");
    onStart?.();
    newTarget();
    container.innerHTML = `
      <div class="game">
        <div class="game-hud">
          <div class="hud-item"><span class="muted">Score</span><b data-score>0</b></div>
          <div class="hud-timer"><div class="hud-timer-bar" data-bar></div></div>
          <div class="hud-item"><span class="muted">Time</span><b data-time>${seconds}</b></div>
        </div>
        <div class="game-target">Make <b data-target>${target}</b></div>
        <div data-bulbs></div>
      </div>`;
    const bulbsBox = container.querySelector("[data-bulbs]");
    const mount = () => {
      const row = bulbRow({ size, showLabels: true, interactive: true, onChange: (v) => {
        if (v === target) {
          score += 1;
          play("point");
          container.querySelector("[data-score]").textContent = score;
          const t = container.querySelector(".game-target");
          t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop");
          newTarget();
          container.querySelector("[data-target]").textContent = target;
          setTimeout(() => { bulbsBox.innerHTML = ""; mount(); }, 120);
        }
      } });
      bulbsBox.appendChild(row.el);
    };
    mount();
    const bar = container.querySelector("[data-bar]");
    timer = setInterval(() => {
      timeLeft -= 1;
      container.querySelector("[data-time]").textContent = timeLeft;
      bar.style.width = `${(timeLeft / seconds) * 100}%`;
      if (timeLeft <= 10) bar.classList.add("hurry");
      if (timeLeft <= 0) finish();
    }, 1000);
  }

  function finish() {
    clearInterval(timer);
    play("win");
    onDone(score);
  }

  // Lets the app stop the timer if Auryn leaves the lesson.
  return () => clearInterval(timer);
}

