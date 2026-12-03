import test from 'node:test';
import assert from 'node:assert/strict';
import { initBoxTextReveal, initSectionHeadingReveal } from '../src/scripts/section-heading-reveal.js';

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

test('box motion observes the title and clears playing and pending states on teardown', () => {
  const page = setup();
  const makeBox = ({ top, paused = false }) => {
    const line = { getBoundingClientRect: () => ({ top, bottom: top + 44 }) };
    return {
      line,
      dataset: {},
      querySelector: () => line,
      closest: () => paused ? {} : null,
      matches: () => false,
    };
  };
  const aboveFold = makeBox({ top: 600 });
  const upcoming = makeBox({ top: 1100 });
  const paused = makeBox({ top: 1400, paused: true });
  const unseen = makeBox({ top: 1800 });
  const boxes = [aboveFold, upcoming, paused, unseen];
  const controller = new AbortController();
  let deliver;
  const observed = new Set();
  globalThis.IntersectionObserver = class {
    constructor(callback) { deliver = callback; }
    observe(line) { observed.add(line); }
    unobserve(line) { observed.delete(line); }
    disconnect() { observed.clear(); }
  };
  initBoxTextReveal({ querySelectorAll: () => boxes }, controller.signal);
  assert.deepEqual([...observed], [upcoming.line, paused.line, unseen.line]);
  const enter = box => deliver([{ target: box.line, isIntersecting: true }]);
  enter(upcoming);
  assert.equal(upcoming.dataset.boxRevealState, 'playing');
  enter(paused);
  assert.equal(paused.dataset.boxRevealState, undefined);
  assert.deepEqual([...observed], [unseen.line]);
  controller.abort();
  page.controller.abort();
  assert.equal(observed.size, 0);
  assert.deepEqual(boxes.map(box => box.dataset), [{}, {}, {}, {}]);
});
