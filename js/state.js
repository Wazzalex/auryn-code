// Progress, XP, levels, streaks, badges and the learning history.
// Everything is kept in localStorage and can be synced to GitHub (see github-sync.js).
import { CONFIG } from "./config.js";
import { CHAPTERS, allLessons } from "../content/curriculum.js";

const STORAGE_KEY = "auryn-code-progress-v1";
const MAX_LOG = 3000;

export const BADGES = [
  { id: "first-bit", emoji: "✨", name: "First Bit", desc: "Answer your first question right." },
  { id: "switched-on", emoji: "🔌", name: "Switched On", desc: "Finish the lesson On and Off." },
  { id: "counter", emoji: "🔢", name: "Counter", desc: "Finish the lesson Counting with Bits." },
  { id: "byte-master", emoji: "📦", name: "Byte Master", desc: "Finish the lesson Bytes." },
  { id: "detective", emoji: "🕵️", name: "Detective", desc: "Finish the lesson Binary Detective." },
  { id: "binary-champion", emoji: "🏆", name: "Binary Champion", desc: "Finish Chapter 1: Binary." },
  { id: "letter-coder", emoji: "🔤", name: "Letter Coder", desc: "Finish the lesson Letters are Numbers." },
  { id: "ascii-expert", emoji: "💻", name: "ASCII Expert", desc: "Finish the lesson The Computer's Alphabet." },
  { id: "byte-writer", emoji: "✍️", name: "Byte Writer", desc: "Finish the lesson Letters in Binary." },
  { id: "caesar-spy", emoji: "🏛️", name: "Caesar's Spy", desc: "Finish the lesson Caesar's Secret." },
  { id: "code-breaker", emoji: "🔐", name: "Code Breaker", desc: "Finish Chapter 2: Secret Codes." },
  { id: "super-spy", emoji: "🕶️", name: "Super Spy", desc: "Score 10 or more in Code Breaker." },
  { id: "perfect", emoji: "💎", name: "Perfect!", desc: "Finish a lesson with no mistakes." },
  { id: "combo-10", emoji: "⚡", name: "Combo x10", desc: "10 right answers in a row." },
  { id: "speedy", emoji: "🏎️", name: "Speedy", desc: "Score 10 or more in Binary Blitz." },
  { id: "curious", emoji: "🧠", name: "Curious Mind", desc: "Read 5 fun facts." },
  { id: "movie-time", emoji: "🎬", name: "Movie Time", desc: "Watch a video." },
  { id: "streak-3", emoji: "🔥", name: "On Fire", desc: "Learn 3 days in a row." },
  { id: "streak-7", emoji: "🌋", name: "Unstoppable", desc: "Learn 7 days in a row." },
  { id: "level-5", emoji: "🚀", name: "Level 5", desc: "Reach level 5." },
];

const LESSON_BADGES = {
  "binary-1": "switched-on",
  "binary-2": "counter",
  "binary-3": "byte-master",
  "binary-4": "detective",
  "letters-1": "letter-coder",
  "letters-2": "ascii-expert",
  "letters-3": "byte-writer",
  "letters-4": "caesar-spy",
};
const CHAPTER_BADGES = { binary: "binary-champion", letters: "code-breaker" };

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysBetween(a, b) {
  return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
}

export function emptyProgress() {
  return {
    version: 1,
    learner: CONFIG.learnerName,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    xp: 0,
    combo: 0,
    bestCombo: 0,
    streak: { current: 0, best: 0, lastDay: null },
    lessons: {},     // lessonId -> { completed, stars, bestStars, plays, mistakes, firstCompletedAt, lastPlayedAt }
    badges: {},      // badgeId -> ISO date
    games: {},       // gameId -> { best, plays }
    counters: { funfacts: 0, videos: 0, answers: 0, correct: 0 },
    sessions: [],    // one entry per finished lesson
    log: [],         // one entry per answered exercise
  };
}

let progress = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...emptyProgress(), ...JSON.parse(raw) };
  } catch (e) {
    console.warn("Could not read progress", e);
  }
  return emptyProgress();
}

export function save() {
  progress.updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  listeners.forEach((fn) => fn(progress));
}

export function getProgress() {
  return progress;
}

export function replaceProgress(next) {
  progress = { ...emptyProgress(), ...next };
  save();
}

export function onChange(fn) {
  listeners.add(fn);
}

// ── Levels
export function levelInfo(xp = progress.xp) {
  const per = CONFIG.xp.perLevel;
  const level = Math.floor(xp / per) + 1;
  const into = xp % per;
  return { level, into, per, pct: Math.round((into / per) * 100) };
}

export const LEVEL_TITLES = [
  "Bit Beginner", "Switch Flipper", "Bulb Boss", "Number Ninja", "Byte Builder",
  "Code Cadet", "Logic Legend", "Algorithm Ace", "Program Pro", "Code Wizard",
];
export function levelTitle(level) {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
}

// ── Unlocking
export function isLessonUnlocked(lessonId) {
  const list = allLessons();
  const i = list.findIndex((x) => x.lesson.id === lessonId);
  if (i <= 0) return true;
  return !!progress.lessons[list[i - 1].lesson.id]?.completed;
}

export function nextLessonId() {
  const list = allLessons();
  const next = list.find((x) => !progress.lessons[x.lesson.id]?.completed);
  return next ? next.lesson.id : null;
}

// ── Daily streak (called when an answer is given)
function touchStreak() {
  const t = today();
  const s = progress.streak;
  if (s.lastDay === t) return;
  if (s.lastDay && daysBetween(s.lastDay, t) === 1) s.current += 1;
  else s.current = 1;
  s.lastDay = t;
  s.best = Math.max(s.best, s.current);
}

export function displayedStreak() {
  const s = progress.streak;
  if (!s.lastDay) return 0;
  return daysBetween(s.lastDay, today()) <= 1 ? s.current : 0;
}

// ── Badges
function award(id, newly) {
  if (progress.badges[id]) return;
  progress.badges[id] = new Date().toISOString();
  newly.push(BADGES.find((b) => b.id === id));
}

function checkGeneralBadges(newly) {
  if (progress.counters.correct >= 1) award("first-bit", newly);
  if (progress.bestCombo >= 10) award("combo-10", newly);
  if (progress.counters.funfacts >= 5) award("curious", newly);
  if (progress.counters.videos >= 1) award("movie-time", newly);
  if (progress.streak.best >= 3) award("streak-3", newly);
  if (progress.streak.best >= 7) award("streak-7", newly);
  if (levelInfo().level >= 5) award("level-5", newly);
  if ((progress.games["binary-blitz"]?.best || 0) >= 10) award("speedy", newly);
  if ((progress.games["code-breaker"]?.best || 0) >= 10) award("super-spy", newly);
}

// ── Events
// Record one answered exercise. Returns { xp, newBadges, levelUp }.
export function recordAnswer({ lessonId, index, type, correct, tries, xp, detail }) {
  const before = levelInfo().level;
  touchStreak();
  progress.counters.answers += 1;
  if (correct) progress.counters.correct += 1;
  if (correct && tries === 1) {
    progress.combo += 1;
    progress.bestCombo = Math.max(progress.bestCombo, progress.combo);
  } else if (!correct || tries > 1) {
    progress.combo = 0;
  }
  progress.xp += xp;
  progress.log.push({ t: new Date().toISOString(), lesson: lessonId, ex: index, type, correct, tries, xp, ...(detail ? { detail } : {}) });
  if (progress.log.length > MAX_LOG) progress.log.splice(0, progress.log.length - MAX_LOG);
  const newBadges = [];
  checkGeneralBadges(newBadges);
  save();
  return { xp, newBadges, levelUp: levelInfo().level > before ? levelInfo().level : null };
}

export function recordView(kind) {
  if (kind === "funfact") progress.counters.funfacts += 1;
  if (kind === "video") progress.counters.videos += 1;
  const newBadges = [];
  checkGeneralBadges(newBadges);
  save();
  return newBadges;
}

export function recordGame(gameId, score) {
  const g = (progress.games[gameId] ||= { best: 0, plays: 0 });
  g.plays += 1;
  const isBest = score > g.best;
  g.best = Math.max(g.best, score);
  const newBadges = [];
  checkGeneralBadges(newBadges);
  save();
  return { isBest, best: g.best, newBadges };
}

export function starsFor(mistakes) {
  if (mistakes === 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

// Called at the end of a lesson. Returns a summary for the results screen.
export function completeLesson({ chapterId, lessonId, lessonTitle, mistakes, earnedXp, startedAt }) {
  const before = levelInfo().level;
  const stars = starsFor(mistakes);
  let bonus = CONFIG.xp.lessonBonus + (mistakes === 0 ? CONFIG.xp.perfectBonus : 0);
  progress.xp += bonus;

  const l = (progress.lessons[lessonId] ||= { completed: false, bestStars: 0, plays: 0 });
  const firstTime = !l.completed;
  l.completed = true;
  l.plays += 1;
  l.stars = stars;
  l.bestStars = Math.max(l.bestStars || 0, stars);
  l.mistakes = mistakes;
  l.lastPlayedAt = new Date().toISOString();
  l.firstCompletedAt ||= l.lastPlayedAt;

  const durationSec = Math.round((Date.now() - startedAt) / 1000);
  progress.sessions.push({
    date: l.lastPlayedAt, chapter: chapterId, lesson: lessonId, title: lessonTitle,
    stars, mistakes, xp: earnedXp + bonus, durationSec, firstTime,
  });

  const newBadges = [];
  if (mistakes === 0) award("perfect", newBadges);
  if (LESSON_BADGES[lessonId]) award(LESSON_BADGES[lessonId], newBadges);
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  if (chapter?.lessons?.every((x) => progress.lessons[x.id]?.completed) && CHAPTER_BADGES[chapterId]) {
    award(CHAPTER_BADGES[chapterId], newBadges);
  }
  checkGeneralBadges(newBadges);
  save();
  return { stars, bonus, totalXp: earnedXp + bonus, newBadges, durationSec, firstTime, levelUp: levelInfo().level > before ? levelInfo().level : null };
}

export function chapterStats(chapter) {
  if (!chapter.lessons) return { done: 0, total: 0, stars: 0, maxStars: 0 };
  const done = chapter.lessons.filter((l) => progress.lessons[l.id]?.completed).length;
  const stars = chapter.lessons.reduce((s, l) => s + (progress.lessons[l.id]?.bestStars || 0), 0);
  return { done, total: chapter.lessons.length, stars, maxStars: chapter.lessons.length * 3 };
}

export function resetProgress() {
  progress = emptyProgress();
  save();
}
