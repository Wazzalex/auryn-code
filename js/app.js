import { CONFIG } from "./config.js";
import { CHAPTERS, findLesson } from "../content/curriculum.js";
import * as S from "./state.js";
import * as GH from "./github-sync.js";
import { bulbRow } from "./bulbs.js";
import { play, confetti, soundOn, toggleSound } from "./fx.js";
import { binaryBlitz } from "./games/binary-blitz.js";
import { codeBreaker } from "./games/code-breaker.js";
import { codeTable, codeLines } from "./codes.js";

const GAMES = { "binary-blitz": binaryBlitz, "code-breaker": codeBreaker };
const app = document.getElementById("app");
const topbar = document.getElementById("topbar");
let cleanup = null; // stops timers when leaving a screen

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

const PRAISE = ["Awesome!", "Great job!", "You got it!", "Brilliant!", "Super!", "Nailed it!", "Correct!", "Fantastic!"];
const ENCOURAGE = ["Not quite. Try again! 💪", "Almost! Have another go.", "Oops! Try once more."];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ───────────────────────────────────────── Top bar
function renderTopbar() {
  const p = S.getProgress();
  const lv = S.levelInfo();
  const streak = S.displayedStreak();
  topbar.innerHTML = `
    <a href="#/" class="brand"><span class="brand-logo">&lt;/&gt;</span><span>Auryn<b>Code</b></span></a>
    <div class="stats">
      <div class="chip ${streak ? "fire" : ""}" title="Days in a row">🔥 <b>${streak}</b></div>
      <div class="chip" title="XP">⭐ <b>${p.xp}</b></div>
      <a href="#/badges" class="chip" title="Badges">🏅 <b>${Object.keys(p.badges).length}</b></a>
      <div class="chip level" title="Level ${lv.level}: ${lv.into}/${lv.per} XP">
        <span class="ring" style="--pct:${lv.pct}"><span>${lv.level}</span></span>
      </div>
    </div>
    <nav class="nav">
      <a href="#/history" title="My history">📜</a>
      <button data-sound title="Sound">${soundOn() ? "🔊" : "🔇"}</button>
      <a href="#/parent" title="For grown-ups">⚙️</a>
    </nav>`;
  topbar.querySelector("[data-sound]").onclick = () => { toggleSound(); renderTopbar(); play("click"); };
}

// ───────────────────────────────────────── Toasts
function toast(html, kind = "") {
  let box = document.getElementById("toasts");
  if (!box) { box = h(`<div id="toasts"></div>`); document.body.appendChild(box); }
  const t = h(`<div class="toast ${kind}">${html}</div>`);
  box.appendChild(t);
  setTimeout(() => t.classList.add("out"), 3500);
  setTimeout(() => t.remove(), 4000);
}
function announceBadges(badges) {
  badges.forEach((b, i) => setTimeout(() => {
    play("badge");
    toast(`<span class="toast-emoji">${b.emoji}</span><div><small>New badge!</small><b>${b.name}</b></div>`, "badge");
  }, 400 + i * 900));
}
function announceLevel(level) {
  if (!level) return;
  setTimeout(() => {
    play("win");
    toast(`<span class="toast-emoji">🚀</span><div><small>Level up!</small><b>Level ${level}: ${S.levelTitle(level)}</b></div>`, "level");
  }, 300);
}

// ───────────────────────────────────────── Home
function renderHome() {
  const p = S.getProgress();
  const lv = S.levelInfo();
  const nextId = S.nextLessonId();
  const next = nextId && findLesson(nextId);
  const isNew = p.xp === 0;

  const view = h(`
    <div class="home">
      <section class="hero card">
        <div class="hero-bot">🤖</div>
        <div class="hero-text">
          <h1>${isNew ? `Welcome, ${esc(CONFIG.learnerName)}!` : `Hi ${esc(CONFIG.learnerName)}! 👋`}</h1>
          <p class="muted">${isNew ? "I'm Bit, your coding buddy. Let's learn how computers think!" : `Level ${lv.level} · ${S.levelTitle(lv.level)}`}</p>
          <div class="xpbar"><div style="width:${lv.pct}%"></div></div>
          <p class="tiny muted">${lv.into} / ${lv.per} XP to level ${lv.level + 1}</p>
        </div>
        ${next ? `<a class="btn primary big" href="#/lesson/${next.lesson.id}">${isNew ? "Start" : "Continue"} ▶</a>` : `<span class="pill">All lessons done! 🎉</span>`}
      </section>
      ${next ? `<p class="up-next muted">Up next: <b>${next.lesson.emoji} ${esc(next.lesson.title)}</b> · ${esc(next.lesson.goal)}</p>` : ""}
      <div class="chapters"></div>
    </div>`);

  const list = view.querySelector(".chapters");
  for (const c of CHAPTERS) {
    const stats = S.chapterStats(c);
    const card = h(`
      <section class="chapter card ${c.comingSoon ? "soon" : ""}" style="--accent:${c.color}">
        <header>
          <div class="chapter-emoji">${c.emoji}</div>
          <div>
            <div class="tiny muted">CHAPTER ${c.number}</div>
            <h2>${esc(c.title)}</h2>
            <p class="muted">${esc(c.subtitle)}</p>
          </div>
          ${c.comingSoon ? `<span class="pill">🔒 Coming soon</span>` : `<span class="pill">⭐ ${stats.stars}/${stats.maxStars}</span>`}
        </header>
        ${c.lessons ? `<div class="path"></div>` : ""}
      </section>`);
    if (c.lessons) {
      const path = card.querySelector(".path");
      c.lessons.forEach((l, i) => {
        const done = p.lessons[l.id]?.completed;
        const unlocked = S.isLessonUnlocked(l.id);
        const current = l.id === nextId;
        const stars = p.lessons[l.id]?.bestStars || 0;
        const node = h(`
          <a class="node ${done ? "done" : ""} ${unlocked ? "" : "locked"} ${current ? "current" : ""}"
             ${unlocked ? `href="#/lesson/${l.id}"` : ""} style="--i:${i}">
            <span class="node-circle">${unlocked ? l.emoji : "🔒"}</span>
            <span class="node-title">${esc(l.title)}</span>
            <span class="node-stars">${[1, 2, 3].map((s) => `<i class="${s <= stars ? "lit" : ""}">★</i>`).join("")}</span>
          </a>`);
        path.appendChild(node);
      });
    }
    list.appendChild(card);
  }
  app.replaceChildren(view);
}

// ───────────────────────────────────────── Lesson player
function renderLesson(lessonId) {
  const found = findLesson(lessonId);
  if (!found) return (location.hash = "#/");
  if (!S.isLessonUnlocked(lessonId)) return (location.hash = "#/");
  const { chapter, lesson } = found;
  const exercises = lesson.exercises;
  const run = { index: 0, mistakes: 0, xp: 0, startedAt: Date.now() };

  const view = h(`
    <div class="player" style="--accent:${chapter.color}">
      <div class="player-top">
        <a href="#/" class="icon-btn" title="Quit">✕</a>
        <div class="progress"><div class="progress-fill"></div></div>
        <div class="combo" hidden></div>
      </div>
      <div class="stage"></div>
      <div class="feedback" hidden></div>
      <div class="actions"><button class="btn primary big" data-main disabled>Check</button></div>
    </div>`);
  app.replaceChildren(view);

  const stage = view.querySelector(".stage");
  const feedback = view.querySelector(".feedback");
  const mainBtn = view.querySelector("[data-main]");
  const fill = view.querySelector(".progress-fill");
  const combo = view.querySelector(".combo");

  function updateTop() {
    fill.style.width = `${(run.index / exercises.length) * 100}%`;
    const c = S.getProgress().combo;
    combo.hidden = c < 3;
    combo.textContent = `⚡ ${c} in a row`;
  }

  function setMain(label, enabled, handler) {
    mainBtn.textContent = label;
    mainBtn.disabled = !enabled;
    mainBtn.onclick = handler;
  }

  function showFeedback(kind, title, body, xp) {
    feedback.className = `feedback ${kind}`;
    feedback.innerHTML = `
      <div class="fb-icon">${kind === "good" ? "✅" : kind === "bad" ? "💡" : "🤔"}</div>
      <div class="fb-text"><b>${title}</b>${body ? `<p>${body}</p>` : ""}</div>
      ${xp ? `<div class="fb-xp">+${xp} XP</div>` : ""}`;
    feedback.hidden = false;
  }
  const hideFeedback = () => { feedback.hidden = true; };

  function next() {
    play("click");
    run.index += 1;
    if (run.index >= exercises.length) return finish();
    show();
  }

  function finish() {
    cleanup?.();
    const summary = S.completeLesson({
      chapterId: chapter.id, lessonId: lesson.id, lessonTitle: lesson.title,
      mistakes: run.mistakes, earnedXp: run.xp, startedAt: run.startedAt,
    });
    GH.markUnsaved();
    renderResults({ chapter, lesson, summary });
  }

  // Records an answer and shows the right/wrong panel. Returns true when the exercise is over.
  function answer(ex, correct, tries, detail) {
    const ok = correct;
    const xp = ok ? (tries === 1 ? CONFIG.xp.firstTry : CONFIG.xp.secondTry) : 0;
    if (!ok && tries === 1) {
      // First mistake: let Auryn try again.
      run.mistakes += 1;
      play("wrong");
      S.getProgress().combo = 0;
      updateTop();
      return false;
    }
    if (!ok) run.mistakes += 1;
    const res = S.recordAnswer({ lessonId: lesson.id, index: run.index, type: ex.type, correct: ok, tries, xp, detail });
    GH.markUnsaved();
    run.xp += xp;
    renderTopbar();
    updateTop();
    if (ok) { play("correct"); showFeedback("good", pick(PRAISE), ex.explain, xp); }
    else { play("wrong"); showFeedback("bad", "Here's the answer:", ex.explain); }
    announceBadges(res.newBadges);
    announceLevel(res.levelUp);
    setMain("Continue", true, next);
    return true;
  }

  function show() {
    cleanup?.(); cleanup = null;
    hideFeedback();
    updateTop();
    const ex = exercises[run.index];
    stage.innerHTML = "";
    stage.classList.remove("enter"); void stage.offsetWidth; stage.classList.add("enter");
    const renderer = RENDERERS[ex.type];
    if (!renderer) { stage.textContent = `Unknown exercise type: ${ex.type}`; setMain("Continue", true, next); return; }
    renderer(ex, { stage, setMain, answer: (...a) => answer(ex, ...a), showFeedback, hideFeedback, next, lesson, run });
  }

  show();
}

// Optional pictures under a question: bulbs, lines of code, a letter table.
function addVisuals(card, ex) {
  if (ex.bits) card.appendChild(bulbRow({ bits: ex.bits, showLabels: ex.showLabels ?? true }).el);
  if (ex.code) card.appendChild(codeLines(ex.code));
  if (ex.table) card.appendChild(codeTable({ table: ex.table, shift: ex.shift }));
}

// Each exercise type has a renderer.
const RENDERERS = {
  lesson(ex, { stage, setMain, next }) {
    stage.append(h(`
      <div class="card ex ex-lesson">
        <div class="bot-say"><span class="bot">🤖</span><h2>${ex.title}</h2></div>
        <div class="text">${ex.text}</div>
      </div>`));
    const card = stage.querySelector(".card");
    addVisuals(card, ex);
    if (ex.caption) card.appendChild(h(`<p class="caption muted">${ex.caption}</p>`));
    setMain("Got it!", true, next);
  },

  funfact(ex, { stage, setMain, next }) {
    stage.append(h(`
      <div class="card ex ex-fact">
        <div class="fact-badge">🌟 Fun fact</div>
        <div class="text">${ex.text}</div>
      </div>`));
    const newly = S.recordView("funfact");
    announceBadges(newly);
    setMain("Cool! 😎", true, next);
  },

  video(ex, { stage, setMain, next }) {
    const watch = `https://www.youtube.com/watch?v=${ex.youtubeId}`;
    stage.append(h(`
      <div class="card ex ex-video">
        <div class="fact-badge">🎬 Video time</div>
        <h2>${esc(ex.title)}</h2>
        <p class="muted">${ex.intro || ""}</p>
        <div class="video">
          <iframe src="https://www.youtube-nocookie.com/embed/${ex.youtubeId}?rel=0&modestbranding=1&cc_load_policy=1"
            title="${esc(ex.title)}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowfullscreen loading="lazy"></iframe>
        </div>
        <p class="tiny muted">Video by ${esc(ex.channel || "YouTube")} · <a href="${watch}" target="_blank" rel="noopener">Open on YouTube</a></p>
      </div>`));
    setMain("I watched it!", true, () => {
      announceBadges(S.recordView("video"));
      next();
    });
  },

  choice(ex, { stage, setMain, answer, showFeedback, hideFeedback }) {
    const card = h(`<div class="card ex ex-choice"><h2 class="q">${ex.question}</h2></div>`);
    addVisuals(card, ex);
    const order = ex.shuffle === false ? ex.options.map((_, i) => i) : shuffle(ex.options.map((_, i) => i));
    const opts = h(`<div class="options ${ex.options.length > 3 ? "grid" : ""}"></div>`);
    let chosen = null;
    let tries = 0;
    order.forEach((i, k) => {
      const b = h(`<button class="option"><span class="key">${"ABCD"[k]}</span><span>${esc(ex.options[i])}</span></button>`);
      b.onclick = () => {
        play("click");
        opts.querySelectorAll(".option").forEach((o) => o.classList.remove("selected"));
        b.classList.add("selected");
        chosen = { i, b };
        hideFeedback();
        setMain("Check", true, check);
      };
      opts.appendChild(b);
    });
    card.appendChild(opts);
    stage.append(card);
    setMain("Check", false);

    function check() {
      tries += 1;
      const correct = chosen.i === ex.answer;
      const done = answer(correct, tries, { picked: ex.options[chosen.i] });
      if (correct) {
        chosen.b.classList.add("right");
      } else {
        chosen.b.classList.add("wrong");
        chosen.b.disabled = true;
        if (!done) {
          showFeedback("try", pick(ENCOURAGE), ex.hint || "Read the question again and pick another answer.");
          setMain("Check", false);
          chosen = null;
          return;
        }
        // Show the right answer.
        opts.querySelectorAll(".option").forEach((o, k) => { if (order[k] === ex.answer) o.classList.add("right"); });
      }
      opts.querySelectorAll(".option").forEach((o) => (o.disabled = true));
    }
  },

  number(ex, { stage, setMain, answer, showFeedback, hideFeedback }) {
    const card = h(`<div class="card ex ex-number"><h2 class="q">${ex.question}</h2></div>`);
    addVisuals(card, ex);
    const form = h(`
      <form class="number-form" autocomplete="off">
        <input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="?" aria-label="Your answer">
      </form>`);
    const input = form.querySelector("input");
    card.appendChild(form);
    card.appendChild(numberPad(input, () => onInput()));
    stage.append(card);
    let tries = 0;
    const onInput = () => {
      input.value = input.value.replace(/\D/g, "");
      hideFeedback();
      input.classList.remove("wrong");
      setMain("Check", input.value !== "", check);
    };
    input.addEventListener("input", onInput);
    form.addEventListener("submit", (e) => { e.preventDefault(); if (input.value) check(); });
    setMain("Check", false);
    setTimeout(() => { if (matchMedia("(pointer: fine)").matches) input.focus(); }, 50);

    function check() {
      if (input.disabled) return;
      tries += 1;
      const val = parseInt(input.value, 10);
      const correct = val === ex.answer;
      const done = answer(correct, tries, { typed: val });
      if (correct) { input.classList.add("right"); input.disabled = true; return; }
      input.classList.add("wrong");
      if (!done) {
        const hint = ex.hint || (ex.bits && ex.showLabels !== false
          ? "Add the numbers under the bulbs that are ON."
          : ex.bits ? "From the right, the bulbs are worth 1, 2, 4, 8, 16… Add the ones that are ON." : "Try again!");
        showFeedback("try", pick(ENCOURAGE), hint);
        setMain("Check", false);
        input.select();
        return;
      }
      input.value = ex.answer;
      input.classList.remove("wrong");
      input.classList.add("right");
      input.disabled = true;
      card.querySelector(".numpad")?.remove();
    }
  },

  // Type a word or a letter. Spaces and small/big letters don't matter.
  text(ex, { stage, setMain, answer, showFeedback, hideFeedback }) {
    const card = h(`<div class="card ex ex-text"><h2 class="q">${ex.question}</h2></div>`);
    addVisuals(card, ex);
    const norm = (v) => String(v).toUpperCase().replace(/[^A-Z0-9]/g, "");
    const form = h(`
      <form class="number-form text-form" autocomplete="off">
        <input type="text" autocapitalize="characters" autocorrect="off" spellcheck="false"
          maxlength="${Math.max(12, ex.answer.length + 6)}" placeholder="?" aria-label="Your answer">
      </form>`);
    const input = form.querySelector("input");
    card.appendChild(form);
    stage.append(card);
    let tries = 0;
    input.addEventListener("input", () => {
      input.value = input.value.toUpperCase();
      hideFeedback();
      input.classList.remove("wrong");
      setMain("Check", norm(input.value) !== "", check);
    });
    form.addEventListener("submit", (e) => { e.preventDefault(); if (norm(input.value)) check(); });
    setMain("Check", false);
    setTimeout(() => { if (matchMedia("(pointer: fine)").matches) input.focus(); }, 50);

    function check() {
      if (input.disabled) return;
      tries += 1;
      const typed = norm(input.value);
      const correct = typed === norm(ex.answer);
      const done = answer(correct, tries, { typed });
      if (correct) { input.classList.add("right"); input.disabled = true; return; }
      input.classList.add("wrong");
      if (!done) {
        showFeedback("try", pick(ENCOURAGE), ex.hint || (ex.table ? "Use the table to find each letter, one by one." : "Try again, one letter at a time!"));
        setMain("Check", false);
        input.select();
        return;
      }
      input.value = ex.answer;
      input.classList.remove("wrong");
      input.classList.add("right");
      input.disabled = true;
    }
  },

  bits(ex, { stage, setMain, answer, showFeedback, hideFeedback }) {
    const card = h(`<div class="card ex ex-bits">
      <h2 class="q">${ex.question}</h2>
      <div class="target">Target: <b>${ex.target}</b></div>
    </div>`);
    const showLabels = ex.showLabels ?? true;
    let row = bulbRow({ size: ex.size, showLabels, interactive: true, showTotal: showLabels, onChange: () => { hideFeedback(); setMain("Check", true, check); } });
    card.appendChild(row.el);
    card.appendChild(h(`<p class="caption muted">Tap a bulb to switch it ON or OFF.</p>`));
    stage.append(card);
    setMain("Check", true, check);
    let tries = 0;

    function check() {
      tries += 1;
      const v = row.value();
      const correct = v === ex.target;
      const done = answer(correct, tries, { made: row.binary() });
      if (correct) { row.lock(); row.el.classList.add("right"); return; }
      if (!done) {
        showFeedback("try", pick(ENCOURAGE), ex.hint || `Your bulbs make <b>${v}</b>. You need <b>${ex.target}</b>. ${v < ex.target ? "Go bigger! ⬆️" : "Too big! ⬇️"}`);
        setMain("Check", false);
        return;
      }
      // Show the correct bulbs.
      const correctBits = ex.target.toString(2).padStart(ex.size, "0");
      const fixed = bulbRow({ bits: correctBits, showLabels: true, showTotal: true });
      fixed.el.classList.add("right");
      row.el.replaceWith(fixed.el);
    }
  },

  game(ex, { stage, setMain, showFeedback, next, lesson, run }) {
    const fn = GAMES[ex.game];
    const box = h(`<div class="card ex ex-game"></div>`);
    stage.append(box);
    setMain("Skip game", true, () => done(0));
    const best = S.getProgress().games[ex.game]?.best || 0;
    cleanup = fn(box, { ...ex, best, onStart: () => setMain("Playing… ⚡", false) }, done);
    let finished = false;

    function done(score) {
      if (finished) return;
      finished = true;
      cleanup?.(); cleanup = null;
      const r = S.recordGame(ex.game, score);
      const xp = Math.min(score * 2, 40);
      box.innerHTML = `
        <div class="game-over">
          <div class="game-emoji">${score >= 10 ? "🏆" : score >= 5 ? "🎉" : "👍"}</div>
          <h2>You scored ${score}!</h2>
          <p class="muted">${r.isBest ? "New personal best! 🥳" : `Your best: ${r.best}`}</p>
        </div>`;
      if (score > 0) confetti(60);
      const res = S.recordAnswer({ lessonId: lesson.id, index: run.index, type: "game", correct: true, tries: 1, xp, detail: { game: ex.game, score } });
      GH.markUnsaved();
      renderTopbar();
      showFeedback("good", score >= 10 ? "Lightning fast! ⚡" : "Well played!", ex.doneText || "Every number you made was binary practice.", xp);
      announceBadges([...r.newBadges, ...res.newBadges]);
      announceLevel(res.levelUp);
      setMain("Continue", true, next);
    }
  },
};

function numberPad(input, onInput) {
  const pad = h(`<div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join("")}</div>`);
  pad.addEventListener("click", (e) => {
    const k = e.target.closest("button")?.dataset.k;
    if (k === undefined || input.disabled) return;
    play("click");
    if (k === "⌫") input.value = input.value.slice(0, -1);
    else if (input.value.length < 6) input.value += k;
    onInput();
  });
  return pad;
}

// ───────────────────────────────────────── Results
function renderResults({ chapter, lesson, summary }) {
  const nextId = S.nextLessonId();
  const next = nextId && findLesson(nextId);
  const goNext = next && next.lesson.id !== lesson.id ? next : null;
  const view = h(`
    <div class="results card" style="--accent:${chapter.color}">
      <div class="results-emoji">${summary.stars === 3 ? "🏆" : summary.stars === 2 ? "🎉" : "👍"}</div>
      <h1>Lesson complete!</h1>
      <p class="muted">${lesson.emoji} ${esc(lesson.title)}</p>
      <div class="big-stars">${[1, 2, 3].map((s) => `<span class="${s <= summary.stars ? "lit" : ""}" style="--d:${s}">★</span>`).join("")}</div>
      <div class="result-stats">
        <div><b>+${summary.totalXp}</b><span>XP</span></div>
        <div><b>${S.getProgress().lessons[lesson.id].mistakes}</b><span>mistakes</span></div>
        <div><b>${Math.max(1, Math.round(summary.durationSec / 60))}</b><span>min</span></div>
      </div>
      ${summary.stars < 3 ? `<p class="tiny muted">Play again with no mistakes to get 3 stars!</p>` : `<p class="tiny muted">Perfect! No mistakes! 💎</p>`}
      <p class="sync tiny muted" data-sync></p>
      <div class="row">
        <a class="btn ghost" href="#/">Home</a>
        ${goNext ? `<a class="btn primary big" href="#/lesson/${goNext.lesson.id}">Next: ${esc(goNext.lesson.title)} ▶</a>` : ""}
      </div>
    </div>`);
  app.replaceChildren(view);
  renderTopbar();
  play("win");
  confetti(summary.stars === 3 ? 180 : 100);
  announceBadges(summary.newBadges);
  announceLevel(summary.levelUp);

  const syncEl = view.querySelector("[data-sync]");
  if (GH.hasToken()) {
    syncEl.textContent = "Saving to GitHub…";
    const msg = `${CONFIG.learnerName} finished "${lesson.title}" ${"⭐".repeat(summary.stars)} (+${summary.totalXp} XP)`;
    GH.tryPush(msg).then((r) => {
      syncEl.textContent = r.ok ? "✓ Saved to GitHub" : "Could not save to GitHub (a grown-up can check ⚙️).";
    });
  }
}

// ───────────────────────────────────────── Badges
function renderBadges() {
  const p = S.getProgress();
  const view = h(`
    <div class="page">
      <h1>🏅 Badges</h1>
      <p class="muted">${Object.keys(p.badges).length} of ${S.BADGES.length} collected</p>
      <div class="badges"></div>
    </div>`);
  const grid = view.querySelector(".badges");
  for (const b of S.BADGES) {
    const got = p.badges[b.id];
    grid.appendChild(h(`
      <div class="badge card ${got ? "got" : ""}">
        <div class="badge-emoji">${got ? b.emoji : "🔒"}</div>
        <b>${esc(b.name)}</b>
        <p class="tiny muted">${esc(b.desc)}</p>
        ${got ? `<p class="tiny">${new Date(got).toLocaleDateString("en-GB")}</p>` : ""}
      </div>`));
  }
  app.replaceChildren(view);
}

// ───────────────────────────────────────── History
function renderHistory() {
  const p = S.getProgress();
  const lv = S.levelInfo();
  const pct = p.counters.answers ? Math.round((p.counters.correct / p.counters.answers) * 100) : 0;
  const status = GH.getStatus();
  const sessions = [...p.sessions].reverse();
  const view = h(`
    <div class="page">
      <h1>📜 My history</h1>
      <div class="stat-grid">
        <div class="card stat"><b>${lv.level}</b><span>Level</span></div>
        <div class="card stat"><b>${p.xp}</b><span>XP</span></div>
        <div class="card stat"><b>${p.streak.best}</b><span>Best streak</span></div>
        <div class="card stat"><b>${pct}%</b><span>Right answers</span></div>
        <div class="card stat"><b>${p.bestCombo}</b><span>Best combo</span></div>
        <div class="card stat"><b>${p.sessions.length}</b><span>Lessons played</span></div>
      </div>
      <h2>Sessions</h2>
      ${sessions.length ? `<div class="sessions card">${sessions.map((s) => `
        <div class="session">
          <span class="s-date">${new Date(s.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · ${new Date(s.date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
          <span class="s-title">${esc(s.title)}</span>
          <span class="s-stars">${"⭐".repeat(s.stars)}</span>
          <span class="s-xp">+${s.xp} XP</span>
        </div>`).join("")}</div>` : `<p class="muted">No lessons finished yet. <a href="#/">Start one!</a></p>`}
      <p class="tiny muted sync-line">
        ${GH.hasToken()
          ? (status.lastPushAt ? `Saved to GitHub on ${new Date(status.lastPushAt).toLocaleString("en-GB")}.` : "GitHub saving is on.")
          : "Saved on this device only."}
        <a href="${GH.historyUrl}" target="_blank" rel="noopener">See the history on GitHub</a>
      </p>
    </div>`);
  app.replaceChildren(view);
}

// ───────────────────────────────────────── Parent panel
function renderParent() {
  const status = GH.getStatus();
  const view = h(`
    <div class="page parent">
      <h1>⚙️ For grown-ups</h1>
      <section class="card">
        <h2>Save the history to GitHub</h2>
        <p class="muted">Progress is saved in this browser. To also save it in the repository
          (<a href="${GH.repoUrl}" target="_blank" rel="noopener">${CONFIG.github.owner}/${CONFIG.github.repo}</a>),
          paste a GitHub <b>fine-grained token</b> with access to <b>only this repository</b> and the permission
          <b>Contents: Read and write</b>. It stays in this browser and is never put in the code or the history.</p>
        <ol class="tiny muted">
          <li>Open <a href="${GH.tokenHelpUrl}" target="_blank" rel="noopener">GitHub → New fine-grained token</a>.</li>
          <li>Repository access: <i>Only select repositories</i> → <b>${CONFIG.github.repo}</b>.</li>
          <li>Permissions → Repository → <b>Contents: Read and write</b>. Generate, then paste it below.</li>
        </ol>
        <div class="row">
          <input type="password" data-token placeholder="github_pat_…" value="${GH.hasToken() ? "••••••••••••" : ""}">
          <button class="btn primary" data-save-token>Save token</button>
          ${GH.hasToken() ? `<button class="btn ghost" data-clear-token>Remove</button>` : ""}
        </div>
        <p class="tiny" data-token-msg>${GH.hasToken()
          ? "✓ Automatic saving is ON on this device: after each lesson, 20 seconds after the last answer, and when the site is closed."
          : "No token yet: history is saved on this device only."}</p>
        <div class="row">
          <button class="btn" data-push ${GH.hasToken() ? "" : "disabled"}>Save to GitHub now</button>
          <button class="btn ghost" data-pull>Load from GitHub</button>
        </div>
        <p class="tiny muted" data-sync-msg>
          ${status.lastPushAt ? `Last save: ${new Date(status.lastPushAt).toLocaleString("en-GB")}.` : ""}
          ${GH.hasToken() && GH.hasUnsaved() ? "Some progress is waiting to be saved." : ""}
          ${status.lastError ? `<br>Last error: ${esc(status.lastError)}` : ""}
        </p>
        <p class="tiny"><a href="${GH.historyUrl}" target="_blank" rel="noopener">Open the readable summary on GitHub</a></p>
      </section>
      <section class="card">
        <h2>Backup</h2>
        <div class="row">
          <button class="btn" data-export>Download history (JSON)</button>
          <label class="btn ghost">Import JSON<input type="file" accept="application/json" data-import hidden></label>
        </div>
      </section>
      <section class="card danger">
        <h2>Reset</h2>
        <p class="muted tiny">Deletes the progress on this device (not on GitHub).</p>
        <button class="btn danger" data-reset>Reset progress</button>
      </section>
    </div>`);
  app.replaceChildren(view);

  const $ = (s) => view.querySelector(s);
  const tokenMsg = $("[data-token-msg]");
  const syncMsg = $("[data-sync-msg]");

  $("[data-save-token]").onclick = async () => {
    const val = $("[data-token]").value.trim();
    if (!val || val.startsWith("•")) return;
    GH.setToken(val);
    tokenMsg.textContent = "Checking the token…";
    try {
      await GH.testToken();
      tokenMsg.textContent = "✓ Token works! Saving the history now…";
      GH.markUnsaved();
      const r = await GH.flushUnsaved(`Connect GitHub saving for ${CONFIG.learnerName}`);
      tokenMsg.textContent = r.ok ? "✓ Token works and the history is saved on GitHub." : `Token works, but the first save failed: ${r.error}`;
      setTimeout(renderParent, 2000);
    } catch (e) {
      GH.clearToken();
      tokenMsg.textContent = `✗ This token did not work: ${e.message}`;
    }
  };
  $("[data-clear-token]")?.addEventListener("click", () => { GH.clearToken(); renderParent(); });
  $("[data-push]").onclick = async () => {
    syncMsg.textContent = "Saving…";
    try { await GH.pushProgress(`Update ${CONFIG.learnerName}'s progress (manual save)`); syncMsg.textContent = "✓ Saved to GitHub."; }
    catch (e) { syncMsg.textContent = `✗ ${e.message}`; }
  };
  $("[data-pull]").onclick = async () => {
    syncMsg.textContent = "Loading…";
    try {
      const remote = await GH.loadRemote();
      if (!remote) { syncMsg.textContent = "There is no history on GitHub yet."; return; }
      S.replaceProgress(remote);
      renderTopbar();
      syncMsg.textContent = `✓ Loaded (${remote.xp} XP, updated ${new Date(remote.updatedAt).toLocaleString("en-GB")}).`;
    } catch (e) { syncMsg.textContent = `✗ ${e.message}`; }
  };
  $("[data-export]").onclick = () => {
    const blob = new Blob([JSON.stringify(S.getProgress(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `auryn-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  $("[data-import]").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { S.replaceProgress(JSON.parse(await file.text())); renderTopbar(); toast("✓ History imported"); }
    catch { toast("✗ This file is not a valid history"); }
  };
  const reset = $("[data-reset]");
  reset.onclick = () => {
    if (reset.dataset.armed) { S.resetProgress(); renderTopbar(); toast("Progress reset"); renderParent(); return; }
    reset.dataset.armed = "1";
    reset.textContent = "Click again to confirm";
    setTimeout(() => { delete reset.dataset.armed; reset.textContent = "Reset progress"; }, 4000);
  };
}

// ───────────────────────────────────────── Router
function route() {
  cleanup?.(); cleanup = null;
  window.scrollTo(0, 0);
  const [, page, arg] = (location.hash || "#/").split("/");
  document.body.dataset.page = page || "home";
  renderTopbar();
  if (page === "lesson" && arg) return renderLesson(arg);
  if (page === "badges") return renderBadges();
  if (page === "history") return renderHistory();
  if (page === "parent") return renderParent();
  renderHome();
}

window.addEventListener("hashchange", route);
route();

// Pick up the history saved on GitHub (for example from another device),
// unless this device has progress that was not saved yet: then save it.
(GH.hasUnsaved() && GH.hasToken() ? GH.flushUnsaved() : GH.syncOnStart()
  .then((r) => {
    if (r === "loaded") { toast("✓ Progress loaded from GitHub"); renderTopbar(); if (document.body.dataset.page !== "lesson") route(); }
    // A token is set but nothing is on GitHub yet (or this device is newer): save now.
    if ((r === "none" || r === "kept") && GH.hasToken()) { GH.markUnsaved(); return GH.flushUnsaved("Auto-save: " + CONFIG.learnerName + "'s progress"); }
  }))
  .catch((e) => console.info("GitHub history not loaded:", e.message));

// Save right away when the tab is hidden or closed.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") GH.flushUnsaved();
});
