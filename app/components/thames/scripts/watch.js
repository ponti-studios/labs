import { $ } from "./lib.js";

export function mountWatch(scope, orbs) {
  const { setTimeout, clearTimeout, signal } = scope;
  const { makeOrb } = orbs;
  const oWatch = makeOrb($("oWatch"), 260, 1.4);

  /* ---------- Watch ---------- */
  var watch = $("watchFace"),
    wLbl = $("wLbl"),
    wState = "idle",
    wTimer = 0;
  watch.addEventListener(
    "click",
    function () {
      /* while it thinks or plays there is nothing to tap; the pending step must not be cleared */
      if (wState === "thinking" || wState === "speaking") return;
      clearTimeout(wTimer);
      if (wState === "idle") {
        wState = "listening";
        oWatch.mode = "listening";
        wLbl.textContent = "Listening";
        watch.classList.add("listening");
      } else if (wState === "listening") {
        wState = "thinking";
        oWatch.mode = "thinking";
        wLbl.textContent = "Thinking";
        watch.classList.remove("listening");
        wTimer = setTimeout(function () {
          wState = "speaking";
          oWatch.mode = "speaking";
          wLbl.textContent = "Playing on iPhone";
          wTimer = setTimeout(function () {
            wState = "idle";
            oWatch.mode = "idle";
            wLbl.textContent = "Tap to talk";
          }, 3200);
        }, 1200);
      }
    },
    { signal },
  );
}
