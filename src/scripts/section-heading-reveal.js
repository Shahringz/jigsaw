// Add a one-time masked rise to section titles only. Existing card, masthead,
// illustration, and scroll-linked wordmark motion uses its own hooks.
export function initSectionHeadingReveal(main, signal) {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const titles = [...main.querySelectorAll("[data-section-heading-reveal]")];
  const pending = titles.filter(title => title.getBoundingClientRect().top >= innerHeight);
  if (!pending.length) return;

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.dataset.headingRevealState = "visible";
      observer.unobserve(target);
    }
  });

  for (const title of pending) {
    title.dataset.headingRevealState = "pending";
    title.addEventListener("transitionend", event => {
      if (event.target === title.firstElementChild && event.propertyName === "transform" &&
          title.dataset.headingRevealState === "visible") delete title.dataset.headingRevealState;
    }, { signal });
    observer.observe(title);
  }
  signal.addEventListener("abort", () => {
    observer.disconnect();
    for (const title of pending) delete title.dataset.headingRevealState;
  }, { once: true });
}

// Observe the text, not the card edge: a tall cover can enter long before its
// title. Keep all copy on the page and avoid splitting connected RTL glyphs.
export function initBoxTextReveal(main, signal) {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const pending = new Map();
  const timers = new Map();
  const finish = box => {
    clearTimeout(timers.get(box));
    timers.delete(box);
    delete box.dataset.boxRevealState;
  };
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !pending.has(target)) continue;
      const box = pending.get(target);
      observer.unobserve(target);
      pending.delete(target);
      if (box.closest('[data-motion="paused"], [data-jj-filtered]') ||
          box.matches(":focus-within") || target.getBoundingClientRect().bottom <= 0) {
        finish(box);
        continue;
      }
      box.dataset.boxRevealState = "playing";
      // Release the mask even if the user pauses motion or filters mid-reveal.
      timers.set(box, setTimeout(() => finish(box), 850));
    }
  }, { threshold: .12 });

  for (const box of main.querySelectorAll("[data-box-text-reveal]")) {
    const line = box.querySelector("[data-box-line]");
    if (!line || line.getBoundingClientRect().top < innerHeight) continue;
    box.dataset.boxRevealState = "pending";
    pending.set(line, box);
    observer.observe(line);
  }
  signal.addEventListener("abort", () => {
    observer.disconnect();
    for (const box of pending.values()) finish(box);
    for (const box of timers.keys()) finish(box);
    pending.clear();
  }, { once: true });
}
