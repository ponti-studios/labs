import { $, reduce } from './lib.js';
import { makeOrb } from './orbs.js';

const oHero = makeOrb($('oHero'), 760, 1.05);
makeOrb($('oLogo'), 90, 3.4);
makeOrb($('oEnd'), 380, 1.5);
oHero.mode = 'speaking';
setTimeout(() => { oHero.mode = 'idle'; }, 2200);

/* ---------- reveal on scroll ---------- */
var rv = document.querySelectorAll('.rv');
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
  rv.forEach(function (e) { io.observe(e); });
} else rv.forEach(function (e) { e.classList.add('in'); });

/* hero orb drifts and shrinks as you scroll away */
var heroBox = $('heroOrbBox');
function heroScroll() {
  if (reduce) return;
  var p = Math.min(1, scrollY / (innerHeight * .9));
  heroBox.style.transform = 'translateY(' + (p * 60) + 'px) scale(' + (1 - p * .2) + ')';
  heroBox.style.opacity = 1 - p * .6;
}

let tick = false;
addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; heroScroll(); }); }, { passive: true });
heroScroll();
