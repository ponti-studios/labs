import { $, reduce as prefersReducedMotion } from "./lib.js";

export function mountHero(scope, orbs) {
  const { setTimeout, requestAnimationFrame, IntersectionObserver, signal } = scope;
  const { makeOrb } = orbs;
  const reduce = prefersReducedMotion();
  const oHero = makeOrb($("oHero"), 760, 1.05);
  makeOrb($("oLogo"), 90, 3.4);
  makeOrb($("oEnd"), 380, 1.5);
  oHero.mode = "speaking";
  setTimeout(() => {
    oHero.mode = "idle";
  }, 2200);

  /* ---------- reveal on scroll ---------- */
  var rv = document.querySelectorAll(".thames .rv");
  var io = new IntersectionObserver(
    function (en) {
      en.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  rv.forEach(function (e) {
    io.observe(e);
  });

  /* hero orb drifts and shrinks as you scroll away */
  var heroBox = $("heroOrbBox");
  function heroScroll() {
    if (reduce) return;
    var p = Math.min(1, scrollY / (innerHeight * 0.9));
    heroBox.style.transform = "translateY(" + p * 60 + "px) scale(" + (1 - p * 0.2) + ")";
    heroBox.style.opacity = 1 - p * 0.6;
  }

  let tick = false;
  addEventListener(
    "scroll",
    () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        heroScroll();
      });
    },
    { passive: true, signal },
  );
  heroScroll();
}
