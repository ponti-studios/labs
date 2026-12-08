import { mountDemo } from "./demo.js";
import { mountHero } from "./hero.js";
import { mountInvite } from "./invite.js";
import { createOrbs } from "./orbs.js";
import { createScope } from "./scope.js";
import { mountTube } from "./tube.js";
import { mountWatch } from "./watch.js";
import { mountYours } from "./yours.js";

/** Brings the static page to life and returns the function that shuts it all down. */
export function mountThames(root) {
  const scope = createScope();
  const orbs = createOrbs(scope);
  root.classList.add("js");
  mountHero(scope, orbs);
  mountDemo(scope, orbs);
  mountWatch(scope, orbs);
  mountTube(scope);
  mountYours(scope);
  mountInvite(scope);
  playWhenSeen(scope, root.querySelector("video"));
  return scope.abort;
}

/* the clip is only fetched once it scrolls into view */
function playWhenSeen(scope, video) {
  if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  new scope.IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) video.play().catch(() => {});
    else video.pause();
  }).observe(video);
}
