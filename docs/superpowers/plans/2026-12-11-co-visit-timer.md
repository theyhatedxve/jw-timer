# CO Visit Timer Implementation Plan

**Status** Proposed for owner review, 2026-12-11.

**Goal** Add a **CO Visit** button to the Android **Meetings** screen so the operator can preview and time the selected meeting’s visit agenda.

**Architecture** Derive a visit agenda from the selected saved program and pass the same visit options to the existing Timer tab. Keep the original meeting in SQLite and save the loaded variant through the current timer checkpoint.

**Tech stack** React Native, Expo, TypeScript, React Navigation, and the existing SQLite timer checkpoint.

## Desktop reference

- The desktop **CO Visit** button sits beside the week controls. It lights up when enabled, shows a distinct CO Visit row, and restores the standard agenda when turned off. Midweek replaces Congregation Bible Study with a fixed **30-minute CO Visit** part. Weekend inserts CO Visit after Watchtower Study and adjusts durations to meet the closing time. The visit agenda includes its closing song. [JW Time manual, CO Visit](https://jwtime.github.io/jwtime/en/manual.html#programma-visita-sc)
- Desktop special events can configure dates, times, closing song numbers, and media for both meetings. When a scheduled event applies the visit, the button stays visibly active and the event owns changes. The Android proposal covers the manual button and timer workflow. [JW Time manual, Special Events](https://jwtime.github.io/jwtime/en/manual.html#evento-visita) · [JW Time news, 4.1.2](https://jwtime.github.io/jwtime/en/news.html)
- The public manual gives the fixed 30 minutes for Midweek and does not specify an exact Weekend duration or adjustment formula. The Weekend rule below is a proposed JW-Timer default. This review used the public documentation.

## Proposed Android behavior

1. In **Meetings**, show **CO Visit** below the week controls once a saved program is selected. Show its on/off state visually and to TalkBack. It starts off for a different meeting or revised program. Keep the selection when returning to the same program from Timer during the current app session.
2. Turning it on previews the visit agenda. Highlight the CO Visit row and include its text label. The preview is read-only. Turn the mode off to edit the saved program. Offer one optional **Closing song number** for the selected meeting. A blank field keeps the original closing song. A valid number changes its label to `Song <number>` or `Karantahon <number>`, keeping its original position and timing.
3. **Midweek.** Replace the uniquely identified Congregation Bible Study with a timed **CO Visit** part. Put the 30-minute talk after **Concluding Comments** or **Konklusyon** when present and before the regular closing song. Use the study position when there is no conclusion after it.
4. **Weekend.** Insert a 30-minute **CO Visit** part after Watchtower Study and any saved conclusion that follows it. Shorten Watchtower Study to fit the saved start-to-end window when both times exist. Otherwise, keep the original total timed duration. Subtract the CO Visit and all other timed parts from the target to get the Watchtower duration. A standard 60-minute Watchtower then becomes 30 minutes. Keep the Public Talk and song durations as entered. If the calculation leaves zero or negative time for Watchtower Study, show an error and leave the standard agenda available.
5. Use the existing **Timer** button to load the preview. The timer waits for **Start** and follows the existing pause, overtime, manual advancement, fullscreen, and recovery behavior. Turning the switch off restores the standard agenda immediately. Loading that agenda into a timer with progress uses the existing replacement confirmation. **Keep current** retains the loaded session.
6. Use the same derived schedule for the Meetings summary and Timer. Missing or ambiguous study and closing song rows produce a clear message when needed. If the operator leaves the song field blank, the preview uses the songs already in the saved program. This slice covers offline timing and song labels. Desktop event scheduling, lead times, and media playback are outside the feature scope.

## Implementation steps

### 1. Derive and validate the visit agenda

- [ ] Create `src/backend/domain/meetings/coVisitProgram.ts` with `buildCoVisitProgram(draft: MeetingDraft, options: CoVisitOptions): MeetingResult<CoVisitPreview>`. Define `CoVisitOptions` with optional `closingSongNumber: number`, and return the projected `draft` and `visitPartId` in `CoVisitPreview`. Validate the number as an integer from 1 to 999, matching the existing Weekend import input.
- [ ] Match Midweek by exact normalized English or Waray Bible Study title, allowing an optional leading agenda number. Support `Congregation Bible Study` and `Pag-aram ha Biblia han Kongregasyon`. The Midweek import can classify the row as `other`, so title identifies it. Require a single timed `study` row for Weekend, whose title can be the article title. Use the uniquely identifiable terminal numbered song after the study for a closing song override. Reject ambiguous or unsupported layouts before changing a row.
- [ ] Reuse the replaced Midweek part ID. Give the inserted Weekend part a deterministic unused ID in the 32-character lowercase hex format required by `programFromMeeting`. Derive it from the saved study ID and check for collisions against all saved part IDs. Preserve original IDs and section order. Validate the derived draft with `validateMeetingDraft` and return its error if the adjustment exceeds the supported duration or section limits.
- [ ] Add `tests/coVisitProgram.test.ts` for English and Waray Midweek, an edited original study duration, Weekend default and explicit closing windows, the song override, invalid numbers, missing or duplicate study, an unrecognized closing-song target, and a closing window too short to fit. Assert the original draft and its IDs stay intact, and the same input produces the same visit part ID.

### 2. Wire the Meetings button and preview

- [ ] In `src/frontend/components/meetings/MeetingsListView.tsx`, add the visit control below the week controls and derive displayed sections, timed totals, and Timer eligibility from the result of `buildCoVisitProgram`. Put the switch and song field in `src/frontend/components/meetings/CoVisitControls.tsx`. Scope preview state to the selected meeting ID and revision and clear it when the selected program changes.
- [ ] Extend `src/frontend/components/meetings/MeetingAgenda.tsx` to render the same rows in read-only mode with the CO Visit row indicated by its ID. In preview mode, offer static rows with duration labels and omit edit and remove handlers. Put the visible labels and error feedback in `src/constants/strings/meetingProgramsEn.ts`.
- [ ] Extend `openTimer` in `src/frontend/hooks/useMeetings.ts` and `TimerProgramRequest` in `src/frontend/navigation/types.ts` to carry optional `coVisit: CoVisitOptions` and the previewed meeting revision with the existing meeting ID and request ID. When enabled and invalid, explain the issue and disable **Timer** until the operator corrects it or switches off CO Visit.

### 3. Keep the loaded session consistent

- [ ] Extend `forMeeting(id: string, coVisit?: CoVisitOptions, previewRevision?: number)` in `src/backend/services/timerSessionService.ts`. Re-read the saved program, apply the visit rule when requested, and use the existing `programFromMeeting` conversion. For a visit request from Meetings, require the previewed revision to match. If the program changed, ask the operator to reopen it from Meetings before loading. Route and stored options both use the domain validation. Show validation failures through the existing timer-load error path.
- [ ] Extend `TimerProgram` in `src/backend/domain/timer/timerProgram.ts` with optional `coVisit: CoVisitOptions` and validate it for saved meeting programs. Keep checkpoint schema version 2 and accept earlier checkpoints without the field. The checkpoint already stores the complete program, so recovery uses its saved part order and durations.
- [ ] In `src/frontend/hooks/useTimerSession.ts`, pass `request.coVisit` and the previewed revision to the existing load path. Pass `existingProgram.coVisit` alone when **Reset all timers** re-reads the latest saved meeting in the loaded mode. If it can no longer form the visit agenda, show the error and retain the current session. Keep the existing request identity, replacement confirmation, storage failure handling, and progress protection.
- [ ] Honor the 300-physical-line cap in every touched handwritten code file. The existing timer hook and timer program module already exceed it. Extract checkpoint validation/recovery into `src/backend/domain/timer/timerCheckpoint.ts` and update its callers. In the timer hook, extract program loading and confirmation into `useTimerProgramLoading.ts`, persistence and recovery into `useTimerSessionStorage.ts`, and part controls into `useTimerPartControls.ts`, alongside the existing hook. Keep the hook as the screen-facing composition point and move existing behavior by responsibility. Verify the line counts after edits.
- [ ] Extend `tests/timerProgram.test.ts` with a CO Visit checkpoint round trip and compatibility checks for an older checkpoint and invalid visit options. Cover loading a Weekend visit, rejecting a stale preview, and reloading the same variant with `forMeeting`. Include the focused CO Visit tests in the current `package.json` test script.

## Owner verification after implementation

- [ ] Run `npm.cmd run typecheck` and `npm.cmd test`. Both should pass.
- [ ] On Android in airplane mode, open saved Midweek and Weekend programs. Toggle **CO Visit** on and off. Check the visit row, song label, adjusted durations, original agenda, and finish estimate when the first part starts. Switch between saved programs and confirm the mode does not carry over.
- [ ] Verify the switch state, validation message, and highlighted agenda row with TalkBack and large text.
- [ ] Start a visit timer, return to Meetings, turn the mode off, and tap **Timer**. Choose **Keep current** and confirm the visit timer keeps its elapsed progress under the existing pause behavior. Repeat and choose **Load program** to open the standard agenda.
- [ ] Background or relaunch the app during a visit timer. Confirm recovery restores the visit agenda and elapsed progress. Check that **Reset all timers** reloads visit durations and that a standard saved checkpoint restores normally.
- [ ] Load a custom or edited program with an ambiguous study or impossible closing window. Confirm the message explains the problem and the standard timer remains usable after switching off.
