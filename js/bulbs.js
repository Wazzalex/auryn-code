// A row of light bulbs that shows (or lets you build) a binary number.
import { play } from "./fx.js";

// bits: string like "0101" (left = biggest value). size: number of bulbs.
export function bulbRow({ bits, size, showLabels = true, interactive = false, onChange, showTotal = false }) {
  const n = bits ? bits.length : size;
  const state = bits ? bits.split("").map((b) => b === "1") : Array(n).fill(false);
  const row = document.createElement("div");
  row.className = `bulbs ${interactive ? "interactive" : ""} ${n > 6 ? "many" : ""}`;

  const total = document.createElement("div");
  total.className = "bulb-total";

  const value = () => state.reduce((sum, on, i) => sum + (on ? 2 ** (n - 1 - i) : 0), 0);
  const binary = () => state.map((on) => (on ? "1" : "0")).join("");

  const updateTotal = () => {
    const parts = state.map((on, i) => (on ? 2 ** (n - 1 - i) : null)).filter((x) => x !== null);
    total.innerHTML = parts.length
      ? `${parts.join(" + ")} = <b>${value()}</b>`
      : `<b>0</b>`;
  };

  state.forEach((on, i) => {
    const cell = document.createElement(interactive ? "button" : "div");
    cell.className = `bulb ${on ? "on" : ""}`;
    if (interactive) {
      cell.type = "button";
      cell.setAttribute("aria-label", `Bulb worth ${2 ** (n - 1 - i)}`);
    }
    cell.innerHTML = `
      <div class="bulb-glass"><span class="bulb-digit">${on ? 1 : 0}</span></div>
      <div class="bulb-base"></div>
      ${showLabels ? `<div class="bulb-label">${2 ** (n - 1 - i)}</div>` : ""}`;
    if (interactive) {
      cell.addEventListener("click", () => {
        if (row.classList.contains("locked")) return;
        state[i] = !state[i];
        cell.classList.toggle("on", state[i]);
        cell.querySelector(".bulb-digit").textContent = state[i] ? 1 : 0;
        play(state[i] ? "on" : "off");
        updateTotal();
        onChange?.(value(), binary());
      });
    }
    row.appendChild(cell);
  });

  updateTotal();
  const wrap = document.createElement("div");
  wrap.className = "bulb-wrap";
  wrap.appendChild(row);
  if (showTotal) wrap.appendChild(total);

  return {
    el: wrap,
    value,
    binary,
    lock: () => row.classList.add("locked"),
    unlock: () => row.classList.remove("locked"),
    reset: () => {
      state.fill(false);
      row.querySelectorAll(".bulb").forEach((b) => {
        b.classList.remove("on");
        b.querySelector(".bulb-digit").textContent = 0;
      });
      updateTotal();
    },
  };
}
