import { $, reduce as prefersReducedMotion } from "./lib.js";

export function mountDemo(scope, orbs) {
  const { setTimeout, clearTimeout, setInterval, requestAnimationFrame, signal } = scope;
  const { makeAppOrb, OL } = orbs;
  const reduce = prefersReducedMotion();
  const oDock = makeAppOrb($("oDock"));

  /* ---------- the demo phone ---------- */
  var SAYS = [
    {
      em: "\u2600\ufe0f",
      say: "Plan a quiet Sunday.",
      title: "Plan a quiet Sunday",
      reply:
        "Start slow: coffee on the balcony, no phone. Walk to the market around ten and cook something simple. Keep the afternoon empty on purpose, and end with a long bath and a book. Want a shopping list for the market?",
    },
    {
      em: "\ud83c\udf31",
      say: "Explain compound interest like I\u2019m ten.",
      title: "Compound interest",
      reply:
        "Imagine a plant that grows seeds, and those seeds grow more seeds. Save ten dollars and it earns a little. Next year you earn on the ten and on the little too. Time does most of the work.",
    },
    {
      em: "\u2709\ufe0f",
      say: "Help me word a hard email.",
      title: "A hard email",
      reply:
        "Lead with what you need, then the reason, then one kind line. Something like: I need to move the deadline to Friday because the data arrived late. Thanks for your patience. Want me to read it back so you can hear the tone?",
    },
    {
      em: "\ud83c\udf5d",
      say: "What can I cook with eggs, rice and spinach?",
      title: "Eggs, rice and spinach",
      reply:
        "Fried rice with a soft egg on top. Cook the rice hot, wilt the spinach in the same pan, and finish with soy sauce and a squeeze of lemon. Ten minutes, one pan.",
    },
    {
      em: "\ud83c\udf0d",
      say: "Teach me ten words in Portuguese.",
      title: "Ten Portuguese words",
      reply:
        "Start with these: ol\u00e1, obrigado, por favor, desculpa, \u00e1gua, caf\u00e9, sim, n\u00e3o, quanto custa, and tudo bem. Want me to say them slowly, one at a time?",
    },
    {
      em: "\ud83c\udf81",
      say: "Help me pick a gift for my dad.",
      title: "A gift for Dad",
      reply:
        "Ask what he does on a slow afternoon, then gift that. If it is fishing, a good thermos. If it is reading, a lamp. A thoughtful small thing beats an expensive guess. Tell me about him and I will narrow it down.",
    },
    {
      em: "\ud83e\udde0",
      say: "I can\u2019t stop thinking about tomorrow.",
      title: "Tomorrow",
      reply:
        "Say the three things you are worried about out loud, then pick one small first step for each. Worries shrink once they have a next action. Want to start with the biggest one?",
    },
    {
      em: "\ud83c\udfc3",
      say: "Plan a twenty minute workout, no equipment.",
      title: "A twenty minute workout",
      reply:
        "Four rounds of thirty seconds each: squats, push-ups, reverse lunges and a plank, with thirty seconds of rest between moves. Walk for the last two minutes to cool down.",
    },
  ];

  var live = null,
    pick = 0,
    state = "idle",
    timers = [],
    cost = 0,
    paused = false,
    playMs = 0,
    t0Listen = 0,
    phaseIdx = 0,
    curConv = null;
  var PH = [
    { title: "Sending", hint: "Finishing your recording", steps: 1, glyph: "dots" },
    { title: "Transcribing", hint: "Turning speech into text", steps: 2, glyph: "pencil" },
    { title: "Thinking", hint: "", steps: 3, glyph: "think" },
    { title: "Generating", hint: "Writing a reply", steps: 3, glyph: "write" },
    { title: "Voicing", hint: "Preparing the voice", steps: 4, glyph: "voice" },
  ];
  var convs = [
    {
      title: "Trip to Lisbon",
      when: "9:41 AM",
      last: "Stay in Alfama for the views, or Baixa if you want to walk everywhere.",
      day: 0,
    },
    {
      title: "Sourdough starter help",
      when: "Yesterday",
      last: "Feed it twice a day until it doubles within six hours.",
      day: 1,
    },
    {
      title: "Dad’s birthday ideas",
      when: "Mon",
      last: "A good thermos for his fishing trips, or a reading lamp.",
      day: 2,
    },
  ];
  var phone = $("demoPhone"),
    orbBtn = $("dOrb"),
    thread = $("dThread"),
    lbl = $("dLbl"),
    hint = $("dHint"),
    costEl = $("dCost");
  function later(fn, ms) {
    var t = setTimeout(fn, ms);
    timers.push(t);
    return t;
  }
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }
  function fmt(ms) {
    var t = Math.floor(ms / 1000);
    return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2);
  }
  setInterval(function () {
    if (state === "listening") $("dTime").textContent = fmt(performance.now() - t0Listen);
    else if (state === "speaking" && !paused) {
      playMs += 250;
      $("dPauseT").textContent = fmt(playMs);
    }
  }, 250);

  /* the dock, orb and screens all read from one place */
  var inConv = false;
  function render() {
    var st = state,
      look = st,
      steps = 0,
      glyph = "mic",
      title = "Ready",
      line = "Tap to talk",
      label = "Tap to speak";
    if (st === "idle") {
      label = inConv ? "Tap to speak" : "Start a new conversation";
    } else if (st === "listening") {
      look = "listening";
      title = "Listening";
      line = "Tap to send";
      glyph = "wave";
      label = "Send turn";
    } else if (st === "thinking") {
      var p = PH[phaseIdx];
      look = "thinking";
      steps = p.steps;
      glyph = p.glyph;
      title = p.title;
      line = p.hint;
      label = "Interrupt and speak";
    } else if (st === "speaking") {
      look = paused ? "paused" : "speaking";
      steps = 5;
      glyph = paused ? "pause" : "wave";
      title = paused ? "Paused" : "Speaking";
      line = paused ? "" : "Tap to interrupt";
      label = "Interrupt and speak";
    } else if (st === "cancelling") {
      look = "idle";
      title = "Cancelled";
      line = "";
    }
    oDock.st = look === "cancelling" ? "idle" : look;
    oDock.steps = steps;
    oDock.glyph = glyph;
    lbl.textContent = title;
    hint.textContent = line;
    lbl.style.color = look === "idle" ? "" : (OL[look] || OL.idle).ring;
    orbBtn.setAttribute("aria-label", label);
    orbBtn.classList.toggle("await", st === "idle");
    phone.classList.toggle("take", (st === "listening" && !live) || st === "cancelling");
    phone.classList.toggle("speak", st === "speaking");
    phone.classList.toggle("inconv", inConv);
    phone.classList.toggle("plus", st === "idle" && !inConv);
    $("dDot").style.background = (OL[look] || OL.idle).ring;
    $("dStatusT").textContent = st === "cancelling" ? "Cancelled" : "Tap to send";
    /* what is not on screen is not reachable: hidden screens and controls leave the tab order and the accessibility tree */
    inert($("scrHist"), inConv);
    inert($("scrConv"), !inConv);
    inert($("dExtras"), !((st === "listening" && !live) || st === "cancelling"));
    inert($("dPause"), st !== "speaking");
  }
  function inert(el, on) {
    if (on && el.contains(document.activeElement)) orbBtn.focus();
    el.inert = on;
  }
  function setState(s, idx) {
    state = s;
    if (idx !== undefined) phaseIdx = idx;
    render();
  }

  function renderHistory() {
    var h = "",
      labels = ["Today", "Yesterday", "Earlier"],
      last = -1;
    convs.forEach(function (c) {
      if (c.day !== last) {
        h += '<div class="sec">' + labels[c.day] + "</div>";
        last = c.day;
      }
      h +=
        '<div class="row"><div class="rh"><b></b><span class="rw">' +
        c.when +
        "</span></div><p></p></div>";
    });
    var box = $("hList");
    box.innerHTML = h;
    var rows = box.querySelectorAll(".row");
    convs.forEach(function (c, i) {
      rows[i].querySelector("b").textContent = c.title;
      rows[i].querySelector("p").textContent = c.last;
    });
  }
  function addMsg(role) {
    var d = document.createElement("div");
    d.className = "msg " + (role === "u" ? "u" : "a");
    d.innerHTML =
      '<div class="who">' + (role === "u" ? "You" : "Thames") + '</div><div class="t"></div>';
    thread.appendChild(d);
    while (thread.children.length > 4) thread.removeChild(thread.firstChild);
    return d.querySelector(".t");
  }
  /* words fade in one at a time, so the text feels like it is being said */
  function typeInto(el, text, speed, done) {
    var words = text.split(" "),
      i = 0;
    (function step() {
      if (i >= words.length) {
        if (done) done();
        return;
      }
      var sp = document.createElement("span");
      sp.className = "w";
      sp.textContent = (i ? " " : "") + words[i++];
      el.appendChild(sp);
      later(step, reduce ? 0 : speed);
    })();
  }
  /* a pill runs the whole turn: the line is heard as a waveform and words filling in, as in the Tube card */
  function hear(s, done) {
    var NB = 30,
      words = s.say.split(" "),
      dur = reduce ? 200 : Math.max(1800, words.length * 260);
    if (!curConv) {
      curConv = {
        title: s.title,
        when: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        last: "",
        day: 0,
        fresh: true,
      };
      thread.innerHTML = "";
      convs.unshift(curConv);
      $("dPillT").textContent = s.title;
    }
    inConv = true;
    clearTimers();
    paused = false;
    t0Listen = performance.now();
    $("dTime").textContent = "0:00";
    var d = document.createElement("div");
    d.className = "msg u live";
    d.innerHTML =
      '<div class="who">You</div><div class="wv">' +
      "<i></i>".repeat(NB) +
      '</div><div class="bub me"></div>';
    thread.appendChild(d);
    while (thread.children.length > 4) thread.removeChild(thread.firstChild);
    var bars = d.querySelectorAll(".wv i"),
      bub = d.querySelector(".bub");
    bars.forEach(function (b, i) {
      b.style.height =
        5 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 17 + ((i * 37) % 7) * 0.4 + "px";
    });
    live = { el: d, bub: bub };
    setState("listening");
    var t0 = performance.now();
    (function tick() {
      if (state !== "listening" || live === null || live.el !== d) return;
      var p = Math.min(1, (performance.now() - t0) / dur),
        nb = Math.floor(p * NB),
        nw = Math.ceil(p * words.length);
      bars.forEach(function (b, i) {
        b.style.opacity = i < nb ? 0.95 : 0.18;
      });
      bub.textContent = words.slice(0, nw).join(" ");
      bub.classList.add("show");
      if (p < 1) later(tick, 40);
      else later(done, reduce ? 0 : 350);
    })();
  }
  function startListening() {
    clearTimers();
    paused = false;
    t0Listen = performance.now();
    $("dTime").textContent = "0:00";
    setState("listening");
  }
  function goHome() {
    clearTimers();
    inConv = false;
    curConv = null;
    thread.innerHTML = "";
    renderHistory();
    setState("idle");
  }
  function send() {
    clearTimers();
    var s = SAYS[pick];
    if (!curConv) {
      curConv = {
        title: s.title,
        when: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
        last: "",
        day: 0,
        fresh: true,
      };
      thread.innerHTML = "";
      convs.unshift(curConv);
      $("dPillT").textContent = s.title;
    }
    inConv = true;
    setState("thinking", 0);
    var heard = live;
    live = null;
    if (heard) heard.el.classList.add("sent");
    later(
      function () {
        setState("thinking", 1);
      },
      reduce ? 100 : 750,
    );
    later(
      function () {
        if (!heard) addMsg("u").textContent = s.say;
        setState("thinking", 2);
      },
      reduce ? 200 : 1800,
    );
    later(
      function () {
        setState("thinking", 3);
        var el = addMsg("a");
        typeInto(el, s.reply, 55, function () {
          curConv.last = s.reply;
          setState("thinking", 4);
          later(
            function () {
              paused = false;
              playMs = 0;
              $("dPauseT").textContent = "0:00";
              setPauseUi();
              setState("speaking");
              speakDur = reduce ? 300 : Math.min(7000, s.reply.split(" ").length * 120);
              scheduleFinish();
            },
            reduce ? 100 : 900,
          );
        });
      },
      reduce ? 300 : 3000,
    );
  }
  var chipsEl = $("chips");
  chipsEl.innerHTML = "";
  /* fade and glow only on the side that still has chips to show */
  function fadeChips() {
    var wrap = chipsEl.parentNode,
      left = chipsEl.scrollLeft > 1,
      right = chipsEl.scrollLeft + chipsEl.clientWidth < chipsEl.scrollWidth - 1;
    wrap.classList.toggle("more-left", left);
    wrap.classList.toggle("more-right", right);
    chipsEl.style.setProperty("--fade-l", left ? "40px" : "0px");
    chipsEl.style.setProperty("--fade-r", right ? "40px" : "0px");
  }
  chipsEl.addEventListener("scroll", fadeChips, { passive: true, signal });
  addEventListener("resize", fadeChips, { passive: true, signal });
  SAYS.forEach(function (it, i) {
    var b = document.createElement("button");
    b.className = "chip";
    b.dataset.i = i;
    b.setAttribute("aria-pressed", i === 0);
    var e = document.createElement("span");
    e.className = "em";
    e.setAttribute("aria-hidden", "true");
    e.textContent = it.em;
    b.appendChild(e);
    b.appendChild(document.createTextNode("“" + it.say + "”"));
    chipsEl.appendChild(b);
  });
  function setPick(n) {
    pick = n;
    chipsEl.querySelectorAll(".chip").forEach(function (x) {
      var on = +x.dataset.i === n;
      x.setAttribute("aria-pressed", on);
      if (on)
        chipsEl.scrollTo({
          left: x.offsetLeft - (chipsEl.clientWidth - x.offsetWidth) / 2,
          behavior: reduce ? "auto" : "smooth",
        });
    });
  }
  /* the reply ends when its playback time runs out, and pausing stops that clock */
  var speakDur = 0,
    finishTimer = 0;
  function scheduleFinish() {
    clearTimeout(finishTimer);
    finishTimer = later(finish, Math.max(0, speakDur - playMs));
  }
  function setPauseUi() {
    var p = $("dPause");
    p.classList.toggle("paused", paused);
    p.setAttribute("aria-label", paused ? "Resume" : "Pause");
    $("dPauseG").innerHTML = paused
      ? '<path d="M2 1l8 5-8 5z"/>'
      : '<rect x="1" y="1" width="3" height="10" rx="1"/><rect x="7" y="1" width="3" height="10" rx="1"/>';
  }
  function finish() {
    var from = cost;
    cost += 0.003 + Math.random() * 0.004;
    var to = cost,
      t0 = performance.now();
    costEl.classList.add("tick");
    (function roll(t) {
      var p = Math.min(1, (t - t0) / 700);
      costEl.textContent = "$" + (from + (to - from) * p).toFixed(3);
      if (p < 1) requestAnimationFrame(roll);
      else
        later(function () {
          costEl.classList.remove("tick");
        }, 500);
    })(t0);
    setPick((pick + 1) % SAYS.length);
    paused = false;
    setState("idle");
  }
  /* the orb is the one control, as in the app */
  orbBtn.addEventListener(
    "click",
    function () {
      if (state === "idle") startListening();
      else if (state === "listening") {
        if (live) live.el.querySelector(".bub").textContent = SAYS[pick].say;
        send();
      } else if (state === "thinking" || state === "speaking") {
        /* an interrupt keeps what was written so far and starts the next spoken turn */
        clearTimers();
        var els = thread.querySelectorAll(".msg.a .t"),
          last = els[els.length - 1];
        if (last && !last.textContent) last.parentNode.remove();
        if (curConv && !curConv.last) curConv.last = "Interrupted";
        startListening();
      }
    },
    { signal },
  );
  $("dPause").addEventListener(
    "click",
    function () {
      if (state !== "speaking") return;
      paused = !paused;
      if (paused) clearTimeout(finishTimer);
      else scheduleFinish();
      setPauseUi();
      render();
    },
    { signal },
  );
  $("dCancel").addEventListener(
    "click",
    function () {
      if (state !== "listening") return;
      clearTimers();
      if (live) {
        live.el.remove();
        live = null;
      }
      setState("cancelling");
      later(
        function () {
          setState("idle");
        },
        reduce ? 0 : 1100,
      );
    },
    { signal },
  );
  $("dBack").addEventListener(
    "click",
    function () {
      if (state === "idle") goHome();
    },
    { signal },
  );
  $("dNew").addEventListener(
    "click",
    function () {
      if (state === "idle") {
        goHome();
        later(startListening, reduce ? 0 : 450);
      }
    },
    { signal },
  );
  document.querySelectorAll("#chips .chip").forEach(function (b) {
    b.addEventListener(
      "click",
      function () {
        if (state === "cancelling") return;
        /* a pill cuts in on a reply the same way the orb does */
        if (state === "thinking" || state === "speaking") {
          clearTimers();
          var els = thread.querySelectorAll(".msg.a .t"),
            last = els[els.length - 1];
          if (last && !last.textContent) last.parentNode.remove();
          if (curConv && !curConv.last) curConv.last = "Interrupted";
        } else if (state === "listening" && live) {
          live.el.remove();
          live = null;
        }
        setPick(+b.dataset.i);
        hear(SAYS[pick], send);
      },
      { signal },
    );
  });
  fadeChips();
  renderHistory();
  setState("idle");
}
