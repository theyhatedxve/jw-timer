# Calm Console / Dark Console design system

Owner approved Concept 2.0 on 2026-11-29. The source pack SPEC.md and four Light/Dark
boards replace the prior visual direction. Implementation is incremental: shared
foundation first; existing screen compositions are adapted in later approved batches.
See docs/superpowers/plans/2026-11-29-calm-console-redesign.md for ownership, palette
roles, feature preservation and owner verification.

The existing theme provider remains authoritative. App palettes are teal/mint with
light off-white or near-black screens, readable native text, 14dp control corners
and 20dp shared card corners. Decorative dividers differ from control boundaries.
The light control border is darkened to #768A83 for raised-surface contrast.
No fullscreen preferences, semantic countdown colors or timer logic are changed
by the foundation. Saved custom colors retain their existing render policies.

Reference images are visual targets; existing behavior and current owner decisions
remain authoritative. No skip/swipe controls or sample programs are added from
mockups. The prior notes below are historical or retained behavior records; the
approved Concept 2.0 governs visual conflicts.

## Previous Quiet Focus records

# Quiet Focus design system

The owner-supplied Quiet Focus references are the visual authority for the
current screen redesigns. This records the established app identity; it
does not authorize unrelated changes.

## Visual language

Soft app surfaces, teal actions, mint accents, muted secondary text,
generous grouping, and Lucide React Native icons with a 2-unit stroke. Native platform sans
and tabular countdown digits suit the operating interface. Home's meeting
card and the Timer card use dark ink surfaces.

## Fullscreen display

- The supplied portrait and landscape references govern this surface.
- Use a plain dark stage, huge centered countdown, meeting/part identity,
  a text status badge, allotted time, and optional elapsed progress.
- Portrait: exit/status at the top, centered content, two control buttons,
  followed by a full-width View program action.
- Landscape: meeting/part at top-left, status at top-right, centered digits,
  and Resume/Pause, Restart part, Program, and Exit on the bottom row.
- Keep the normal Timer screen unchanged by fullscreen layout work.
- Use existing handlers and saved preferences. No automatic start or advance.
- Dark defaults are independent of app light/dark appearance. Explicit
  background, digit, and overtime customizations retain precedence.
- Tokens live in src/constants/timerTheme.ts; avoid decorative effects
  that compete with countdown legibility.

## Responsive and accessible behavior

Use the measured digit region and font scale to fit numerals without
clipping. Support long part titles and scrolling on short displays.
Controls retain 48 dp minimum touch targets. Program selection stays
unavailable while timing is running. Android Back always exits fullscreen.
Status text and overtime prefixes supplement color.

## Verification

The owner runs tests, builds, emulator/device interaction, and screenshot
verification under docs/Specific-Chat-Step-Instructions-Only.md.
Source checks are not proof of visual fidelity or Android runtime behavior.

## Onboarding reference

The owner's 2026-11-27 onboarding image governs this surface: teal welcome
with a book/stopwatch mark and feature rows; two centered feature pages
with large native UI previews; and a ready page with mint building artwork.
Use src/constants/onboardingTheme.ts for reference colors. Light feature
pages use a near-white surface; dark mode preserves readable equivalents.
Welcome stays dark teal. Three progress dots represent the intro pages;
the final setup choice is separate. Landscape places artwork beside copy.

## Congregation profile reference

The owner's 2026-11-27 profile reference uses an illustrated mint header,
rounded bordered field groups, icon-led inputs, full-width language radio
choices and a teal primary action. Reuse the existing meeting-hall asset.
Keep review summaries in the same visual system. Current appearance tokens
govern both themes; narrow screens and large text stack the header artwork.

## Brand logo

Use assets/app-icon.png for the launcher and in-app logo. The owner-supplied
teal workbook-and-stopwatch mark is used without its external wordmark.
General UI icons continue to use Lucide React Native.


## Approved countdown readability refinement (2026-11-29)

Semantic countdown colors override custom countdown digits: green above 10%,
yellow for positive remaining time at or below 10%, red at zero/overtime.
The actual surface determines the rendered shade. Custom backgrounds stay intact;
title/detail preferences remain saved and adjust only at render time if needed
for readable contrast. This supersedes earlier default-white countdown wording.

Large bold digits retain at least 20 logical units after native fitting/font
scaling. Ordinary text targets 4.5:1; digits and essential graphics target 3.1:1.
Analog sectors target 3.05:1 against the background after compositing. Exact
background-colored outlines are confined to dial marks, hands and letters;
the dial has no full backing. Preview and live faces share these policies.

AppButton supports primary and secondary actions. Apply secondary styling to
paired dismissal actions without changing other callers or selected semantics.

Source implementation is present; tests, visual hue recognition, rendered
contrast, compact layouts and accessibility evidence remain owner-run and pending.


## Source cleanup after Calm Console redesign

Historical onboardingTheme/OnboardingArtwork and meeting-hall references above
are superseded by the current themed PNG implementation. Unused native preview
artwork and the old hall asset have been removed. Active bundled artwork remains
in src/frontend/assets/illustrations. Editable SVG sources and unused design
variants remain under assets/illustrations; byte-identical runtime PNG copies
were removed from that source folder.
