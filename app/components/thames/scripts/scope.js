/* Timers, frames and observers that all stop together when the page unmounts. */
export function createScope() {
  const controller = new AbortController();
  const { signal } = controller;
  const timeouts = new Set();
  const intervals = new Set();
  const frames = new Set();
  const observers = new Set();

  signal.addEventListener("abort", () => {
    timeouts.forEach((id) => window.clearTimeout(id));
    intervals.forEach((id) => window.clearInterval(id));
    frames.forEach((id) => window.cancelAnimationFrame(id));
    observers.forEach((observer) => observer.disconnect());
  });

  return {
    signal,
    abort: () => controller.abort(),
    setTimeout(fn, ms) {
      if (signal.aborted) return 0;
      const id = window.setTimeout(() => {
        timeouts.delete(id);
        fn();
      }, ms);
      timeouts.add(id);
      return id;
    },
    clearTimeout(id) {
      timeouts.delete(id);
      window.clearTimeout(id);
    },
    setInterval(fn, ms) {
      const id = window.setInterval(fn, ms);
      intervals.add(id);
      return id;
    },
    requestAnimationFrame(fn) {
      if (signal.aborted) return 0;
      const id = window.requestAnimationFrame((time) => {
        frames.delete(id);
        fn(time);
      });
      frames.add(id);
      return id;
    },
    IntersectionObserver: class extends window.IntersectionObserver {
      constructor(callback, options) {
        super(callback, options);
        observers.add(this);
      }
    },
  };
}
