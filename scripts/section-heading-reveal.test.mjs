import test from 'node:test';
import assert from 'node:assert/strict';
import { initSectionHeadingReveal } from '../src/scripts/section-heading-reveal.js';

function setup({ reduced = false, supported = true } = {}) {
  const title = top => ({
    dataset: {},
    firstElementChild: {},
    getBoundingClientRect: () => ({ top }),
    addEventListener(_type, callback) { this.finish = callback; },
  });
  const visible = title(100);
  const below = title(1000);
  const observed = new Set();
  let notify;
  let disconnected = false;
  globalThis.innerHeight = 800;
  globalThis.matchMedia = () => ({ matches: reduced });
  globalThis.IntersectionObserver = class {
    constructor(callback) { notify = callback; }
    observe(target) { observed.add(target); }
    unobserve(target) { observed.delete(target); }
    disconnect() { observed.clear(); disconnected = true; }
  };
  globalThis.window = supported ? { IntersectionObserver } : {};
  const controller = new AbortController();
  initSectionHeadingReveal({ querySelectorAll: () => [visible, below] }, controller.signal);
  return { visible, below, observed, controller, get disconnected() { return disconnected; },
    enter(isIntersecting) { notify([{ target: below, isIntersecting }]); } };
}

test('animates only new titles below the fold and releases their mask after the first reveal', () => {
  const { visible, below, observed, enter } = setup();
  assert.equal(visible.dataset.headingRevealState, undefined);
  assert.equal(below.dataset.headingRevealState, 'pending');
  assert.deepEqual([...observed], [below]);
  enter(false);
  assert.equal(below.dataset.headingRevealState, 'pending');
  enter(true);
  assert.equal(below.dataset.headingRevealState, 'visible');
  assert.equal(observed.size, 0);
  below.finish({ target: below.firstElementChild, propertyName: 'transform' });
  assert.equal(below.dataset.headingRevealState, undefined);
});

test('existing titles stay visible with reduced motion or without IntersectionObserver', () => {
  for (const options of [{ reduced: true }, { supported: false }]) {
    const { visible, below, observed } = setup(options);
    assert.deepEqual([visible.dataset, below.dataset], [{}, {}]);
    assert.equal(observed.size, 0);
  }
});

test('Astro page teardown clears pending heading states and disconnects the observer', () => {
  const page = setup();
  page.controller.abort();
  assert.equal(page.below.dataset.headingRevealState, undefined);
  assert.equal(page.disconnected, true);
});
