# JW Timer UI/UX Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Owner-only test/build execution overrides automated execution steps.

**Status:** Tasks 1-5 consolidated source gate PASS. Task 6 source review/documentation complete; release gate HOLD pending final owner suite and device evidence.
**Goal:** Improve timer readability, action clarity and recovery feedback while preserving existing meeting and timer behavior.
**Architecture:** Extend existing presentation helpers, components and typed service errors. Reuse the existing session editor, timer engine, SQLite transaction and import/update flows. No new state store, schema or dependency is planned.
**Tech Stack:** Expo 58, React Native, TypeScript, NativeWind, Lucide React Native, SQLite.
**Spec:** Current PRODUCT.md, DESIGN.md, docs/SCREEN_FLOWS.md, docs/API.md and docs/SYSTEM_DESIGN.md; owner decisions in this conversation.

## Global Constraints

- Follow docs/AI-General-Instructions.md, docs/Providing-Codes-Instructions.md, docs/Specific-Chat-Step-Instructions-Only.md and docs/CODING_PRINCIPLES.md. Approved newer decisions supersede historical assignment/synchronization descriptions.
- Active checkout: D:\App Project to build\JW-Timer. Treat C:\Users\chrst\JWTimer as a separate build copy; compare before any authorized synchronization.
- Owner runs typecheck, tests, builds and device checks. Source review does not establish runtime correctness.
- Keep Quiet Focus, Lucide icons, icon-only session editing, custom fullscreen backgrounds and transparent analog dial.
- Preserve saved program IDs, parts, durations, provenance and active timer checkpoint ownership.
- No cloud database, login, telemetry, release publishing or signing changes.
- Do not modify user-installed .agents/, .claude/, .codex/, .dsh/ or .github/ tooling.
- Version remains unchanged during this review. A later approved public release after 0.0.3/code3 requires coordinated 0.0.4/code4 metadata.

## Agent Availability and Contributions

Delegation is supported, with three concurrent child agents available alongside the lead. Independent UI, architecture and research reviews ran in parallel; the finish gate reviewed the consolidated candidate afterward.

| Requested role | Availability | Contribution |
| --- | --- | --- |
| UI Designer | Available; used | Action hierarchy, timer contrast, preview states, Lucide consistency |
| UX Architect | Available; used | Session ownership, atomic rescheduling and update failure boundaries |
| UX Researcher | Available; used | Source walkthrough of chooser, recovery, imports and schedule accessibility |
| Mobile App Builder | Unavailable | Lead inspected native/mobile source constraints; no substitute custom agent claimed |
| UI Finish-Gate Reviewer | Available; used | Planning PASS; release HOLD pending owner evidence |
| Code Reviewer | Unavailable | Lead inspected source invariants; independent specialist code review remains unavailable |

Research findings are heuristic source walkthroughs, not interviews or observed device usability tests.

## Conflict Prevention

All review agents are read-only. The lead alone owns this plan. After approval, implement sequential bounded batches with one writer at a time. Shared AppButton, timer helpers/hooks and localization files must never have concurrent writers. Review each diff before advancing. Do not revert unrelated edits or automatically commit/push.

## Review Focus

1. Custom backgrounds and translucent dial sectors: evaluate text and strokes against actual adjacent/composited colors.
2. Duplicate part titles and saved history: users must recognize the intended timer without losing elapsed time.
3. Long interruption and clock changes: restore a paused checkpoint without including excluded downtime or auto-starting.
4. Failed profile rescheduling: roll back all durable changes and retain the editable draft.
5. Offline, rate-limited or cancelled update checks: useful manual feedback without weakening APK trust checks.

## Task 1: Action Hierarchy and Timer Readability

**Execution notes (2026-11-29):** Added timerContrast.ts for shared sRGB arithmetic and extended timerTheme.ts/TimerCountdown.tsx/FullscreenTimerView.tsx for consistent rendering. Large bold digits and essential graphic strokes resolve to at least 3.1:1; ordinary labels/details resolve to 4.5:1. Native fitting keeps countdown text at least 20 logical units after font scaling. Sector opacity uses 3.05:1 with a rounding margin and local background-colored outlines. Mathematical regression cases were added but not executed. Visual hue recognition, tiny dial legibility and arbitrary custom-background fidelity remain owner checks.

**Ruling:** Owner-only testing overrides automated TDD execution. Work stays in the existing v0.0.4 checkout as requested, with one writer and no commits. Current tooling changes are owner-owned.

**Files**
- src/frontend/components/common/AppButton.tsx
- src/frontend/components/timer/SessionTimerEditor.tsx
- src/frontend/components/settings/AppUpdateDialog.tsx
- src/frontend/utils/timerPresentation.ts
- src/frontend/components/timer/FullscreenTimerFace.tsx
- src/frontend/components/timer/AnalogTimerFace.tsx
- src/frontend/screens/FullscreenTimerSettingsScreen.tsx
- src/constants/strings/fullscreenTimerEn.ts
- tests/timerPresentation.test.ts

**Interfaces:** Add optional AppButton variant: 'primary' | 'secondary', defaulting to 'primary'. Preserve selected/disabled semantics. Keep countdownColor(remainingMs, durationMs) threshold ownership; extend presentation resolution to consume the actual background without copying thresholds into faces.

- [x] Add secondary styling only to paired dismissal actions such as Cancel/Later; keep primary Save/Download. Preserve wrapping labels and at least 48dp touch targets.
- [x] Resolve semantic green above 10%, yellow for positive remaining time at or below 10%, and red at zero/overtime using raw milliseconds.
- [x] Use the same semantic/background resolution in regular, fullscreen and preview displays. Preview states are local Normal/Warning/Overtime choices, with Warning exactly 10%.
- [x] Evaluate analog hands, labels and remaining sector on both covered and uncovered surfaces. Adjust narrow sector opacity/stroke/text treatment when necessary; do not add a full dial backing or silently change saved backgrounds.
- [x] Add boundary assertions immediately above/at 10%, immediately above/at zero, and overtime. Add contrast assertions for light, dark and representative custom/composited backgrounds.
- [ ] Require large digits >=3:1, ordinary text >=4.5:1 and essential graphics >=3:1 against adjacent surfaces. If an arbitrary custom background cannot meet these constraints, report measured limits and request approval for a fallback.
- [ ] Owner verifies Digital/Hybrid/Analog, preview/live agreement, portrait/landscape, 200% text and TalkBack.

## Task 2: Timer Selection and Recovery Clarity

**Execution notes (2026-11-29):** Chooser rows derive live/current and retained per-part elapsed values from existing timer state. The existing agenda duration formatter moved unchanged to timerPartPresentation.ts and is reused by useTimerAgenda. Added chooser and recovered-restart regression cases without executing them. Recovery Restart uses the existing prompt lock plus checkpoint identity, focus, foreground and lifecycle-epoch guards. No timer transitions, one-hour threshold, meeting persistence or schema were changed. Independent finish reviewer: source PASS; runtime and visual checks remain owner-run.

**Files**
- src/frontend/utils/timerPartPresentation.ts (new pure presentation helper)
- src/frontend/hooks/useTimerAgenda.ts (reuse shared duration formatter)
- src/frontend/components/common/AppIcon.tsx (Lucide ChevronUp registration)
- tests/timerPartPresentation.test.ts (new regression cases)
- src/frontend/components/timer/TimerControls.tsx
- src/frontend/components/timer/SessionTimerEditor.tsx
- src/frontend/components/timer/TimerSessionMessages.tsx
- src/frontend/hooks/useTimerSession.ts
- src/constants/strings/timerEn.ts
- tests/timerAgenda.test.ts
- tests/timerProgram.test.ts

**Interfaces:** Reuse existing model.editPart and session snapshot/history. The editor already exists and is wired; do not rebuild it or write session edits to saved meetings.

- [x] Add duration and saved progress to chooser rows; include section/position when repeated titles need distinction.
- [x] Replace text chevrons with Lucide icons. Keep icon-only edit accessible and at least 48dp.
- [x] Explain the locked state: pause before choosing or editing. Clarify edits apply only to this session.
- [x] Retain existing selection confirmation, pause-before-choose and explicit Start/Resume. Cancellation leaves the current paused session intact.
- [x] Make existing paused-checkpoint Restore the primary long-recovery action. Confirm Restart when it would discard nonzero elapsed time.
- [ ] Pin current/future-part edit invariants: IDs and other histories retained; cancel unchanged; shortening below elapsed remains overtime.
- [ ] Owner checks duplicate titles, Ready/Paused edits, checkpoint persistence, storage failure, restart cancellation and stale drafts.
- [ ] Regression-check <=3,600,000ms Running catch-up once; Ready/Paused do not accrue; >1 hour/invalid clock restores paused excluding absence; Completed stays complete.

**Decision:** Keep routine selection confirmation in this pass. Research favored retaining it; removing it is a separate behavioral decision.

## Task 3: Profile Schedule Safety and Accessibility

**Execution notes (2026-11-29):** Added typed MeetingScheduleConflict with the original program title/date. The profile result carries optional conflict context; mapping occurs after transaction unwinding. The form stores one typed failure and retains its draft. Picker accessibility values and conditional old/new schedule/timezone summaries use existing validation/change policies. meetingRepository transaction and rescheduling code remain unchanged.

**Files**
- src/backend/domain/profile/profile.ts (typed failure context)
- src/frontend/utils/profileSchedulePresentation.ts (new pure feedback formatter)
- tests/profileSchedulePresentation.test.ts (new focused coverage)
- src/frontend/components/profile/MeetingScheduleFields.tsx
- src/frontend/components/profile/ProfileForm.tsx
- src/frontend/hooks/useProfileForm.ts
- src/backend/domain/meetings/meetingSchedule.ts
- src/backend/database/repositories/profileRepository.ts
- src/backend/database/repositories/meetingRepository.ts
- src/constants/strings/profileEn.ts
- tests/meetingSchedule.test.ts

**Interfaces:** Preserve the existing profile/reschedule SQLite transaction. Represent schedule conflicts as a typed domain result/error through the existing repository result pattern; presentation must not parse error text.

- [x] Include current weekday/time or Not set in picker accessibility labels/values. Identify incomplete Midweek or Weekend schedules precisely.
- [x] Show reschedule review copy only for actual schedule/timezone changes; explain affected imported programs.
- [x] Map midnight/custom-end conflicts to useful feedback with a safe available program title/date. State that nothing was saved; retain the editable draft.
- [ ] Test midnight rejection and original draft immutability. Owner verifies actual SQLite transaction rollback using isolated test data.
- [ ] Verify successful saves only change relevant imported scheduling fields/revisions. Manual programs, part IDs/durations/provenance and active session snapshots remain unchanged.
- [ ] Owner checks native picker cancellation, TalkBack, failure/retry and timezone changes.

## Task 4: Explain Current-Week Online Import

**Execution notes (2026-11-29):** Four presentation files changed. Reused existing type-specific import labels and date-only, year-aware week formatting. Feedback uses the returned report Monday. Empty-state Import program opens the existing actions dialog. No request, parser, importer, database, duplicate or cancellation logic changed. useMeetings.ts and meetingProgramsEn.ts required no changes. Source review PASS; owner verification pending.

**Files**
- src/frontend/components/meetings/MeetingActionsDialog.tsx
- src/frontend/components/meetings/MeetingsListView.tsx
- src/frontend/hooks/useMeetings.ts
- src/frontend/hooks/useOnlineWorkbookImport.ts
- src/constants/strings/workbookImportEn.ts
- src/constants/strings/meetingProgramsEn.ts

**Interfaces:** Reuse the existing online import request and returned meeting week, plus the existing actions dialog. Do not infer that the browsed week controls current-week import.

- [x] Use type-specific current-week import wording.
- [x] Display the actual imported/already-saved week and preserve duplicate protection.
- [x] Let the empty Meetings state open the existing import actions dialog.
- [ ] Owner browses a different week before importing, verifies returned-week navigation, both meeting types, duplicates and offline failures.
- [x] Preserve online website-only and local offline PDF boundaries. No parser or source-selection redesign.

## Task 5: Useful Manual Update Errors

**Execution notes (2026-11-29):** Added shared domain AppUpdateFailure categories, propagated sanitized unavailable reasons, and added manual Retry/Close feedback through existing native alerts. Configuration failures are Close-only; external cancellation and automatic errors remain silent. Storage/version failures have distinct honest messages. AppUpdateDialog and all download/install validation remain unchanged.

**Files**
- src/backend/domain/updates/appUpdateFailure.ts (new shared fixed failure taxonomy)
- src/backend/online/appReleaseSource.ts
- src/backend/services/appUpdateService.ts
- src/frontend/context/AppUpdateContext.tsx
- src/frontend/components/settings/AppUpdateDialog.tsx
- src/constants/strings/appUpdateEn.ts
- tests/appUpdate.test.ts

**Interfaces:** Extend the existing typed update result/error contract with sanitized source/service reasons. Avoid raw server bodies, secrets or stack traces in UI.

- [x] Distinguish timeout, network failure, rate limit, server failure and invalid metadata. Preserve no-release/current-release outcomes.
- [x] Provide appropriate manual Retry/Close feedback; keep background failures quiet and cancellation silent.
- [x] Keep manual checks able to bypass daily automatic-check throttling.
- [x] Add assertions for each failure category, cancellation, retry and current/no-release outcomes.
- [x] Preserve fixed trusted repository, HTTPS/redirect allowlist, size/digest/package/version/signature checks and explicit installer handoff.
- [ ] Owner verifies download cancellation/reset cleanup and installation on the physical phone.

## Task 6: Verification, Documentation and Release Gate

- [x] Lead performs source/diff review, verifies no unrelated or tooling changes, and updates only affected SCREEN_FLOWS/API/DESIGN sections after approved implementation.
- [ ] Owner runs the following commands from the active checkout. Passing output is required; this document does not claim these ran.

~~~powershell
cd "D:\App Project to build\JW-Timer"
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/timerPresentation.test.ts tests/timerPartPresentation.test.ts tests/timerAgenda.test.ts tests/timerProgram.test.ts tests/meetingSchedule.test.ts tests/profileSchedulePresentation.test.ts tests/profileScope.test.ts tests/wolProgram.test.ts tests/appUpdate.test.ts
npx.cmd --no-install tsx --test tests/*.test.ts
~~~

- [ ] Owner supplies compact portrait/landscape, light/dark/custom-color, 200% text and TalkBack evidence.
- [ ] Owner verifies process death/cold launch on Home, exact one-hour boundaries, transaction rollback, native dialogs and trusted APK install/update.
- [x] Finish reviewer records PASS/HOLD with evidence. Source-only planning PASS is not runtime/release PASS.
- [ ] Only after approved implementation and verification, coordinate next version metadata and build-copy synchronization. Keep package identity and release signing key.

## Deferred Work

Calendar layout changes, tick/checkpoint performance tuning and accessible color-plane redesign require focused evidence and separate scope. Do not change the one-second durable checkpoint cadence, rewrite timer calculations, or rebuild already functioning editor/reschedule features during this pass.

## Planning snapshot (before implementation)

Four installed specialists contributed. The finish reviewer approved this candidate plan with the contrast/recovery/rollback constraints above. Mobile App Builder and Code Reviewer are unavailable. No app source was changed, and no tests, builds or device checks were run for this planning task.

Owner approval is required before Task 1. Recommended execution: sequential implementation with specialist reviews and exclusive file ownership.


### Task 1 verification record

- Independent UI Finish-Gate Reviewer: source PASS after contrast-role and sizing-test corrections; release HOLD pending owner evidence.
- Static syntax parse: 13 changed TypeScript files, zero syntax diagnostics.
- git diff --check: passed; no tests, typecheck, builds or device checks executed.
- Final sizing guard applies before native fitting in both regular and fullscreen faces, including the initial fullscreen layout.
- Owner checks: npm.cmd run typecheck; npx.cmd --no-install tsx --test tests/timerPresentation.test.ts; physical-device visual/accessibility checks described above.


### Task 2 verification record

- Owner reported Step 1 complete before approving Step 2.
- Step 2 source review: PASS after fixing fullscreen hint contrast and wording.
- Static syntax parse: 8 changed TypeScript files, zero syntax diagnostics. Tests/typecheck/build/device checks were not run.
- Owner commands: npm.cmd run typecheck; npx.cmd --no-install tsx --test tests/timerPartPresentation.test.ts tests/timerAgenda.test.ts tests/timerProgram.test.ts.
- Owner device checks: duplicate titles, saved history, paused editing, both fullscreen orientations/custom backgrounds, recovery cancel/Back/repeated taps, storage failure and confirmation across background/focus changes.


### Task 3 verification record

- Independent finish reviewer: source PASS; owner/runtime gate HOLD.
- Static syntax parse: 10 changed TypeScript files, zero diagnostics. Scoped whitespace check passed.
- New tests cover typed midnight conflict identity/immutability, incomplete Midweek/Weekend feedback, and profile-service preservation of conflict context. Tests were not executed.
- Owner commands: npm.cmd run typecheck; npx.cmd --no-install tsx --test tests/meetingSchedule.test.ts tests/profileSchedulePresentation.test.ts tests/profileScope.test.ts.
- Owner device proof: actual SQLite rollback of profile and all affected imported programs, retained draft, corrected retry, manual programs and active session preservation, native picker cancellation and TalkBack.


### Owner verification follow-up

Owner output reports all 15 schedule/profile tests passing. Typecheck identified a nullable captured checkpoint inside resetSavedPart. Added a direct null guard inside that callback, preserving checkpoint identity and lifecycle checks. Owner typecheck rerun remains pending; no tests or typecheck were run by the agent.


### Task 4 verification record

- Independent finish reviewer: source PASS.
- Static syntax: 4 changed TypeScript files, zero diagnostics. Scoped whitespace check passed. No tests/typecheck/build/device checks run.
- Owner commands: npm.cmd run typecheck; npx.cmd --no-install tsx --test tests/wolProgram.test.ts.
- Device checks: import from a browsed future week, correct returned week and year, Midweek/Weekend, duplicate preservation, offline/cancel behavior, empty-state dialog, missing profile, large text and TalkBack.


### Task 5 verification record

- Owner reported Step 4 complete before approving Step 5.
- Independent finish reviewer: source PASS. Static syntax: 6 changed TypeScript files, zero diagnostics. Scoped whitespace check passed.
- Tests added for fixed failure reasons, manual retry/throttle behavior, HTTP rate-limit/server distinction, malformed metadata, timeout, cancellation, and storage-error classification. Tests/typecheck/build/device checks were not executed.
- Owner commands: npm.cmd run typecheck; npx.cmd --no-install tsx --test tests/appUpdate.test.ts.
- Device checks: manual error copy/Retry/Close, offline timeout and rate-limit cases, quiet automatic/cancelled checks, background/reset cancellation, trusted APK download and explicit Android installation.


### Final source and release gate (2026-11-29)

- Consolidated Tasks 1-5 source review: PASS, with no unresolved actionable source findings in the approved scope.
- Static syntax: 229 source/test TypeScript files, zero diagnostics. Package/EAS JSON parsing and scoped whitespace checks passed.
- Owner reported Step 5 completed. Prior owner results remain reports, not independently observed runtime proof.
- No tests, typecheck, build, app launch or device interaction were run by the agent during final review.
- Current release configuration: version 0.0.3, versionCode 3, EAS appVersionSource local and autoIncrement false. No version or signing changes were made.
- Git reports missing Graphify reference files under .claude/skills/graphify/references and .codex/skills/graphify/references. These unrelated tooling paths were left untouched; no restoration, deletion or staging was performed.
- No app source files were changed during Task 6. Source commits reviewed: f7f3164, a9fd4f5, 47c3ea1 and fb7715d, relative to f121ceb.

#### Remaining owner acceptance evidence

- [ ] Run final typecheck and the complete tests/*.test.ts suite on the final checkout. Keep the passing output.
- [ ] Check Digital/Hybrid/Analog in compact portrait and landscape, light/dark and representative white/mid-gray/custom backgrounds. Capture normal, positive 10%, zero and overtime; confirm transparent dial outlines, readable long digits, 200% text and TalkBack.
- [ ] Verify timer/session history across tabs and process death. At exactly one hour, Running catches up once; beyond one hour or an invalid clock gap, recovery excludes absence and waits paused. Confirm restart cancellation, stale/background confirmations and preserved other-part elapsed history.
- [ ] Verify actual SQLite rollback after a conflicting late schedule: profile and all affected imported programs unchanged, editable draft retained, corrected retry succeeds. Check manual programs, active checkpoints and native picker cancellation remain intact.
- [ ] Import Midweek/Weekend from a browsed future week; confirm current-week scope, returned week/year and duplicate preservation. Check offline/cancel behavior.
- [ ] On the physical phone, verify update failure guidance, manual Retry/Close, quiet automatic/cancelled checks, download/reset cleanup and trusted APK installer handoff.
- [ ] After these checks, approve coordinated next-release metadata (0.0.4 / code 4) and build-copy synchronization before building. Preserve package identity and the permanent signing key.

**Release disposition: HOLD until the required owner evidence is supplied.** Source PASS does not establish runtime, SQLite, accessibility or APK installation correctness.


### Version 0.0.4 build preparation

Owner authorized preparing the next build. Active-checkout Expo/package/lockfile
and generated Android metadata are now 0.0.4 / code 4. Signing/package/EAS project
identity remain unchanged. EAS upload ignores generated graph and agent metadata.
The separate short-path build copy remains unsynchronized. This preparation is
not release verification: full-suite/device evidence and the actual signed APK
build remain owner-run and pending.
