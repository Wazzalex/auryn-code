// Code Breaker: a letter is hidden in 5 bulbs (A = 1 … Z = 26). Tap the right letter, fast!
import { bulbRow } from "../bulbs.js";
import { play } from "../fx.js";
import { ALPHABET } from "../codes.js";

export function codeBreaker(container, { seconds = 60, best = 0, onStart }, onDone) {
  let score = 0;
  let secret = -1;
  let timeLeft = seconds;
  let timer = null;

  container.innerHTML = `
    <div class="game">
      <div class="game-intro">
        <div class="game-emoji">🔐</div>
        <h2>Code Breaker</h2>
        <p>Each letter has a number: A = 1, B = 2, C = 3…<br>
           Read the number in the bulbs, then tap the letter. Go fast!</p>
        <p class="muted">${seconds} seconds · Your best: <b>${best}</b></p>
        <button class="btn primary big" data-start>Start!</button>
      </div>
    </div>`;

  container.querySelector("[data-start]").addEventListener("click", start);

  function round() {
    let s;
    do { s = Math.floor(Math.random() * 26); } while (s === secret);
    secret = s;
    // Three wrong letters, close to the right one so it stays tricky.
    const choices = new Set([s]);
    while (choices.size < 4) {
      const d = 1 + Math.floor(Math.random() * 4);
      const c = s + (Math.random() < 0.5 ? -d : d);
      if (c >= 0 && c < 26) choices.add(c);
    }
    const order = [...choices].sort(() => Math.random() - 0.5);
    const bits = (s + 1).toString(2).padStart(5, "0");
    const box = container.querySelector("[data-round]");
    box.innerHTML = "";
    box.appendChild(bulbRow({ bits, showLabels: true }).el);
    const opts = document.createElement("div");
    opts.className = "options grid cb-options";
    order.forEach((c) => {
      const b = document.createElement("button");
      b.className = "option cb-letter";
      b.textContent = ALPHABET[c];
      b.addEventListener("click", () => {
        if (c === secret) {
          score += 1;
          play("point");
          container.querySelector("[data-score]").textContent = score;
          b.classList.add("right");
          setTimeout(round, 150);
        } else {
          play("wrong");
          b.classList.add("wrong");
          b.disabled = true;
        }
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
  }

  function start() {
    play("click");
    onStart?.();
    container.innerHTML = `
      <div class="game">
        <div class="game-hud">
          <div class="hud-item"><span class="muted">Score</span><b data-score>0</b></div>
          <div class="hud-timer"><div class="hud-timer-bar" data-bar></div></div>
          <div class="hud-item"><span class="muted">Time</span><b data-time>${seconds}</b></div>
        </div>
        <div class="game-target">Which letter is it?</div>
        <div data-round></div>
      </div>`;
    round();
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

  return () => clearInterval(timer);
}
