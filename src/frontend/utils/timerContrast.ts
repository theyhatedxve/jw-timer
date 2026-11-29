/** Opaque sRGB colors used by the timer presentation; saved preferences stay untouched. */
function channels(hex: string): readonly number[] {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('Invalid timer color');
  return [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16));
}

function hexColor(rgb: readonly number[]): string {
  return '#' + rgb.map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function luminance(hex: string): number {
  const linear = channels(hex).map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return (linear[0] ?? 0) * 0.2126 + (linear[1] ?? 0) * 0.7152 + (linear[2] ?? 0) * 0.0722;
}

export function contrastRatio(first: string, second: string): number {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function compositeColor(foreground: string, background: string, opacity: number): string {
  if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) throw new Error('Invalid timer opacity');
  const back = channels(background);
  return hexColor(channels(foreground).map((channel, index) =>
    channel * opacity + (back[index] ?? 0) * (1 - opacity),
  ));
}

function adjustedColor(preferred: string, background: string, minimumRatio: number): string {
  if (contrastRatio(preferred, background) >= minimumRatio) return preferred;
  for (let percent = 1; percent <= 100; percent += 1) {
    for (const endpoint of ['#000000', '#FFFFFF']) {
      const candidate = compositeColor(endpoint, preferred, percent / 100);
      if (contrastRatio(candidate, background) >= minimumRatio) return candidate;
    }
  }
  // For any opaque sRGB surface at least one endpoint exceeds 4.5:1.
  return contrastRatio('#000000', background) >= minimumRatio ? '#000000' : '#FFFFFF';
}

/** Preserve usable details; otherwise adjust their shade to the ordinary-text threshold. */
export function readableTimerColor(preferred: string, background: string): string {
  return adjustedColor(preferred, background, 4.5);
}

/** Large digits and essential hands need 3:1; a margin also supports the sector composite. */
export function readableCountdownColor(preferred: string, background: string): string {
  return adjustedColor(preferred, background, 3.1);
}

/** Keep the existing translucent sector unless its actual composite needs more opacity. */
export function dialSectorOpacity(foreground: string, background: string): number {
  for (let percent = 65; percent <= 100; percent += 1) {
    // A small margin covers 8-bit rounding versus native SVG compositing.
    if (contrastRatio(compositeColor(foreground, background, percent / 100), background) >= 3.05) {
      return percent / 100;
    }
  }
  return 1;
}
