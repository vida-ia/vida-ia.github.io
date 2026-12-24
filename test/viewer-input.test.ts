import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WheelSteps, shortcut } from '../src/viewer/input.ts';

test('shortcuts work after using the controls but not while writing', () => {
  for (const focus of ['canvas', 'body', 'radio']) {
    assert.equal(shortcut(' ', focus, false), 'toggle', focus);
    assert.equal(shortcut('.', focus, false), 'step', focus);
  }
  // Space already presses a focused button.
  assert.equal(shortcut(' ', 'button', false), null);
  assert.equal(shortcut('.', 'button', false), 'step');
  for (const focus of ['text', 'select']) {
    assert.equal(shortcut(' ', focus, false), null, focus);
    assert.equal(shortcut('.', focus, false), null, focus);
  }
  assert.equal(shortcut(' ', 'canvas', true), null);
  assert.equal(shortcut('.', 'canvas', true), 'step');
  assert.equal(shortcut('a', 'canvas', false), null);
});

test('one notch of a mouse wheel is one step', () => {
  const wheel = new WheelSteps();
  assert.deepEqual([100, 100, 80, -100, -120].map((d) => wheel.add(d, 0)), [-1, -1, -1, 1, 1]);
  assert.equal(new WheelSteps().add(3, 1), -1);
});

test('small trackpad movements add up and a change of direction starts again', () => {
  const wheel = new WheelSteps();
  const steps = Array.from({ length: 45 }, () => wheel.add(4, 0));
  assert.equal(steps.reduce((a, b) => a + b, 0), -3);
  assert.deepEqual([wheel.add(56, 0), wheel.add(-56, 0), wheel.add(-4, 0)], [0, 0, 1]);
});
