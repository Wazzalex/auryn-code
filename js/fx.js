// Sounds (made with WebAudio, no files) and confetti.
const SOUND_KEY = "auryn-code-sound";
let ctx = null;

export const soundOn = () => localStorage.getItem(SOUND_KEY) !== "off";
export const toggleSound = () => {
  localStorage.setItem(SOUND_KEY, soundOn() ? "off" : "on");
  return soundOn();
};

function tone(freq, start, duration, type = "sine", gain = 0.12) {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = ctx.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + duration + 0.05);
}

export function play(name) {
  if (!soundOn()) return;
  try {
    if (name === "click") tone(660, 0, 0.06, "triangle", 0.06);
    if (name === "on") tone(880, 0, 0.08, "triangle", 0.08);
    if (name === "off") tone(440, 0, 0.08, "triangle", 0.06);
    if (name === "correct") { tone(660, 0, 0.12); tone(990, 0.1, 0.2); }
    if (name === "wrong") { tone(220, 0, 0.18, "square", 0.05); tone(180, 0.15, 0.25, "square", 0.05); }
    if (name === "point") tone(1200, 0, 0.08, "sine", 0.08);
    if (name === "win") [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3));
    if (name === "badge") [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.25, "triangle", 0.08));
  } catch {}
}

export function confetti(amount = 120) {
  const canvas = document.createElement("canvas");
  canvas.className = "confetti";
  document.body.appendChild(canvas);
  const c = canvas.getContext("2d");
  const W = (canvas.width = innerWidth);
  const H = (canvas.height = innerHeight);
  const colors = ["#7c5cff", "#22c3a6", "#ffc53d", "#ff5c8a", "#3fa9ff", "#9be15d"];
  const parts = Array.from({ length: amount }, () => ({
    x: W / 2 + (Math.random() - 0.5) * 200,
    y: H / 3,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 14 - 4,
    s: Math.random() * 8 + 4,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  let frame = 0;
  (function draw() {
    c.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= 0.99;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r);
      c.fillStyle = p.color; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      c.restore();
    }
    if (++frame < 160) requestAnimationFrame(draw);
    else canvas.remove();
  })();
}
