import { reduce as prefersReducedMotion } from "./lib.js";

export function createOrbs(scope) {
  const { requestAnimationFrame, IntersectionObserver } = scope;
  const reduce = prefersReducedMotion();
  /* ---------- the dot sphere (same recipe as the app: Fibonacci dots, six drifting stripes, four depth layers) ---------- */
  var STRIPES = ["#eb6f92", "#ebbcba", "#f6c177", "#9ccfd8", "#31748f", "#c4a7e7"],
    OPAC = [0.18, 0.4, 0.7, 1];
  var MODES = {
    idle: [0.1, 0.5],
    listening: [0.55, 1.6],
    thinking: [0.3, 1.1],
    speaking: [0.85, 2.2],
  };
  var orbs = [];
  function makeOrb(canvas, count, dotScale) {
    var o = {
      c: canvas,
      x: canvas.getContext("2d"),
      mode: "idle",
      e: 0.1,
      s: 0.5,
      vis: true,
      U: [],
      cur: [],
      tgt: [],
      roll: [],
      last: 0,
      count: count,
      dotScale: dotScale || 1,
    };
    var phi = Math.PI * (3 - Math.sqrt(5));
    for (var q = 0; q < count; q++) {
      var y = 1 - (2 * (q + 0.5)) / count,
        r = Math.sqrt(1 - y * y),
        th = phi * q;
      o.U.push([Math.cos(th) * r, y, Math.sin(th) * r]);
      o.cur.push(0);
      o.tgt.push(Math.random());
      o.roll.push(Math.random() * 1.5);
    }
    new IntersectionObserver(
      function (en) {
        o.vis = en[0].isIntersecting;
      },
      { rootMargin: "120px" },
    ).observe(canvas);
    orbs.push(o);
    return o;
  }
  function draw(o, t) {
    var k = t / 1000,
      dt = Math.min(0.05, k - o.last);
    o.last = k;
    var m = MODES[o.mode],
      energy = reduce ? 0.1 : m[0],
      speed = reduce ? 0 : m[1];
    o.e += (energy - o.e) * 0.06;
    o.s += (speed - o.s) * 0.06;
    var x = o.x,
      w = o.c.width,
      h = o.c.height,
      cx = w / 2,
      cy = h / 2,
      gain = 0.38,
      R = (Math.min(w, h) / 2 / (1 + gain)) * 0.94;
    x.clearRect(0, 0, w, h);
    var spin = reduce ? 0.6 : k * 0.35,
      tip = 0.22,
      sy = Math.sin(spin),
      cyy = Math.cos(spin),
      sx = Math.sin(tip),
      cxx = Math.cos(tip);
    var drift = reduce ? 0 : (k * 0.08 * (1 + o.s * 0.5)) % 1,
      layers = [[], [], [], []],
      sc = (w / 680) * o.dotScale;
    for (var i = 0; i < o.count; i++) {
      o.roll[i] -= dt * o.s;
      if (o.roll[i] <= 0) {
        o.tgt[i] = Math.random() * Math.random();
        o.roll[i] = 0.25 + Math.random() * 1.4;
      }
      o.cur[i] += (o.tgt[i] - o.cur[i]) * Math.min(1, dt * (4 + o.s * 4));
      var out = 1 + gain * o.cur[i] * o.e * 1.4,
        u = o.U[i];
      var x1 = u[0] * cyy + u[2] * sy,
        z1 = -u[0] * sy + u[2] * cyy,
        y2 = u[1] * cxx - z1 * sx,
        z2 = u[1] * sx + z1 * cxx;
      var depth = (z2 + 1) / 2,
        L = Math.min(3, Math.floor(depth * 4)),
        pos = ((((1 - y2) / 2 - drift) % 1) + 1) % 1;
      layers[L].push(
        cx + x1 * out * R,
        cy - y2 * out * R,
        (2.4 + o.cur[i] * o.e * 2.2) * (0.75 + 0.25 * depth) * sc,
        Math.min(5, Math.floor(pos * 6)),
      );
    }
    for (var l = 0; l < 4; l++) {
      x.globalAlpha = OPAC[l];
      var a = layers[l];
      for (var j = 0; j < a.length; j += 4) {
        x.fillStyle = STRIPES[a[j + 3]];
        x.beginPath();
        x.arc(a[j], a[j + 1], a[j + 2], 0, 7);
        x.fill();
      }
    }
    x.globalAlpha = 1;
  }
  /* ---------- the app's own orb, redrawn on a canvas: glow, five-step ring, ripple, core and glyph (src/ui/orb/Orb.tsx) ---------- */
  // Orb colours: copied from Thames shapes/shapes.json (colors.orb). Keep in step with the app.
  var OL = {
    idle: { core: "#4f4c60", ring: "#6e6a86" },
    listening: { core: "#70959c", ring: "#9ccfd8" },
    thinking: { core: "#b18b56", ring: "#f6c177" },
    speaking: { core: "#8d78a6", ring: "#c4a7e7" },
    paused: { core: "#68657a", ring: "#908caa" },
  };
  var P_MIC = new Path2D(
      "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4",
    ),
    P_THOUGHT = new Path2D(
      "M7.5 15.5a3.8 3.8 0 0 1-.5-7.5A5 5 0 0 1 16.6 6.6 3.9 3.9 0 0 1 17 15.5z",
    ),
    P_PENCIL = new Path2D("M3 18l1.2-3.6 7-7 2.4 2.4-7 7z");
  function makeAppOrb(canvas) {
    var o = makeOrb(canvas, 380, 1);
    o.app = true;
    o.st = "idle";
    o.steps = 0;
    o.glyph = "mic";
    return o;
  }
  function wave01(k, period, lag) {
    return (Math.sin(((k - lag) * 2 * Math.PI) / period) + 1) / 2;
  }
  function drawGlyph(o, x, k) {
    var g = o.glyph,
      still = reduce;
    x.save();
    x.translate(66, 66);
    x.strokeStyle = "#fff";
    x.fillStyle = "#fff";
    x.lineCap = "round";
    x.lineJoin = "round";
    var s = 34 / 24;
    if (g === "mic" || g === "pause" || g === "pencil" || g === "think" || g === "write") {
      x.scale(s, s);
      x.translate(-12, -12);
    }
    if (g === "mic") {
      x.lineWidth = 1.9;
      x.stroke(P_MIC);
    } else if (g === "pause") {
      [
        [6.5, 5.5],
        [13.7, 5.5],
      ].forEach(function (r) {
        x.beginPath();
        x.roundRect(r[0], r[1], 3.8, 13, 1.4);
        x.fill();
      });
    } else if (g === "pencil") {
      x.lineWidth = 1.9;
      x.stroke(P_PENCIL);
      var p = still ? 1 : wave01(k, 1.6, 0);
      x.lineWidth = 2.3;
      x.beginPath();
      x.moveTo(3, 19.5);
      x.lineTo(3 + 13 * p, 19.5);
      x.stroke();
    } else if (g === "think") {
      x.lineWidth = 1.9;
      x.stroke(P_THOUGHT);
      [
        [6.2, 19, 1.2],
        [3.8, 21.4, 0.7],
      ].forEach(function (c) {
        x.beginPath();
        x.arc(c[0], c[1], c[2], 0, 7);
        x.fill();
      });
      [9.4, 12, 14.6].forEach(function (cx, i) {
        x.globalAlpha = still ? 1 : 0.25 + 0.75 * wave01(k, 1.2, i * 0.2);
        x.beginPath();
        x.arc(cx, 11.2, 1.25, 0, 7);
        x.fill();
      });
      x.globalAlpha = 1;
    } else if (g === "write") {
      x.lineWidth = 2.3;
      [
        [7.5, 5, 19],
        [12, 5, 19],
        [16.5, 5, 13],
      ].forEach(function (l, i) {
        var f = still ? 1 : wave01(k, 2.4, i * 0.45);
        x.beginPath();
        x.moveTo(l[1], l[0]);
        x.lineTo(l[1] + (l[2] - l[1]) * (0.15 + 0.85 * f), l[0]);
        x.stroke();
      });
    } else if (g === "voice") {
      var from = [8, -8, 4],
        to = [-8, 8, -12];
      [-12, 0, 12].forEach(function (tx, i) {
        x.globalAlpha = 0.55;
        x.lineWidth = 2.6;
        x.beginPath();
        x.moveTo(tx, -16);
        x.lineTo(tx, 16);
        x.stroke();
        x.globalAlpha = 1;
        var f = still ? 0 : wave01(k, 1.6, i * 0.25),
          y = from[i] + (to[i] - from[i]) * f;
        x.beginPath();
        x.arc(tx, y, 4.4, 0, 7);
        x.fill();
      });
    } else if (g === "wave") {
      [8, 18, 28, 14, 8].forEach(function (h, i) {
        var f = still ? 1 : 0.45 + 0.55 * wave01(k, 1, i % 2 ? 0.25 : 0);
        x.globalAlpha = still ? 1 : 0.65 + 0.35 * f;
        x.beginPath();
        x.roundRect(-18 + i * 8, (-h * f) / 2, 4, h * f, 2);
        x.fill();
      });
      x.globalAlpha = 1;
    } else if (g === "dots") {
      [-14, 0, 14].forEach(function (dx, i) {
        x.globalAlpha = still ? 1 : 0.35 + 0.65 * wave01(k, 1.2, i * 0.18);
        x.beginPath();
        x.arc(dx, 0, 4, 0, 7);
        x.fill();
      });
      x.globalAlpha = 1;
    }
    x.restore();
  }
  function drawApp(o, t) {
    var x = o.x,
      W = o.c.width,
      k = W / 132,
      kk = t / 1000,
      dt = Math.min(0.05, kk - o.last);
    o.last = kk;
    var L = OL[o.st] || OL.idle;
    x.clearRect(0, 0, W, W);
    x.save();
    x.scale(k, k);
    x.fillStyle = L.ring;
    x.globalAlpha = 0.07;
    x.beginPath();
    x.arc(66, 66, 64, 0, 7);
    x.fill();
    for (var i = 0; i < 5; i++) {
      var a0 = ((i * 72 + 5) * Math.PI) / 180 - Math.PI / 2,
        a1 = (((i + 1) * 72 - 5) * Math.PI) / 180 - Math.PI / 2,
        lit = i < o.steps;
      x.strokeStyle = lit ? L.ring : "#fff";
      x.globalAlpha = lit ? 1 : 0.14;
      x.lineWidth = 5;
      x.lineCap = "round";
      x.beginPath();
      x.arc(66, 66, 56, a0, a1);
      x.stroke();
    }
    x.strokeStyle = L.ring;
    x.globalAlpha = 0.28;
    x.lineWidth = 1;
    x.beginPath();
    x.arc(66, 66, 47, 0, 7);
    x.stroke();
    x.globalAlpha = 1;
    if (o.st === "listening") {
      var b = reduce ? 0 : wave01(kk, 2.2, -0.55);
      x.strokeStyle = L.ring;
      x.globalAlpha = 0.5 - 0.32 * b;
      x.lineWidth = 1.5;
      x.beginPath();
      x.arc(66, 66, 52 * (1 + 0.06 * b), 0, 7);
      x.stroke();
      x.globalAlpha = 1;
      /* the dot sphere in the orb's colour, 62% of the orb, moving at random as a voice would */
      var m = MODES.listening,
        energy = reduce ? 0.1 : m[0],
        speed = reduce ? 0 : m[1];
      o.e += (energy - o.e) * 0.06;
      o.s += (speed - o.s) * 0.06;
      var gain = 0.38,
        R = ((132 * 0.62) / 2 / (1 + gain)) * 0.94,
        spin = reduce ? 0.6 : kk * 0.45,
        sy = Math.sin(spin),
        cy2 = Math.cos(spin),
        sx = Math.sin(0.22),
        cx2 = Math.cos(0.22),
        layers = [[], [], [], []];
      for (var d = 0; d < o.count; d++) {
        o.roll[d] -= dt * o.s;
        if (o.roll[d] <= 0) {
          o.tgt[d] = Math.random() * Math.random();
          o.roll[d] = 0.25 + Math.random() * 1.4;
        }
        o.cur[d] += (o.tgt[d] - o.cur[d]) * Math.min(1, dt * (4 + o.s * 4));
        var out = 1 + gain * o.cur[d] * o.e * 1.4,
          u = o.U[d];
        var x1 = u[0] * cy2 + u[2] * sy,
          z1 = -u[0] * sy + u[2] * cy2,
          y2 = u[1] * cx2 - z1 * sx,
          z2 = u[1] * sx + z1 * cx2,
          depth = (z2 + 1) / 2;
        layers[Math.min(3, Math.floor(depth * 4))].push(
          66 + x1 * out * R,
          66 - y2 * out * R,
          (0.62 + o.cur[d] * o.e * 0.7) * (0.75 + 0.25 * depth),
        );
      }
      x.fillStyle = L.ring;
      for (var l = 0; l < 4; l++) {
        x.globalAlpha = OPAC[l];
        var a = layers[l];
        for (var j = 0; j < a.length; j += 3) {
          x.beginPath();
          x.arc(a[j], a[j + 1], a[j + 2], 0, 7);
          x.fill();
        }
      }
      x.globalAlpha = 1;
    } else {
      x.fillStyle = L.core;
      x.beginPath();
      x.arc(66, 66, 40, 0, 7);
      x.fill();
      drawGlyph(o, x, kk);
    }
    x.restore();
  }
  function frame(t) {
    for (var i = 0; i < orbs.length; i++)
      if (orbs[i].vis) (orbs[i].app ? drawApp : draw)(orbs[i], t);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
  return { makeOrb, makeAppOrb, OL, MODES };
}
