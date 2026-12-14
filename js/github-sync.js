// Saves the learning history into the GitHub repository.
//
// Safety: there is NO secret in the code. A parent pastes a GitHub
// fine-grained token (access to this one repository, "Contents: read and write")
// in the Parent panel. It stays only in this browser's localStorage and is
// never written into the history file.
//
// Reading the history does not need a token (the repository is public).
import { CONFIG } from "./config.js";
import { getProgress, replaceProgress, BADGES, levelInfo, levelTitle } from "./state.js";
import { CHAPTERS } from "../content/curriculum.js";

const TOKEN_KEY = "auryn-code-github-token";
const STATUS_KEY = "auryn-code-sync-status";
const API = "https://api.github.com";
const { owner, repo, branch, historyPath } = CONFIG.github;
const summaryPath = historyPath.replace(/[^/]+$/, "SUMMARY.md");

export const getToken = () => localStorage.getItem(TOKEN_KEY) || "";
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t.trim());
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);
export const hasToken = () => !!getToken();

export function getStatus() {
  try { return JSON.parse(localStorage.getItem(STATUS_KEY)) || {}; } catch { return {}; }
}
function setStatus(patch) {
  localStorage.setItem(STATUS_KEY, JSON.stringify({ ...getStatus(), ...patch }));
}

function headers(withToken = true) {
  const h = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
  if (withToken && getToken()) h.Authorization = `Bearer ${getToken()}`;
  return h;
}

async function gh(path, options = {}) {
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...headers(), ...(options.headers || {}) } });
  if (!res.ok) {
    let msg = `${res.status}`;
    try { msg += ` ${(await res.json()).message}`; } catch {}
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

const fromBase64 = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), (c) => c.charCodeAt(0)));

// Checks that the token works and can write to the repository.
export async function testToken() {
  const info = await gh(`/repos/${owner}/${repo}`);
  if (!info.permissions?.push) throw new Error("This token cannot write to the repository.");
  return true;
}

// Reads the saved history from GitHub. Returns null if there is none yet.
export async function loadRemote() {
  try {
    const file = await gh(`/repos/${owner}/${repo}/contents/${historyPath}?ref=${branch}&t=${Date.now()}`);
    return JSON.parse(fromBase64(file.content));
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

// On start: if GitHub has a newer history (another device), use it.
export async function syncOnStart() {
  const local = getProgress();
  const remote = await loadRemote();
  if (!remote) return "none";
  const localEmpty = local.xp === 0 && Object.keys(local.lessons).length === 0;
  if (localEmpty || new Date(remote.updatedAt) > new Date(local.updatedAt)) {
    replaceProgress(remote);
    return "loaded";
  }
  return remote.updatedAt === local.updatedAt ? "same" : "kept";
}

function buildSummary(p) {
  const { level } = levelInfo(p.xp);
  const lines = [
    `# ${p.learner}'s coding journey`,
    "",
    `_Updated automatically by the site on ${new Date(p.updatedAt).toLocaleString("en-GB")}._`,
    "",
    `- **Level ${level}** (${levelTitle(level)}), **${p.xp} XP**`,
    `- Day streak: ${p.streak.current} (best ${p.streak.best})`,
    `- Answers: ${p.counters.correct} right out of ${p.counters.answers}`,
    `- Best combo: ${p.bestCombo}`,
    "",
    "## Lessons",
    "",
    "| Chapter | Lesson | Done | Best stars | Plays |",
    "|---|---|---|---|---|",
  ];
  for (const c of CHAPTERS) {
    for (const l of c.lessons || []) {
      const s = p.lessons[l.id];
      lines.push(`| ${c.number}. ${c.title} | ${l.title} | ${s?.completed ? "✅" : "—"} | ${"⭐".repeat(s?.bestStars || 0) || "—"} | ${s?.plays || 0} |`);
    }
  }
  lines.push("", "## Badges", "");
  const earned = BADGES.filter((b) => p.badges[b.id]);
  lines.push(earned.length ? earned.map((b) => `- ${b.emoji} **${b.name}** (${p.badges[b.id].slice(0, 10)})`).join("\n") : "_None yet._");
  lines.push("", "## Latest sessions", "", "| Date | Lesson | Stars | Mistakes | XP | Time |", "|---|---|---|---|---|---|");
  for (const s of p.sessions.slice(-20).reverse()) {
    lines.push(`| ${s.date.slice(0, 16).replace("T", " ")} | ${s.title} | ${"⭐".repeat(s.stars)} | ${s.mistakes} | +${s.xp} | ${Math.round(s.durationSec / 60)} min |`);
  }
  const wrong = p.log.filter((x) => !x.correct || x.tries > 1).slice(-15).reverse();
  if (wrong.length) {
    lines.push("", "## Recent tricky questions", "", "| Date | Lesson | Exercise | Tries |", "|---|---|---|---|");
    for (const w of wrong) lines.push(`| ${w.t.slice(0, 10)} | ${w.lesson} | #${w.ex + 1} (${w.type}) | ${w.correct ? w.tries : "shown"} |`);
  }
  lines.push("");
  return lines.join("\n");
}

const toBase64 = (text) => {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};

// Writes one file with the Contents API (works with a fine-grained token that has Contents: Read and write).
async function putFile(path, content, message) {
  const url = `/repos/${owner}/${repo}/contents/${path}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    let sha;
    try { sha = (await gh(`${url}?ref=${branch}&t=${Date.now()}`)).sha; } catch (e) { if (e.status !== 404) throw e; }
    try {
      return await gh(url, {
        method: "PUT",
        body: JSON.stringify({ message, content: toBase64(content), branch, ...(sha ? { sha } : {}) }),
      });
    } catch (e) {
      // 409/422: the file changed in between (another save). Read it again and retry.
      if ((e.status === 409 || e.status === 422) && attempt < 2) continue;
      throw e;
    }
  }
}

// Writes progress/auryn.json (full history) and progress/SUMMARY.md (readable summary).
export async function pushProgress(message = "Update Auryn's progress") {
  if (!hasToken()) throw new Error("No GitHub token set (see the Parent panel).");
  const p = getProgress();
  const res = await putFile(historyPath, JSON.stringify(p, null, 2) + "\n", message);
  await putFile(summaryPath, buildSummary(p), `${message} (summary)`);
  setStatus({ lastPushAt: new Date().toISOString(), lastError: null, lastCommit: res?.commit?.sha });
  return res?.commit;
}

// ── Automatic saving
// After each answer the history is marked "unsaved". It is pushed 20 seconds after
// the last answer, right away at the end of a lesson, when the tab is hidden,
// and on the next visit if a save failed (no internet, etc.).
const DIRTY_KEY = "auryn-code-unsaved";
const AUTO_DELAY_MS = 20000;
let autoTimer = null;
let pushing = null;

export const hasUnsaved = () => localStorage.getItem(DIRTY_KEY) === "1";

export function markUnsaved() {
  localStorage.setItem(DIRTY_KEY, "1");
  if (!hasToken()) return;
  clearTimeout(autoTimer);
  autoTimer = setTimeout(() => tryPush("Auto-save: " + getProgress().learner + "'s progress"), AUTO_DELAY_MS);
}

export function flushUnsaved(message) {
  if (!hasToken() || !hasUnsaved()) return Promise.resolve({ ok: true, skipped: true });
  return tryPush(message || "Auto-save: " + getProgress().learner + "'s progress");
}

// Push without throwing. Only one push runs at a time.
export async function tryPush(message) {
  if (!hasToken()) return { ok: false, skipped: true };
  clearTimeout(autoTimer);
  if (pushing) await pushing.catch(() => {});
  try {
    pushing = pushProgress(message);
    await pushing;
    localStorage.removeItem(DIRTY_KEY);
    return { ok: true };
  } catch (e) {
    console.warn("GitHub save failed", e);
    setStatus({ lastError: `${new Date().toLocaleString()}: ${e.message}` });
    return { ok: false, error: e.message };
  } finally {
    pushing = null;
  }
}

export const repoUrl = `https://github.com/${owner}/${repo}`;
export const historyUrl = `${repoUrl}/blob/${branch}/${summaryPath}`;
export const tokenHelpUrl = `https://github.com/settings/personal-access-tokens/new`;
