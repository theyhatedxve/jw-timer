import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  createTimer,
  next,
  pause,
  start,
} from '../src/backend/domain/timer/timer';

import { countdownColor, timerProgressPercent, fullscreenColors, fullscreenDisplayColors, fullscreenDigitSize, minimumDigitScale } from '../src/frontend/utils/timerPresentation';
import { contrastRatio, compositeColor, readableTimerColor, dialSectorOpacity } from '../src/frontend/utils/timerContrast';
import { DEFAULT_FULLSCREEN_TIMER } from '../src/backend/domain/timer/fullscreenTimer';

test('Ready has no elapsed progress', () => {
  assert.equal(timerProgressPercent(createTimer(1000), 5000), 0);
});

test('running progress uses the existing monotonic timer', () => {
  const timer = start(createTimer(1000), 100);

  assert.equal(timerProgressPercent(timer, 350), 25);
  assert.equal(timerProgressPercent(timer, 1099), 99);
});

test('paused progress does not grow while paused', () => {
  const timer = pause(start(createTimer(1000), 100), 350);

  assert.equal(timerProgressPercent(timer, 5000), 25);
});

test('zero and overtime cap visual progress without changing timer state', () => {
  const timer = start(createTimer(1000), 100);
  const original = { ...timer };

  assert.equal(timerProgressPercent(timer, 1100), 100);
  assert.equal(timerProgressPercent(timer, 5100), 100);
  assert.deepEqual(timer, original);
});

test('finishing early does not pretend all allotted time elapsed', () => {
  const timer = next(start(createTimer(1000), 100), 350, [1000]);

  assert.equal(timer.status, 'completed');
  assert.equal(timerProgressPercent(timer, 5000), 25);
});

test('fullscreen defaults match the dark reference and preserve custom colors', () => {
  const defaults = fullscreenColors(DEFAULT_FULLSCREEN_TIMER);
  assert.equal(defaults.background, '#122C34');
  assert.equal(defaults.digits, '#FFFFFF');
  const custom = {
    ...DEFAULT_FULLSCREEN_TIMER,
    background: '#FFFFFF', digits: '#123456', overtime: '#A10020',
  };
  const original = { ...custom };
  const colors = fullscreenColors(custom);
  assert.equal(colors.background, '#FFFFFF');
  assert.equal(colors.digits, '#123456');
  assert.equal(colors.overtime, '#A10020');
  assert.deepEqual(custom, original);
});

test('fullscreen digit sizing fits portrait, landscape, overtime, and large text', () => {
  const small = fullscreenDigitSize(360, 300, '04:55', 1, 'small');
  const standard = fullscreenDigitSize(360, 300, '04:55', 1, 'standard');
  const large = fullscreenDigitSize(360, 300, '04:55', 1, 'large');
  assert.ok(small < standard && standard < large);
  assert.ok(large * 5 * 0.62 <= 360 + 1e-6);
  assert.ok(fullscreenDigitSize(360, 300, '+123:45', 1, 'standard') < standard);
  const scaled = fullscreenDigitSize(360, 300, '04:55', 1.3, 'standard');
  assert.ok(scaled < standard);
  assert.ok(scaled * 1.3 * 5 * 0.62 <= 360 + 1e-6);
  const landscape = fullscreenDigitSize(800, 160, '04:55', 1, 'large');
  assert.ok(landscape * 1.1 + 32 <= 160 + 1e-6);
});

test('countdown colors change at exactly 10% remaining and at zero', () => {
  assert.equal(countdownColor(600_000, 600_000), '#7DE36D');
  assert.equal(countdownColor(60_001, 600_000), '#7DE36D');
  assert.equal(countdownColor(60_000, 600_000), '#FFE079');
  assert.equal(countdownColor(1, 600_000), '#FFE079');
  assert.equal(countdownColor(0, 600_000), '#FF6B6B');
  assert.equal(countdownColor(-5000, 600_000), '#FF6B6B');
});

test('countdown colors follow short timers and retain thresholds while paused', () => {
  const running = start(createTimer(1000), 100);
  const stopped = pause(running, 1000);
  assert.equal(countdownColor(stopped.durationMs - stopped.elapsedBeforeMs, stopped.durationMs), '#FFE079');
  assert.equal(countdownColor(101, 1000), '#7DE36D');
  assert.equal(countdownColor(100, 1000), '#FFE079');
  assert.equal(countdownColor(0, 1000), '#FF6B6B');
  for (const remaining of [NaN, Infinity, -Infinity]) {
    assert.equal(countdownColor(remaining, 1000), '#FF6B6B');
  }
});

test('sRGB contrast uses linearized channels and opaque compositing', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  assert.ok(Math.abs(contrastRatio('#FF0000', '#FFFFFF') - 3.9985) < 0.001);
  assert.equal(compositeColor('#FFFFFF', '#000000', 0), '#000000');
  assert.equal(compositeColor('#FFFFFF', '#000000', 1), '#FFFFFF');
  assert.equal(compositeColor('#FFFFFF', '#000000', 0.5), '#808080');
});

test('semantic countdown colors adapt to actual backgrounds without shifting thresholds', () => {
  for (const background of ['#FFFFFF', '#122C34', '#16323B', '#000000', '#737373', '#808080', '#999999', '#FFFF00', '#7DE36D', '#FFE079', '#FF6B6B']) {
    const normal = countdownColor(60_001, 600_000, background);
    const warning = countdownColor(60_000, 600_000, background);
    const overtime = countdownColor(0, 600_000, background);
    for (const foreground of [normal, warning, overtime]) {
      assert.ok(contrastRatio(foreground, background) >= 3.1, foreground + ' on ' + background);
      const channels = [1, 3, 5].map(offset => parseInt(foreground.slice(offset, offset + 2), 16));
      assert.ok(Math.max(...channels) - Math.min(...channels) >= 32, 'State hue must not collapse to a neutral');
    }
    assert.notEqual(normal, warning);
    assert.notEqual(warning, overtime);
    assert.equal(countdownColor(1, 600_000, background), warning);
    assert.equal(countdownColor(-1, 600_000, background), overtime);
    assert.equal(countdownColor(60_000.1, 600_000, background), normal);
  }
  assert.equal(countdownColor(60_001, 600_000, '#122C34'), '#7DE36D');
});

test('dial sector and local background halos contrast on covered and uncovered surfaces', () => {
  for (const background of ['#FFFFFF', '#122C34', '#000000', '#808080', '#00FF00', '#FFE079', '#FF6B6B']) {
    for (const remaining of [600_000, 60_000, 0, -1]) {
      const foreground = countdownColor(remaining, 600_000, background);
      const opacity = dialSectorOpacity(foreground, background);
      assert.ok(opacity >= 0.65 && opacity <= 1);
      const sector = compositeColor(foreground, background, opacity);
      // Hands/text are drawn over an opaque, local copy of the exact background.
      assert.ok(contrastRatio(foreground, background) >= 3.1);
      assert.ok(contrastRatio(background, sector) >= 3);
      const label = readableTimerColor('#B8E8DE', background);
      assert.ok(contrastRatio(label, background) >= 4.5);
    }
  }
});

test('rendered detail corrections do not mutate saved fullscreen colors', () => {
  const preferences = { ...DEFAULT_FULLSCREEN_TIMER, background: '#FFFFFF', digits: '#FFFFFF' };
  const original = { ...preferences };
  const palette = fullscreenColors(preferences);
  const rendered = fullscreenDisplayColors(preferences);
  for (const color of [rendered.digits, rendered.muted, rendered.overtime]) {
    assert.ok(contrastRatio(color, rendered.background) >= 4.5);
  }
  assert.equal(rendered.background, preferences.background);
  assert.equal(palette.digits, '#FFFFFF');
  assert.deepEqual(preferences, original);
});

test('light-background countdown shades retain green, yellow and red channel ordering', () => {
  const rgb = (hex: string) => [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16));
  const [greenR = 0, greenG = 0, greenB = 0] = rgb(countdownColor(1000, 1000, '#FFFFFF'));
  const [yellowR = 0, yellowG = 0, yellowB = 0] = rgb(countdownColor(100, 1000, '#FFFFFF'));
  const [redR = 0, redG = 0, redB = 0] = rgb(countdownColor(0, 1000, '#FFFFFF'));
  assert.ok(greenG > greenR && greenG > greenB);
  assert.ok(yellowR >= yellowG && yellowG > yellowB);
  assert.ok(redR > redG && redR > redB);
});

test('native fitting retains large-text countdown sizing at supported font scales', () => {
  for (const fontScale of [0.85, 1, 1.3, 2]) {
    const fitted = fullscreenDigitSize(120, 80, '+123:45', fontScale, 'small');
    for (const size of [fitted, 56, 64, 96, 240]) {
      const minimum = minimumDigitScale(size, fontScale);
      assert.ok(minimum >= 0.3 && minimum <= 1);
      assert.ok(size * minimum * fontScale >= 20 - 1e-6);
    }
  }
});
