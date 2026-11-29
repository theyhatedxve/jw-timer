import assert from 'node:assert/strict';
import { test } from 'node:test';
import { appearancePalettes } from '../src/constants/appearanceTheme';
import { contrastRatio } from '../src/frontend/utils/timerContrast';

for (const scheme of ['light', 'dark'] as const) {
  test(scheme + ' Calm Console text and controls retain readable semantic contrast', () => {
    const p = appearancePalettes[scheme];
    for (const surface of [p.canvas, p.surface, p.raised]) {
      assert.ok(contrastRatio(p.text, surface) >= 4.5);
      assert.ok(contrastRatio(p.secondary, surface) >= 4.5);
      assert.ok(contrastRatio(p.border, surface) >= 3);
    }
    assert.ok(contrastRatio(p.onBrand, p.brand) >= 4.5);
    assert.ok(contrastRatio(p.onSelection, p.selection) >= 4.5);
    assert.ok(contrastRatio(p.focus, p.selection) >= 3);
    assert.ok(contrastRatio(p.disabled, p.disabledSurface) >= 4.5);
  });
}
