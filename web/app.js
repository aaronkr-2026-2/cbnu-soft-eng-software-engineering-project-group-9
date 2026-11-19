const textEl = document.getElementById("text"),
  statusEl = document.getElementById("status"),
  generateBtn = document.getElementById("generate"),
  micBtn = document.getElementById("mic"),
  matchesEl = document.getElementById("matches");
let animation = null,
  recognition = null;
const body = [
  [11, 12],
  [11, 13],
  [13, 15],
  [12, 14],
  [14, 16],
];
function setStatus(msg, cls = "") {
  statusEl.className = "status " + cls;
  statusEl.textContent = msg;
}
const faceContours = [
  [0, 267],
  [7, 163],
  [10, 338],
  [13, 312],
  [14, 317],
  [17, 314],
  [21, 54],
  [33, 7],
  [33, 246],
  [37, 0],
  [39, 37],
  [40, 39],
  [46, 53],
  [52, 65],
  [53, 52],
  [54, 103],
  [58, 132],
  [61, 146],
  [61, 185],
  [63, 105],
  [65, 55],
  [66, 107],
  [67, 109],
  [70, 63],
  [78, 95],
  [78, 191],
  [80, 81],
  [81, 82],
  [82, 13],
  [84, 17],
  [87, 14],
  [88, 178],
  [91, 181],
  [93, 234],
  [95, 88],
  [103, 67],
  [105, 66],
  [109, 10],
  [127, 162],
  [132, 93],
  [136, 172],
  [144, 145],
  [145, 153],
  [146, 91],
  [148, 176],
  [149, 150],
  [150, 136],
  [152, 148],
  [153, 154],
  [154, 155],
  [155, 133],
  [157, 173],
  [158, 157],
  [159, 158],
  [160, 159],
  [161, 160],
  [162, 21],
  [163, 144],
  [172, 58],
  [173, 133],
  [176, 149],
  [178, 87],
  [181, 84],
  [185, 40],
  [191, 80],
  [234, 127],
  [246, 161],
  [249, 390],
  [251, 389],
  [263, 249],
  [263, 466],
  [267, 269],
  [269, 270],
  [270, 409],
  [276, 283],
  [282, 295],
  [283, 282],
  [284, 251],
  [288, 397],
  [293, 334],
  [295, 285],
  [296, 336],
  [297, 332],
  [300, 293],
  [310, 415],
  [311, 310],
  [312, 311],
  [314, 405],
  [317, 402],
  [318, 324],
  [321, 375],
  [323, 361],
  [324, 308],
  [332, 284],
  [334, 296],
  [338, 297],
  [356, 454],
  [361, 288],
  [365, 379],
  [373, 374],
  [374, 380],
  [375, 291],
  [377, 152],
  [378, 400],
  [379, 378],
  [380, 381],
  [381, 382],
  [382, 362],
  [384, 398],
  [385, 384],
  [386, 385],
  [387, 386],
  [388, 387],
  [389, 356],
  [390, 373],
  [397, 365],
  [398, 362],
  [400, 377],
  [402, 318],
  [405, 321],
  [409, 291],
  [415, 308],
  [454, 323],
  [466, 388],
];
let viewBounds = null;
function validPoint(p) {
  return p && Number.isFinite(p[0]) && Number.isFinite(p[1]);
}
function componentVisible(f, s, n) {
  const p = f.slice(s, s + n).filter(validPoint);
  return (
    p.length > 1 &&
    p.some((v) => Math.hypot(v[0] - p[0][0], v[1] - p[0][1]) > 1e-6)
  );
}
function segments(f) {
  const handStart = f.length === 543 ? 501 : 33;
  // Body and hand trackers estimate the same wrist separately. When a valid
  // hand exists, draw the forearm to its root without moving/scaling fingers.
  const wristEnd = (i) =>
    i === 15 && componentVisible(f, handStart, 21)
      ? handStart
      : i === 16 && componentVisible(f, handStart + 21, 21)
        ? handStart + 21
        : i;
  const lines = body.map(([a, b]) => [a, wristEnd(b), "#ef2929", 3]);
  lines.push(
    [11, 23, "#a81d23", 3],
    [12, 24, "#a81d23", 3],
    [23, 24, "#a81d23", 3],
  );
  if (f.length === 543 && componentVisible(f, 33, 468))
    for (const [a, b] of faceContours)
      lines.push([a + 33, b + 33, "#cf2424", 2]);
  const start = f.length === 543 ? 501 : 33,
    colors = ["#ffb85c", "#79ef40", "#20d6a7", "#38bdea", "#815aef"];
  for (const s of [start, start + 21]) {
    if (!componentVisible(f, s, 21)) continue;
    for (let k = 0; k < 5; k++) {
      const chain = [0, 1 + k * 4, 2 + k * 4, 3 + k * 4, 4 + k * 4];
      for (let j = 1; j < 5; j++)
        lines.push([s + chain[j - 1], s + chain[j], colors[k], 2.5]);
    }
    for (const [a, b] of [
      [5, 9],
      [9, 13],
      [13, 17],
    ])
      lines.push([s + a, s + b, "#83c4d4", 2]);
  }
  return lines;
}
function fitSequence(frames) {
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (const f of frames)
    for (const [a, b] of segments(f))
      for (const i of [a, b]) {
        const p = f[i];
        if (!validPoint(p)) continue;
        minX = Math.min(minX, p[0]);
        maxX = Math.max(maxX, p[0]);
        minY = Math.min(minY, p[1]);
        maxY = Math.max(maxY, p[1]);
      }
  viewBounds = Number.isFinite(minX) ? { minX, minY, maxX, maxY } : null;
}
function draw(frame) {
  const c = document.getElementById("c"),
    ctx = c.getContext("2d"),
    rect = c.getBoundingClientRect(),
    w = rect.width,
    h = rect.height,
    dpr = window.devicePixelRatio || 1;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#202223";
  ctx.fillRect(0, 0, w, h);
  if (!frame || !viewBounds) return;
  const { minX, minY, maxX, maxY } = viewBounds,
    pad = 28,
    bottom = 65;
  // A single scale in CSS pixels, with stable bounds across the entire sequence.
  const scale = Math.min(
    (w - 2 * pad) / Math.max(maxX - minX, 0.01),
    (h - pad - bottom) / Math.max(maxY - minY, 0.01),
  );
  const ox = w / 2 - ((minX + maxX) / 2) * scale,
    oy = (h - bottom + pad) / 2 - ((minY + maxY) / 2) * scale;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const [a, b, color, width] of segments(frame)) {
    if (!validPoint(frame[a]) || !validPoint(frame[b])) continue;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(ox + frame[a][0] * scale, oy + frame[a][1] * scale);
    ctx.lineTo(ox + frame[b][0] * scale, oy + frame[b][1] * scale);
    ctx.stroke();
  }
}
function showMatches(items) {
  matchesEl.replaceChildren();
  for (const m of items || []) {
    const unknown = m.mode === "unknown",
      skipped = m.mode === "function_word";
    const el = document.createElement("span");
    el.className = "match " + (unknown ? "fallback" : "");
    el.title = unknown
      ? `No isolated sign in current dictionary for: ${m.surface}`
      : skipped
        ? `English function word skipped by the simple gloss mapper: ${m.surface}`
        : `${m.surface} → ${m.gloss}`;
    const strong = document.createElement("strong");
    strong.textContent = unknown ? "unknown" : skipped ? "skip" : "ASL";
    el.append(
      strong,
      document.createTextNode(
        unknown || skipped ? ` · ${m.surface}` : ` · ${m.gloss}`,
      ),
    );
    matchesEl.appendChild(el);
  }
}
function play(data) {
  if (animation !== null) cancelAnimationFrame(animation);
  showMatches(data.matches);
  const frames = data.frames || [],
    fps = Math.max(1, Number(data.fps) || 25),
    frameMs = 1000 / fps;
  setStatus(
    `${frames.length} frames · ${data.matches?.length || 0} motion segment${data.matches?.length === 1 ? "" : "s"}`,
  );
  fitSequence(frames);
  draw(frames[0]);
  if (!frames.length) return;
  let start = null,
    last = -1;
  const tick = (now) => {
    if (start === null) start = now;
    const i = Math.floor((now - start) / frameMs) % frames.length;
    if (i !== last) {
      last = i;
      draw(frames[i]);
    }
    animation = requestAnimationFrame(tick);
  };
  animation = requestAnimationFrame(tick);
}
async function runText() {
  const text = textEl.value.trim();
  if (!text) {
    setStatus("Enter English text first", "error");
    return;
  }
  generateBtn.disabled = true;
  setStatus("Generating…");
  try {
    const fd = new FormData();
    fd.append("text", text);
    const r = await fetch("/api/text-to-pose", { method: "POST", body: fd });
    if (!r.ok) throw new Error(await r.text());
    play(await r.json());
  } catch (e) {
    setStatus(String(e.message || e), "error");
  } finally {
    generateBtn.disabled = false;
  }
}
generateBtn.addEventListener("click", runText);
textEl.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") runText();
});
document.querySelectorAll(".example").forEach((b) =>
  b.addEventListener("click", () => {
    textEl.value = b.dataset.text;
    runText();
  }),
);
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.onstart = () => {
    micBtn.classList.add("active");
    micBtn.textContent = "Listening…";
    setStatus("Listening in English…", "listening");
  };
  recognition.onend = () => {
    micBtn.classList.remove("active");
    micBtn.textContent = "Use microphone";
  };
  recognition.onerror = (e) => setStatus(`Speech input: ${e.error}`, "error");
  recognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    textEl.value = transcript;
    runText();
  };
  micBtn.addEventListener("click", () => {
    try {
      recognition.start();
    } catch {
      setStatus("Microphone is already listening or unavailable", "error");
    }
  });
} else {
  micBtn.disabled = true;
  micBtn.title = "Browser speech recognition is not available here";
  micBtn.textContent = "Microphone unavailable";
}
fetch("/api/health")
  .then((r) => (r.ok ? r.json() : null))
  .then((x) => {
    if (x) {
      document.getElementById("signCount").textContent = x.signs;
      setStatus(`Ready · ${x.signs} isolated signs`);
    }
  })
  .catch(() => {});
runText();
