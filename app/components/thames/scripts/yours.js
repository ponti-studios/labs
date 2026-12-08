import { $, reduce as prefersReducedMotion } from "./lib.js";

export function mountYours(scope) {
  const { setTimeout, IntersectionObserver, signal } = scope;
  const reduce = prefersReducedMotion();
  /* ---------- yours ---------- */
  /* a deleted fact leaves the tab order and the accessibility tree as it starts to fade; focus moves on first */
  document.querySelectorAll("#facts .fact button").forEach(function (b) {
    b.addEventListener(
      "click",
      function () {
        var row = b.parentNode,
          next = [].slice
            .call(document.querySelectorAll("#facts .fact:not(.gone) button"))
            .filter(function (x) {
              return x !== b;
            })[0];
        (next || $("memSw")).focus();
        row.inert = true;
        row.setAttribute("aria-hidden", "true");
        row.classList.add("gone");
      },
      { signal },
    );
  });
  var memSw = $("memSw");
  memSw.addEventListener(
    "click",
    function () {
      var on = memSw.getAttribute("aria-checked") !== "true";
      memSw.setAttribute("aria-checked", on);
      $("facts").style.opacity = on ? 1 : 0.35;
      $("facts").style.transition = "opacity .4s";
      /* turning memory back on brings back the facts that were deleted, one after another */
      if (on)
        document.querySelectorAll("#facts .fact.gone").forEach(function (row, i) {
          setTimeout(
            function () {
              row.classList.remove("gone");
              row.inert = false;
              row.removeAttribute("aria-hidden");
            },
            reduce ? 0 : 140 * (i + 1),
          );
        });
    },
    { signal },
  );
  var meterDone = false;
  new IntersectionObserver(
    function (en, ob) {
      if (en[0].isIntersecting && !meterDone) {
        meterDone = true;
        $("mBar").style.width = "3.4%";
        ob.disconnect();
      }
    },
    { threshold: 0.5 },
  ).observe($("mBar"));
}
