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

## Preview and Image Sharing

The preview/image slice adds a **Preview** action after the assignment list.
When assignments have unsaved changes, label the action **Save and preview** and
save successfully before opening the preview. Keep the draft visible if saving
fails. Preview the selected saved meeting, never a different date or stale draft.

Open a stack screen titled **Assignment preview**, with native Back behavior.
The schedule image shows congregation name, Midweek or Weekend, the full meeting
date, and all six roles with publisher names or **Not assigned**. Keep all text,
including long congregation and publisher names; wrap rather than truncate.

Generate a full native PNG and display that same file in preview. **Save Image**
and **Share Image** operate on the identical file, preventing differences between
the preview and exported content. Preserve the image aspect ratio, fit its width
to the existing content column, and allow vertical scrolling for its full height.
Provide the schedule text as an accessible equivalent for TalkBack.

The export uses an opaque light surface independent of the current app theme for
consistent messenger readability. Reuse the confirmed light palette: white
surface `#FFFFFF`, text `#183130`, supporting text `#536B65`, teal `#087A71`,
and dividers `#E4EBE7`. Put congregation and meeting identity above six stacked
role/name rows. Keep the graphic restrained: no decorative image or new branding.
Native text measurement controls row and image height so no assignment is clipped.

Place **Save Image** and **Share Image** controls outside the exported schedule
region. Use the existing primary and secondary button vocabulary. Disable actions
while preparing, saving, or sharing an image. Show a readable generation failure
with **Try again**; save failure must not remove the preview. Report success only
after an actual completed save, and treat Android save/share cancellation neutrally.

The Assignment screen now exposes **Share schedule file**, or **Save and share
schedule file** when edits are pending. This action exports the selected saved
meeting as `.jwtschedule` JSON. Every attempt saves a new revision before preparing
the file, so renamed publisher and congregation labels receive a newer revision.
Disable editor controls and guard Back while preparing/opening the chooser.
Keep the saved baseline on a sharing failure; report chooser opening without
claiming delivery. Schedule-file import is separate from PNG preview and export.

## Received Schedules and Import

Provide **Received schedules** in Settings without requiring congregation setup.
Also expose a secondary link from the Assignment screen. Received schedules use
their imported congregation identity; they do not need or modify the recipient's
local congregation profile, publisher list, or meeting programs.

### List and Detail

Use a stack screen titled **Received schedules** with a primary **Import schedule
file** action. Explain that received schedules are view-only snapshots and updates
require importing a newer file. When empty, retain the import action and say
**Import a schedule file shared with you to view assigned tasks**.

List rows show congregation name, meeting type, full meeting date, and revision.
Keep identities readable with wrapping rather than ellipsis. Opening a row shows
the same identity and all six task/name rows as text, including **Not assigned**
for empty slots. Use the existing task-row typography and theme roles without
selection, edit, or clear affordances. Label the detail **View only** and explain
**Imported file; sender identity is not verified.**

Provide **Delete received copy** with confirmation. Explain that deletion removes
only this phone's received copy. Cancel preserves the detail and list unchanged.

### Review Before Import

After a valid file is selected, show the complete incoming congregation name,
meeting type, full date, revision, and six task/name rows before saving anything.
Offer **Import schedule** and **Cancel**. Use a scrollable review area rather than
a text-heavy native alert so large text and long publisher names remain readable.

For a newer revision of an existing schedule, show **Current copy** and
**Incoming update** as two complete stacked schedules. Label both revisions and
include both meeting identities and all six assignment rows, even if a date or
name changed. Provide **Replace received copy** and **Cancel**. On phone widths,
do not force the comparison into two narrow columns.

- An identical revision and content produces an **Already imported** notice and
  makes no change.
- An older revision produces a clear rejection without altering the current copy.
- The same revision with different content produces a conflict error without
  replacing the current copy.
- Unsupported, malformed, or unreadable files produce a readable error and retain
  the previously saved list.
- File picker cancellation is neutral; it does not show an import failure.

Disable repeated import, replace, and delete actions while their operation is
active. After success, refresh the list and announce the result. If the stored
copy changes during review, require a fresh review rather than confirming against
an out-of-date baseline. Keep incoming review content available after a recoverable
confirmation failure so the user can understand the error or cancel.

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

For preview/image export, check that saved and dirty assignments open the correct
meeting, all six rows and empty labels appear, long names wrap, full images remain
scrollable, buttons stay outside the image, and save/share use the previewed PNG.
Check generation/save failures, retry, Android cancellation, and screen-reader text.

For Received Schedules, check Settings access without setup, empty list, initial
review/cancel/import, detail view-only behavior, complete current/incoming update
review, duplicate/older/conflicting files, delete confirmation, malformed files,
picker cancellation, list refresh, long identities, large text, and TalkBack.

Source review does not establish rendered visual fidelity. No app, build, tests,
emulator, or device check was run to prepare this handoff.
