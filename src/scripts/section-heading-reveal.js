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
