// Helpers for Chapter 2 (Secret Codes): letter tables, Caesar shifts and code lines.

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// Shift one letter forward along the alphabet (wraps Z → A).
export function shiftLetter(ch, shift) {
  const i = ALPHABET.indexOf(ch);
  if (i === -1) return ch;
  return ALPHABET[(i + shift + 26 * 10) % 26];
}

export function caesar(text, shift) {
  return text.toUpperCase().split("").map((c) => shiftLetter(c, shift)).join("");
}

// A table that shows every letter with its code.
//   table: "az"     → A=1 … Z=26
//   table: "ascii"  → A=65 … Z=90
//   table: "caesar" → each letter and the letter it becomes (use `shift`)
export function codeTable({ table, shift = 1 }) {
  const box = document.createElement("div");
  box.className = `code-table ${table}`;
  const title = {
    az: "Our code: A = 1",
    ascii: "ASCII: the computer's alphabet",
    caesar: `Caesar wheel: shift ${shift} ➡️`,
  }[table];
  const cells = ALPHABET.split("").map((ch, i) => {
    const bottom = table === "az" ? i + 1 : table === "ascii" ? 65 + i : shiftLetter(ch, shift);
    return `<div class="ct-cell"><b>${ch}</b><span>${bottom}</span></div>`;
  }).join("");
  box.innerHTML = `<div class="ct-title tiny muted">${title}</div><div class="ct-grid">${cells}</div>`;
  return box;
}

// Several lines of code in a monospace font (for example one byte per line).
export function codeLines(lines) {
  const box = document.createElement("div");
  box.className = "code-lines";
  box.innerHTML = lines.map((l) => `<div>${String(l).replace(/[&<>]/g, "")}</div>`).join("");
  return box;
}
