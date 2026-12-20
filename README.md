# Auryn Code 🤖

A small website that teaches Auryn (9) how computers work and how to code, one exercise at a time.
It starts with binary, then secret codes (letters), and will grow, chapter by chapter, up to real code.

- **One exercise per screen.** Auryn answers, the site checks it, explains, then moves on.
- **Two tries.** A wrong first answer gives a hint. A second wrong answer shows the right answer and the explanation.
- **Gamification:** XP, levels, stars per lesson, a combo counter, a day streak, badges and a speed game.
- **Fun facts and videos** (real, kid-friendly Code.org videos) along the way.
- **History saved to GitHub:** every finished lesson can be committed to `progress/` in this repository.

No build step and no dependencies: plain HTML, CSS and JavaScript modules.

## Run it on your computer

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

(Opening `index.html` directly does not work, because browsers block JavaScript modules on `file://`.)

## Put it online (GitHub Pages)

The workflow in `.github/workflows/pages.yml` publishes the site each time `main` changes.
One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The site is then at `https://wazzalex.github.io/auryn-code/`.

## Saving the history to GitHub

Progress is always kept in the browser (localStorage). To also save it in this repository:

1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens/new):
   *Only select repositories* → `auryn-code`, permission **Contents: Read and write**.
2. On the site, open ⚙️ (For grown-ups) and paste it.

Saving is automatic: after each lesson, 20 seconds after the last answer, when the tab is closed, and on the next visit if a save failed. Each save commits `progress/auryn.json` (full history) and `progress/SUMMARY.md`
(readable summary) in one commit. The token stays in that browser only; it is never in the code or the history.
When the site opens on another device, it loads the newest history from GitHub automatically (no token needed to read).

The history includes every answer (lesson, exercise, right or wrong, number of tries), so the next
exercises can be built from what Auryn finds easy or hard.

## Adding exercises

Content lives in `content/`. Each chapter is one file; `content/curriculum.js` lists the chapters in order.

To add a chapter: copy `content/chapter-01-binary.js` to a new file, change it, import it in
`curriculum.js` and replace the matching "coming soon" entry. Lessons unlock one after the other.

Exercise types:

| type | what it shows | fields |
|---|---|---|
| `lesson` | an explanation from Bit the robot | `title`, `text` (HTML), optional `bits`, `showLabels`, `caption` |
| `choice` | a multiple-choice question (options are shuffled) | `question`, `options`, `answer` (index), `explain`, optional `bits`, `hint` |
| `number` | type a number (with a big number pad on tablets) | `question`, `answer`, `explain`, optional `bits`, `showLabels`, `hint` |
| `bits` | tap light bulbs to build a binary number | `question`, `size`, `target`, `explain`, `showLabels` |
| `funfact` | a fun fact card | `text` |
| `video` | an embedded YouTube video | `title`, `youtubeId`, `channel`, `intro` |
| `text` | type a word or a letter (spaces and case don't matter) | `question`, `answer`, `explain`, optional `bits`, `code`, `table`, `hint` |
| `game` | a mini-game | `game` (`binary-blitz`, `code-breaker`), `seconds`, `size`, optional `doneText` |

`lesson`, `choice`, `number` and `text` can also show:
- `code`: lines in a code font, for example `["01001000", "01001001"]` (one byte per line);
- `table`: a letter table: `"az"` (A = 1 … Z = 26), `"ascii"` (A = 65 … Z = 90) or `"caesar"` with `shift` (each letter and the letter it becomes).

Write for a 9-year-old who is still learning English: short sentences, simple words, always an `explain`.
Only use YouTube videos that have been checked to exist and suit a child.

## Files

```
index.html            page shell
css/style.css         dark theme
js/app.js             screens: home, lesson player, results, badges, history, grown-ups
js/state.js           XP, levels, streaks, badges, history
js/github-sync.js     saving / loading the history in the repository
js/bulbs.js           the light-bulb binary widget
js/games/             mini-games
js/config.js          name, repository, XP rules
content/              the curriculum
progress/             Auryn's saved history (written by the site)
```
