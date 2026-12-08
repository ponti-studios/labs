import { $, reduce as prefersReducedMotion } from "./lib.js";

export function mountTube(scope) {
  const { requestAnimationFrame, IntersectionObserver, signal } = scope;
  const reduce = prefersReducedMotion();
  /* The no-service scene: a carriage with a dot-matrix display, a window onto the city and the tunnel, and
   the route strip below. One 16 second journey drives everything: the waveform and words fill in from when the
   train enters the frame until it is inside the tunnel, the status flashes in the dark, and the reply
   arrives about a second after it comes out. Own colours and lettering; no TfL roundel or typeface. */
  const T = 16,
    TL = 0.34,
    TR = 0.66,
    A0 = -0.074,
    A1 = TL + 0.08,
    ONE = 1.24 / 16,
    X0 = -0.12,
    X1 = 1.12;
  const SAY =
    "Remind me to call Dana, add oat milk to the list, and what was that book Priya liked?".split(
      " ",
    );
  const REPLY = "Reminder set for four, oat milk added, and the book is The Overstory.";
  const NB = 56;

  const canvas = $("tubeCanvas");
  const ctx = canvas.getContext("2d");
  const narrowQuery = matchMedia("(max-width: 720px)");
  let narrow = narrowQuery.matches;
  function fit() {
    narrow = narrowQuery.matches;
    canvas.width = narrow ? 640 : 1280;
    canvas.height = 520;
    canvas.style.aspectRatio = canvas.width + " / 520";
  }
  fit();

  /* where the journey is, from the train's position */
  function stage(x) {
    const prog = Math.max(0, Math.min(1, (x - A0) / (A1 - A0)));
    const phase = x < A0 ? 0 : x < A1 ? 1 : x < TR ? 2 : x < TR + ONE ? 3 : 4;
    return { x, prog, phase };
  }
  /* train position -> position along the strip, piecewise between the four key moments */
  function along(x, stops) {
    const k = [X0, A0, A1, TR, TR + ONE, X1],
      pos = [0, ...stops, 1];
    for (let i = 0; i < k.length - 1; i++) {
      if (x <= k[i + 1])
        return pos[i] + (pos[i + 1] - pos[i]) * Math.max(0, (x - k[i]) / (k[i + 1] - k[i]));
    }
    return 1;
  }

  /* the clip: one waveform, then the words as two chat messages */
  const heights = Array.from(
    { length: NB },
    (_, i) => 5 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 20 + ((i * 37) % 7) * 0.4,
  );
  const bars = $("tubeBars"),
    me = $("tubeMe"),
    bot = $("tubeBot");
  bars.innerHTML = "";
  heights.forEach((h) => {
    const b = document.createElement("i");
    b.style.height = h + "px";
    bars.appendChild(b);
  });
  const barEls = bars.children,
    shown = { b: -1, w: -1, r: -1 };
  function updateClip(s) {
    const nb = Math.floor(s.prog * NB),
      nw = Math.floor(s.prog * SAY.length);
    if (nb !== shown.b) {
      for (let i = 0; i < NB; i++) barEls[i].style.opacity = i < nb ? 0.95 : 0.18;
      shown.b = nb;
    }
    if (nw !== shown.w) {
      me.textContent = nw ? SAY.slice(0, nw).join(" ") : "";
      me.classList.toggle("show", nw > 0);
      shown.w = nw;
    }
    const r = s.phase === 4 ? 1 : 0;
    if (r !== shown.r) {
      bot.textContent = r ? REPLY : "";
      bot.classList.toggle("show", !!r);
      shown.r = r;
    }
  }

  /* a dot-matrix display: the text is drawn small, then each lit pixel becomes an amber dot (cached until the text changes) */
  const DC = 150,
    DR = 12;
  const dm = document.createElement("canvas");
  dm.width = DC;
  dm.height = DR;
  const dmx = dm.getContext("2d", { willReadFrequently: true });
  const board = document.createElement("canvas");
  let boardText = null,
    boardW = 0;
  function drawBoard(text, w, h) {
    if (text === boardText && w === boardW) return;
    boardText = text;
    boardW = w;
    board.width = w;
    board.height = h;
    dmx.clearRect(0, 0, DC, DR);
    dmx.fillStyle = "#fff";
    dmx.font = "bold 10px ui-monospace, Menlo, Consolas, monospace";
    dmx.textBaseline = "middle";
    dmx.fillText(text, 3, DR / 2 + 0.5);
    const px = dmx.getImageData(0, 0, DC, DR).data,
      bx = board.getContext("2d"),
      pitch = w / DC,
      r = pitch * 0.36;
    bx.clearRect(0, 0, w, h);
    for (let j = 0; j < DR; j++)
      for (let i = 0; i < DC; i++) {
        bx.fillStyle = px[(j * DC + i) * 4 + 3] > 110 ? "#f6c177" : "#191724";
        bx.beginPath();
        bx.arc((i + 0.5) * pitch, (j + 0.5) * (h / DR), r, 0, 7);
        bx.fill();
      }
  }

  function carriage(s, el) {
    const W = canvas.width,
      H = canvas.height,
      c = ctx,
      pad = 4,
      fs = narrow ? 21 : 17,
      inner = W - pad * 2;
    c.clearRect(0, 0, W, H);
    /* the display shows status only */
    c.fillStyle = "#12101c";
    c.beginPath();
    c.roundRect(pad, 18, inner, 88, 10);
    c.fill();
    c.strokeStyle = "#26233a";
    c.lineWidth = 3;
    c.stroke();
    const blink = Math.floor(el * 2) % 2;
    const text = [
      "THE THAMES LINE",
      "RECORDING" + "...".slice(0, 1 + (Math.floor(el * 2) % 3)),
      blink ? "" : "WAITING FOR SERVICE",
      "SENDING...",
      "SENT",
    ][s.phase];
    drawBoard(text, inner - 40, 72);
    c.drawImage(board, pad + 20, 26);
    /* the window onto the city and the tunnel */
    const wx = pad,
      wy = 122,
      ww = inner,
      wh = H - 122 - 98;
    c.save();
    c.beginPath();
    c.roundRect(wx, wy, ww, wh, 26);
    c.clip();
    const dark = Math.max(
      0,
      Math.min(1, Math.min((s.x - (TL - 0.03)) / 0.05, (TR + 0.03 - s.x) / 0.05)),
    );
    const sky = c.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, "#26233a");
    sky.addColorStop(1, "#1f1d2e");
    c.fillStyle = sky;
    c.fillRect(wx, wy, ww, wh);
    const off = reduce ? 0 : el * 220;
    c.globalAlpha = 1 - dark;
    for (let l = 0; l < 2; l++) {
      const sp = l ? 1 : 0.45,
        col = l ? "#1c1a29" : "#1f1d2e";
      for (let i = -1; i < 14; i++) {
        const bw = 110 + ((i * 53) % 70),
          bx = ((((i * 180 - off * sp) % (14 * 180)) + 14 * 180) % (14 * 180)) - 180,
          bh = 70 + ((i * 97) % 110) + l * 20;
        c.fillStyle = col;
        c.fillRect(wx + bx, wy + wh - bh, bw, bh);
        if (l) {
          c.fillStyle = "#f6c177";
          c.globalAlpha = (1 - dark) * 0.8;
          for (let k = 0; k < 4; k++)
            c.fillRect(wx + bx + 14 + k * 22, wy + wh - bh + 18 + (k % 2) * 26, 8, 10);
          c.globalAlpha = 1 - dark;
        }
      }
    }
    c.globalAlpha = dark;
    c.fillStyle = "#12101c";
    c.fillRect(wx, wy, ww, wh);
    c.strokeStyle = "#403d52";
    c.lineWidth = 3;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.moveTo(wx, wy + 40 + k * 30);
      c.lineTo(wx + ww, wy + 40 + k * 30);
      c.stroke();
    }
    for (let m = 0; m < 9; m++) {
      const lx = (((m * 170 - off * 3.2) % (9 * 170)) + 9 * 170) % (9 * 170),
        lg = c.createRadialGradient(wx + lx, wy + 26, 0, wx + lx, wy + 26, 70);
      lg.addColorStop(0, "rgba(246,193,119,.8)");
      lg.addColorStop(1, "rgba(246,193,119,0)");
      c.fillStyle = lg;
      c.fillRect(wx + lx - 70, wy - 40, 140, 140);
    }
    c.globalAlpha = 1;
    c.restore();
    c.strokeStyle = "#26233a";
    c.lineWidth = 8;
    c.beginPath();
    c.roundRect(wx, wy, ww, wh, 26);
    c.stroke();
    /* the white route strip, below the city: the line fills in as the journey goes */
    const py = H - 84,
      x0 = pad + (narrow ? 40 : 50),
      x1 = W - pad - (narrow ? 40 : 50),
      ly = py + 40,
      stops = [0.14, 0.38, 0.62, 0.86],
      names = ["Recording", "Waiting", "Sending", "Sent"],
      f = along(s.x, stops);
    c.fillStyle = "#e0def4";
    c.beginPath();
    c.roundRect(pad, py, inner, 66, 10);
    c.fill();
    const X = (g) => x0 + (x1 - x0) * g;
    const line = (solid, dash) => {
      c.lineCap = "round";
      c.lineWidth = 9;
      c.strokeStyle = solid;
      c.beginPath();
      c.moveTo(X(0), ly);
      c.lineTo(X(0.38), ly);
      c.moveTo(X(0.62), ly);
      c.lineTo(X(1), ly);
      c.stroke();
      c.strokeStyle = dash;
      c.setLineDash([14, 12]);
      c.beginPath();
      c.moveTo(X(0.38), ly);
      c.lineTo(X(0.62), ly);
      c.stroke();
      c.setLineDash([]);
    };
    line("#b4b0cf", "#cfcbe8");
    c.save();
    c.beginPath();
    c.rect(0, py, X(f), 70);
    c.clip();
    line("#31748f", "#908caa");
    c.restore();
    c.font = "600 " + fs + "px -apple-system, system-ui, sans-serif";
    c.textAlign = "center";
    stops.forEach((g, i) => {
      const passed = f >= g;
      c.fillStyle = passed ? "#31748f" : "#fff";
      c.strokeStyle = passed ? "#21202e" : "#908caa";
      c.lineWidth = 4;
      c.beginPath();
      c.arc(X(g), ly, 9, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = "#2a2740";
      c.fillText(names[i], X(g), py + 24);
    });
    const fx = X(f);
    c.fillStyle = "#1c1a29";
    c.strokeStyle = "#c4a7e7";
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(fx - 22, ly - 11, 44, 22, 8);
    c.fill();
    c.stroke();
    c.fillStyle = "#c4a7e7";
    c.fillRect(fx - 14, ly - 4, 8, 8);
    c.fillRect(fx + 6, ly - 4, 8, 8);
    c.textAlign = "start";
  }

  /* run on the shared timeline, and only while the scene is on screen */
  let t0 = performance.now(),
    visible = true,
    raf = 0;
  function frame(now) {
    raf = 0;
    const el = reduce ? T * 0.96 : ((now - t0) / 1000) % T,
      s = stage(X0 + (el / T) * (X1 - X0));
    carriage(s, reduce ? 0 : now / 1000 - t0 / 1000);
    updateClip(s);
    if (visible && !reduce) raf = requestAnimationFrame(frame);
  }
  const start = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  new IntersectionObserver(
    (en) => {
      visible = en[0].isIntersecting;
      if (visible) start();
    },
    { rootMargin: "80px" },
  ).observe(canvas);
  narrowQuery.addEventListener(
    "change",
    () => {
      fit();
      boardText = null;
      start();
    },
    { signal },
  );
  start();
}
