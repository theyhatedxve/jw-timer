# Assignment Image Preview Implementation Plan

**Goal:** Preview the selected saved meeting and save or share its complete PNG.

**Spec:** `docs/ASSIGNED_TASKS_FEATURE_PLAN.md`, Preview and Image Export.

## Architecture and Scope

Create an immutable display snapshot from the saved dated schedule, current
congregation profile and publisher names. A local Expo Android module renders
the full schedule into a measured PNG. The frontend previews the same file that
Save Image and Share Image use, keeping action controls outside the artifact.
Use native Android document saving and a narrowly scoped FileProvider for sharing.
No database migration, npm dependency, cloud service or storage-wide permission
is needed. A native app rebuild is required to include the new module.

This slice does not implement importable schedule files or Received Schedules.

## Invariants

- Preview represents one saved Midweek or Weekend meeting and its selected date.
- Do not silently export unsaved editor changes or a different meeting.
- Include congregation name, meeting type/date and all six ordered tasks.
- Empty slots say Not assigned; missing publisher records fail explicitly.
- Measure and wrap names and labels before allocating the output image.
- Export the entire image independently of viewport height, with no app controls.
- A save cancellation must not produce a success message or clear the preview.
- Sharing reports opening the chooser, not verified delivery to a recipient.
- Temporary preview cleanup must not invalidate a receiver's shared file.
- Serialize export operations and handle unmount, Android Back and native errors.
- Preserve all existing uncommitted owner UI changes.

## Tasks and Ownership

1. UI Designer: define the preview layout, image hierarchy and action/error states;
   review source against the established design. Own only UI documentation.
2. Backend Architect: implement snapshot validation, image/export service, native
   renderer, scoped saving/sharing and focused tests. Own backend/native files.
3. Frontend Developer: add Preview from the assignment editor, typed stack route,
   preview screen, image layout and guarded actions. Own frontend and strings.
4. Root: review integration and native boundaries, update relevant docs, integrate
   tests into npm scripts and deliver owner-run verification steps.

## Owner Verification

Tests, typecheck, builds and device checks remain owner-run under the project
instructions. Source review is not runtime or rendered verification.

After source changes, run typecheck and focused export tests. Rebuild Android
to include the new native module. Check both meeting types, dirty editor handling,
all six rows, long names, empty slots, narrow/landscape layouts, font scaling and
both app themes. Save a PNG and inspect its full dimensions and contents. Cancel
saving and sharing, retry failures, and share to Messenger. Confirm the receiver
can read the image after returning to the editor. Test Android Back during work.

## Prepared Changes

- UI Designer documented preview hierarchy, action states and readable export type.
- Frontend Developer added the typed preview route, Save and preview entry,
  image screen, accessible schedule description and guarded save/share actions.
- Backend Architect added a pure snapshot model/service, native file adapter,
  bootstrap wiring and `modules/assignment-image` for PNG rendering, document
  saving, scoped sharing and cache cleanup during reset.
- Root and Code Reviewer inspected integration and native APIs. Review fixes
  increased PNG text sizes and made explicit cache-reset failures observable.
- No npm dependency, schema, release version or owner UI refinement was replaced.

Run from the repository root:

```powershell
npm.cmd run typecheck
npx.cmd tsx --test tests/assignmentImage.test.ts tests/assignments.test.ts tests/appReset.test.ts
npm.cmd run android
```

The Android command rebuilds the development app; restarting Metro alone cannot
add the new native module. Before the rebuilt binary is installed, Preview
reports that a rebuild is required instead of claiming image export is available.

On device: Profile > Assigned tasks > Preview (or Save and preview). Check all
six rows and selected date/type. Save Image chooses a PNG destination in Android's
document picker; it does not automatically add an image to the photo gallery.
Share Image opens the chooser; the app cannot verify actual messenger delivery.
Check the complete saved/received image with long names and empty assignments,
cancel/retry, Android Back, both themes, landscape and TalkBack. A raster image's
text does not follow Android font scaling; its accessible description provides
the full text equivalent.

Status: image slice prepared; source review and `git diff --check` completed.
Tests, typecheck, native compilation and rendered/device checks were not run.
Schedule-file export/import and Received Schedules remain planned.
