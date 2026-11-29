# Calm Console / Dark Console Implementation Plan

Status: all seven UI batches implemented; owner reported each batch completed. Final release validation remains pending.
Mode: Operate, native Android. No app/domain behavior or schema changes.
Visual authority: SPEC.md Concept2.0 and four boards under the owner's
Downloads/JW_Timer_Quiet_Focus_V2_Design_Pack/New folder. Concept1 is historical.

## Preservation contract
Keep existing React Native/Expo/NativeWind/Lucide/SQLite/navigation stack.
One existing AppearanceProvider owns Light/Dark/System persistence and scheme.
No theme switch remounts timer/navigation owners or changes drafts, checkpoints or programs.
Keep full current Midweek workbook issue import and monthly Weekend import;
these newer owner decisions supersede the pack's older current-week wording.
Keep raw timer thresholds, background/recovery rules, local saves and update validation.
Keep fullscreen overrides independent; foundation does not change fullscreen palette or digits.
Reference Skip/swipe/sample text are not instructions to restore removed behavior or add fake data.
Owner alone runs tests/builds/apps/screenshots. No push, publish or release signing changes.
Use branch ui/calm-console-redesign. Preserve unrelated missing developer-tool references.

## Sequence and exclusive ownership
One writer per batch; source review before owner validation. No concurrent shared-file edits.
1. Shared semantic palettes, fields, buttons, cards and navigation.
2. Home composition and matching offline illustration assets.
3. Meetings summaries, source choices, readable rows and existing edit/import actions.
4. Timer and agenda composition using existing engine/commands/session editor.
5. Fullscreen portrait/landscape and customization across all display modes.
6. Settings, appearance, profile, PDF import, backups, updates and reset views.
7. Four onboarding pages, matching themed assets and optional setup.
8. Final feature parity, owner screenshots/accessibility/lifecycle and complete test suite.

## Foundation file ownership
- src/constants/appearanceTheme.ts: semantic scheme palettes.
- src/constants/theme.ts: shared button corner dimension only.
- AppearanceContext.tsx and tailwind.config.js: bind same resolved scheme to semantic variables.
- common/AppButton.tsx: primary/secondary/selected/disabled presentation, existing callbacks.
- common/AppInput.tsx: focus/disabled presentation, preserve caller events and style precedence.
- common/AppCard.tsx: decorative divider distinction.
- TabNavigator.tsx, tabs.styles.ts and useTabLayout.ts: tinted selection, readable labels,
  installed navigator's actual pressable dimensions, safe areas and font scaling.
- tests/calmConsoleTheme.test.ts: meaningful semantic contrast checks, owner-run.

Primary foreground stays white in Light and dark ink on mint in Dark. Selected buttons
use onSelection; disabled buttons use dedicated ink/surface without reducing opacity.
Control borders stay distinct from decorative dividers. Light control border is #768A83,
slightly darker than proposed #82958F for raised-surface contrast. Buttons14dp, shared
cards20dp. Caller-specific rounded cards/styles are adapted in their screen batches.

NativeWind4.2.7 already supports vars(); reuse that API. No dependency upgrade.
Images are available in the sibling JW_Timer_Assets/JW_Timer_Assets light/dark folders.
Later asset integration uses literal PNG require paths, native text/controls and offline bundles.
The app logo remains the supplied workbook/stopwatch brand; illustration changes are separate.

## Owner acceptance for foundation
- npm.cmd run typecheck
- npx.cmd --no-install tsx --test tests/appearance.test.ts tests/calmConsoleTheme.test.ts
- Switch Light/Dark/System, cold launch and change Android scheme while running.
- Verify selected/disabled controls and input validation/focus/caller events in both themes.
- Verify actual tab touch areas, narrow portrait, landscape rail, 200% font and TalkBack.
- Confirm running timer/history, input drafts and saved fullscreen colors survive theme changes.
Source/static PASS is not rendered or release approval. Fullscreen customization and business
logic are not redesigned in this first batch.


Foundation source gate: PASS after correcting the installed navigator touch/label
height budget. Static syntax parse10files: zero diagnostics. Owner automated,
visual and accessibility checks remain pending. No tests/builds run by agent.


## Home batch execution

Foundation checks completed as owner-reported. Home source composition now uses
the supplied hero backgrounds, existing real next-meeting data, quick-access
tiles, retained checkpoint/session wording and profile summary/shortcut. Two
PNG assets are bundled with literal requires; no dynamic import/network asset
is used. HomeService/useHomeDashboard and route handlers remain unchanged.

Static syntax: five changed TypeScript files, zero diagnostics. Scoped diff
whitespace check passed. Owner commands: npm.cmd run typecheck;
npx.cmd --no-install tsx --test tests/home.test.ts tests/homeService.test.ts.
Rendered Light/Dark, narrow/large text, TalkBack and offline evidence pending.

Home source gate: PASS after correcting two encoded separators. Visual/device
checks remain pending. No tests, typecheck, build or app launch were run.


Home device follow-up: owner screenshot showed artwork occupying the vertical
content flow and displacing text/actions. Background now sits inside an explicitly
absolute, noninteractive wrapper; Image width/height are100percent of that bounded
layer. Card height remains content-driven. No data/handlers changed. Static syntax
passed; owner visual rerun pending.


## Meetings batch execution

Owner reported Home checks complete. Meetings now uses themed segmented tabs,
Lucide calendar navigation, a saved-program summary, source choices when needed
and numbered rows with allotted time below the title. Existing model commands,
part editor/removal, import cancellation and Open timer behavior are preserved.
No services, persistence, timer logic or import discovery rules changed.

Source gate: PASS after correcting the summary action's accessible label. Static
syntax parse of four changed TypeScript files: zero diagnostics. Scoped diff
whitespace checks passed. Owner automated and rendered checks remain pending:
- npm.cmd run typecheck
- npx.cmd --no-install tsx --test tests/meetingPlanning.test.ts tests/meetingWeek.test.ts tests/meetingCalendar.test.ts
- Light/Dark, narrow and large text, TalkBack, calendar/source selection, part
  editing/removal, WOL/PDF import and cancellation, Open timer.

Next bounded batch: Timer and agenda, after owner validation.


## Timer and agenda batch execution

Owner reported Meetings checks complete and authorized this next bounded batch.
The regular Timer now follows the approved console hierarchy: deep-green stage,
part position, dominant digits, title/allotment, progress, primary running control
and quieter restart/fullscreen actions. Next part remains selectable only under
its existing rules. Time facts use a wrapping row. Agenda uses calm section
headings, numbered parts, explicit selected styling and the existing part menu.

Source gate: PASS from the finish-gate reviewer. Six changed TypeScript files
parsed with zero syntax diagnostics. Fullscreen rendering files, engine, hooks,
services and persistence are unchanged. Shared control changes are confined to
the regular presentation; independent fullscreen preferences retain precedence.
Ruling: skip Graphify query/update at the owner's explicit request. Keep owner-only
test execution and stop after this approved screen batch.

Owner acceptance remains pending:
- npm.cmd run typecheck
- npx.cmd --no-install tsx --test tests/timer.test.ts tests/timerProgram.test.ts tests/timerAgenda.test.ts tests/timerPartPresentation.test.ts tests/timerPresentation.test.ts
- Both themes; long titles; narrow and 200 percent text; TalkBack; chooser locks;
  session edits; agenda menu and confirmed reset; threshold colors; estimate
  continuity while paused/overtime; fullscreen portrait/landscape regression.

Next bounded batch: Fullscreen design after owner validation.


## Fullscreen batch execution

Owner reported Timer/agenda checks complete and requested Graphify again.
Fullscreen defaults now follow the Calm Console green stage and mint primary
action with dark ink. Restart/Program are quieter; actions wrap and retain 48 dp
touch areas. Portrait Exit is top-right, landscape placement remains beside
status. Decorative landscape rail removed; meeting title retains natural case.
Existing sizing, analog geometry, customization, preview, commands and locks remain.

Source gate: PASS. Four changed TypeScript files parsed without syntax diagnostics.
Scoped whitespace checks passed. Owner typecheck, tests and visual proof remain
pending. No tests, typecheck, builds or app launches were run by the agent.
Graph query initially failed because the saved index was absent. AST-only update
rebuilt 2461 nodes and a subsequent fullscreen query succeeded; document semantic
indexing was not run.

Owner acceptance:
- npm.cmd run typecheck
- npx.cmd --no-install tsx --test tests/fullscreenTimer.test.ts tests/timerPresentation.test.ts
- Digital/Hybrid/Analog, all digit sizes, title/progress toggles, custom colors,
  normal/warning/overtime, portrait/landscape, narrow/200 percent text, TalkBack,
  selection locks, manual advance, reset confirmation, awake and Android Back.

Next bounded batch: Settings and supporting detail routes after owner validation.


## Settings and supporting detail batch execution

Owner reported fullscreen checks complete. Settings now follows grouped console
rows with consistent icons and visible current choices. Appearance uses checked
radio controls. Fullscreen preferences keep existing preview/save/reset behavior
with quieter options and wrapping sizes. Profile uses two supplied background
PNGs and preserves form/review/schedule logic. PDF import and update surfaces use
existing shared styling and callbacks. Backup export/restore have clear groups;
the shared password remains above both, and confirmation is export-only.

Source gate: PASS after correcting the shared password placement identified in
review. Twelve changed TypeScript files parsed without syntax diagnostics; the
two corrected backup files were parsed again. Scoped whitespace checks passed.
No services, hooks, schema, import parsers, update integrity checks or security
policies changed. Graphify code index updated; semantic document indexing not run.

Owner acceptance remains pending:
- npm.cmd run typecheck
- npx.cmd --no-install tsx --test tests/appearance.test.ts tests/fullscreenTimer.test.ts tests/profileScope.test.ts tests/profileSchedulePresentation.test.ts tests/meetingSchedule.test.ts tests/backupFormat.test.ts tests/appUpdate.test.ts tests/appReset.test.ts tests/workbookParser.test.ts
- Both themes/System persistence, narrow/large text and TalkBack; every Settings
  route; optional/profile-required paths; profile edit/review/schedule save;
  fullscreen preferences/preview; password focus and backup preview/cancel;
  PDF import reports/errors; update phases and reset cancellation.

Next bounded batch: Onboarding artwork and composition after owner validation.


## Onboarding batch execution

Owner reported Settings checks complete and authorized onboarding edits only,
with no tests, Git commands or Graphify. Onboarding now uses four supplied themed
illustrations and the Calm Console native text/button treatment. Existing
step navigation, Android Back, setup navigation, completion persistence and
save-error behavior remain. No swiping or Skip restored. Progress covers all
four pages; long content and large text can scroll to actions.

Files: OnboardingScreen.tsx, onboardingEn.ts, eight theme-specific PNG assets,
and these flow/plan notes. No tests, semantic/syntax checks, builds, app launches,
Git commands or Graphify operations were run in this batch. No verification pass
is claimed. Owner checks: all four pages/buttons, both themes, narrow/landscape,
large text, TalkBack, Back, setup/later, persistence and reset-to-onboarding.
Owner commands: npm.cmd run typecheck;
npx.cmd --no-install tsx --test tests/onboarding.test.ts tests/appReset.test.ts.

Next: final feature-parity and owner verification before release preparation.


## Final handoff and release gate (2026-11-29)

Owner reported onboarding completed. This handoff records the final acceptance
checklist in docs/ANDROID_RELEASE_BUILDS.md. Current package.json, app.config.ts
and generated android/app/build.gradle all declare 0.0.4 / Android code 4 where
applicable. EAS production-apk remains standalone APK with local credentials,
local version source and automatic increments disabled. No release identity or
signing settings were changed. This is source inspection, not build verification.

Earlier source gates and owner reports remain historical evidence. No tests,
semantic/syntax checks, builds, app launches, Git commands or Graphify operations
were run in this final handoff. No full visual, feature-parity or release pass
is claimed. Owner acceptance must cover the final release checklist before
distribution. The local build copy is not synchronized by this handoff.

Next: owner final checks, then the existing EAS production-apk build flow.
