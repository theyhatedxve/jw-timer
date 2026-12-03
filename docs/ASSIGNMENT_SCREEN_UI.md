# Assignment Screen UI

Date: 2026-12-03
Mode: Operate
Platform: Android
Status: Implementation handoff; rendered device verification remains owner-run.

## Direction

Extend the current Calm Console / Dark Console design. Reuse the appearance
provider, native typography, spacing, rounded controls, and Lucide icon vocabulary.
This is a working form: meeting identity and assignment rows lead the screen.
No new visual system, decorative hero, bottom tab, or network setup is needed.

## Entry from Profile

Add a secondary **Assigned tasks** action to the saved congregation profile
summary. It opens a stack screen with Android Back support. Keep this action
outside the profile setup steps and preserve existing profile-save behavior.
Do not navigate away from unsaved profile edits without the existing guard.

## Screen Composition

1. Back button and **Assigned tasks** title.
2. **Midweek** / **Weekend** meeting-type selection, with a clear selected state.
3. A labelled **Meeting date** control opening the existing calendar dialog.
4. **Assignments** heading and a plain count such as **2 of 6 assigned**.
5. One grouped list containing the six roles in the approved order:
   Microphone Server 1, Microphone Server 2, Timer, Adjuster, Laptop Operator,
   and Amplifier/Sounds Operator.
6. **Publishers** secondary action and **Save assignments** primary action.

Each task row shows the role label, then the publisher's name or **Not assigned**.
Make the whole row an accessible selection control. Wrap long role and publisher
names; do not truncate identities. Keep role names distinct from assigned names
through font weight and secondary text rather than extra colored badges.

Changing type or date loads that meeting's saved assignments. If there are unsaved
changes, offer Save, Discard, or Cancel before switching or leaving. Preserve the
current draft after failed saves. Empty roles are valid and must not block saving.

## Publisher Selection

Use a native modal with safe-area and keyboard handling for the task-specific
selection list. Reuse existing modal, input, button, and theme conventions.

- Heading: **Assign [task name]**.
- A labelled publisher-name search field.
- Eligible publishers first, with text identifying task-rotation recommendations.
- Other eligible publishers remain selectable, including those repeating a task.
- Unavailable publishers remain visible but disabled, with their reason and
  next eligible date. Do not communicate availability through color alone.
- The currently selected publisher has a visible and announced selection state.
- Provide **Clear assignment** and **Cancel** actions.

The domain layer owns eligibility. The UI must not recreate cooldown calculations
or treat recommendation ranking as permission to bypass a conflict.

## Publisher Management

Provide a publisher list and **Add publisher** action. Each row shows the name and
active state, with edit access for renaming or deactivating. Adding or renaming
uses a labelled name field and save/cancel actions. Preserve historical assignment
names according to the data model; do not remove history when deactivating people.

When there are no active publishers, explain **Add publishers to assign meeting
tasks** and expose the add action. When no publisher is eligible, explain the
seven-day rule and show availability information instead of an empty picker.

## Preview and Sharing Placement

The full feature plan includes preview, PNG save/share, and schedule-file sharing.
Once those flows exist, place **Preview** and **Share schedule file** after the
saved assignment list. Preview shows congregation name, selected meeting type,
date, and all six roles. Its exportable schedule region excludes app controls.
Do not expose buttons that have no working flow in an earlier implementation slice.

## Layout and Accessibility

- Reuse `AppScreen`, `AppButton`, `AppInput`, `AppIcon`, `MeetingDateDialog`, and
  `useAppTheme` where their behavior fits.
- Use existing spacing and typography tokens. Shared palette roles govern both
  themes; do not use legacy static color values from `theme.ts` as current colors.
- Every touch control is at least 48 dp, with sufficient spacing between actions.
- Provide selected, disabled, saving, loading, empty, and error states.
- Announce save results and errors without clearing the editor's content.
- Keep content scrollable, respect system insets, and avoid fixed row heights.
- On wider screens, keep the existing maximum content width rather than stretching
  the assignment list edge to edge. On narrow screens, allow secondary actions
  and selection labels to wrap or stack.
- Avoid `Pressable` style callbacks on this NativeWind surface; reuse static
  style arrays and supported active/disabled classes.

## Owner Verification

Check Profile entry, system Back, both meeting types and dates, all six roles,
publisher add/edit/deactivate, duplicate selection, cooldown feedback, save failure,
unsaved-change protection, empty lists, and long names. Inspect light/dark themes,
large system text, keyboard open, narrow portrait, landscape, and TalkBack.

Source review does not establish rendered visual fidelity. No app, build, tests,
emulator, or device check was run to prepare this handoff.
