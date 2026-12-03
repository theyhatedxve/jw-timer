# JW Meeting Timer — Screen Flows and Navigation Specification

**Received schedules update (2026-12-04):** Settings > Received schedules opens a
profile-independent list with Import schedule file. Import reviews the complete
incoming schedule; a newer revision also shows the complete current copy before
confirmed replacement. Duplicate, older and conflicting files do not overwrite
the saved copy. Details are view-only with confirmed local deletion. Failed
confirmation preserves the review for retry/cancel; receipt tokens guard stale
updates/deletes in transactions. Received copies never change owned assignments,
publishers or cooldown history. Backup v4 includes these records and older backup
restores clear them. See [implementation and owner checks](superpowers/plans/2026-12-04-received-schedules.md).

**Assignment screen update (2026-12-03):** The current local assignment slice opens
from Congregation Profile, with no new tab. It selects a dated Midweek or Weekend
meeting, manages publishers, and edits six task slots under a seven-day cooldown.
See [ADR 0007](adr/0007-local-task-assignments.md) and the
[UI handoff](ASSIGNMENT_SCREEN_UI.md). Historical sharing and assignment flows below
do not describe this narrower restoration. Received-file behavior is described
in the current update above; owner verification is pending.

**Schedule-file export update (2026-12-04):** The Assignment screen offers Share
schedule file, or Save and share schedule file with pending edits. Each attempt
saves a newer revision before sharing one dated meeting as `.jwtschedule` JSON.
Preparation locks edits and navigation; a share failure preserves saved state.
The app reports opening share options, not successful delivery. Recipient import
uses the separate received-schedule workflow above. See [format](SCHEDULE_FILE_FORMAT.md)
and [export plan](superpowers/plans/2026-12-04-schedule-file-sharing.md).

**Assignment image update (2026-12-04):** Assigned tasks opens Preview for the
selected saved meeting. Save and preview first persists pending edits. The complete
PNG contains congregation, meeting type/date, and all six assignments; controls
remain outside the image. Save Image uses Android's document picker, and Share
Image opens Android Share. Rendering, save and share failures are recoverable;
cancellation does not claim a completed save. The new local Expo module requires
an Android rebuild. See [image preview implementation](superpowers/plans/2026-12-04-assignment-image-preview.md).

**Navigation/source update (2026-11-21):** [ADR 0003](adr/0003-react-navigation-and-source-layout.md) replaces Expo Router route files with typed React Navigation 7 stacks/tabs. Existing URL paths are retained through `src/navigation/linking.ts`; current files are mapped in [DIRECTORY_STRUCTURE.md](DIRECTORY_STRUCTURE.md). First-run guards are profile-based, not publishing/sharing authorization. Runtime verification is pending.

**File:** `SCREEN_FLOWS.md`  

**Phase 6 source update:** Home and Settings open `Sync`; Settings also opens explicit isolated `SyncChecks`. Device requests, signed pairing and LAN hosting add QR helpers; discovery only fills an unverified connection code. Sync requires fixed-leader adoption, separate draft grants and complete CURRENT/PROPOSED review before publish/submit. Received schedules prefer verified signed data and retain the legacy-copy fallback. See [ADR 0005](adr/0005-trusted-publishing-and-phase-6.md) and [owner checks](PHASE_6_OWNER_CHECKS.md). No new tabs or timer auto-start behavior are introduced. Phase 7 stays on hold.
**Version:** 1.0 (proposed design baseline)  
**Date:** 2026-11-20  
**Status:** Draft for product and accessibility review  
**Companion documents:** `TECHNICAL_PLAN.md`, `SYSTEM_DESIGN.md`, JWMT-SRS-001, JWMT-SAD-002

## 1. Purpose, scope, and conventions

**Owner decision update (2026-11-20):** Apply [ADR 0001](adr/0001-timer-operation-and-test-device.md) to Timer, Fullscreen and recovery flows: explicit Start for every part, overtime until operator advance, and a checkpoint recovery prompt after unexpected closure. Earlier automatic mode controls are provisional and must not enable automatic start or automatic advance at zero.

This specification defines **Android-first screen hierarchy, Expo Router paths, individual screen contracts, and multistep user workflows** for the offline-first JW Meeting Timer. It describes user experience and navigation, **not application code**.

**Confirmed requirements:** Android only; Midweek and Weekend meeting programs; manual, PDF, and conditionally supported online program input; manual/automatic **local** timer; immersive fullscreen and screen-awake operation; people and meeting-duty scheduling; no accounts; trusted-device pairing; local schedule/assignment synchronization; single authoritative schedule publisher; offline-first SQLite storage; manual backup and transfer. **A running countdown is never synchronized across devices.**

**Terms:** A *person* is an individual in the assignment directory, not a signed-in app account. A *device role* authorizes application operations. A *draft* is editable locally; a *published revision* is an authoritative schedule snapshot signed by the current leader. A *viewer* reads data authorized for its device.

**Route notation:** Paths beginning `/` are public-facing navigation destinations, not network APIs. Expo Router route groups such as `(tabs)` and `(setup)` do not appear in the user-facing URL. Dynamic keys use `[id]`. All route names remain proposals until navigation prototyping.

**Permission labels:** `schedule.read`, `schedule.draft`, `schedule.publish`, `people.manage`, `devices.manage`, `backup.export`, `backup.restore`, `timer.use`. On-device checks and receiving-peer checks both apply. The initial device's setup authority is local and must be bootstrapped securely; it does not imply person-level authentication.

## 2. Information architecture

### 2.1 Primary route map

```text
/                              Bootstrap / loading / recovery router
├── /welcome                   First-use introduction
├── /setup/profile             Congregation profile and locale
├── /setup/device              Local device name and secure identity
├── /setup/permissions         Explain local network, files and display options
├── /setup/finish              Review and complete offline setup
├── /(tabs)/                   Main tab navigation
│   ├── /                       Home / next meeting overview
│   ├── /meetings               Meetings calendar and list
│   ├── /assignments            Assignment calendar, role and person views
│   ├── /timer                  Local meeting timer
│   └── /settings               Settings and administration entry
├── /meetings/new              Select date, type, and creation method
├── /meetings/[id]             Meeting detail and full agenda
├── /meetings/[id]/edit        Program and part editing
├── /meetings/[id]/parts/[partId]  Edit a single agenda part
├── /meetings/[id]/assignments  Assignment roster for a meeting
├── /meetings/[id]/publish     Validate, compare, publish (leader only)
├── /meetings/[id]/history     Revisions / local draft status
├── /assignments/new          Add a responsibility assignment
├── /assignments/[id]/edit    Edit or cancel an assignment
├── /people                   People directory
├── /people/new               Add a person
├── /people/[id]              Person detail, eligibility and duties
├── /people/[id]/edit         Edit person / availability
├── /imports/source           Choose PDF, online, or manual source
├── /imports/parse            Parsing progress and error state
├── /imports/preview          Review extracted parts, edits and diffs
├── /imports/result           Commit result and warnings
├── /timer/fullscreen         Immersive countdown display
├── /timer/settings           Timing rules, alerts and keep-awake preferences
├── /devices                  Paired devices, trust and sync status
├── /devices/pair             Pair by QR / verified invitation
├── /devices/[id]             Device detail, grants, last sync, revoke
├── /devices/leadership       Leader status, transfer and recovery information
├── /sync                     Sync inbox / outbox and conflict summaries
├── /sync/conflicts/[id]      Compare and resolve schedule edit conflict
├── /backups                  Manual backups and transfers
├── /backups/export           Scope, encryption and file destination
├── /backups/restore          Select, validate, preview and confirm restore
└── /settings/profile         Congregation settings and local preferences
```

**Tab hierarchy:** `Home | Meetings | Assignments | Timer | Settings`. People management is reached through Assignments or Settings, not a sixth tab. Import is launched from Meetings. Pairing and backups are reached through Settings. A deep link must never skip setup, trust, permissions, or transaction confirmation checks.

### 2.2 Grouped Expo Router file layout (proposed extension)

```text
app/
├── _layout.tsx
├── index.tsx
├── (setup)/
│   ├── welcome.tsx
│   └── setup/{profile,device,permissions,finish}.tsx
├── (tabs)/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── meetings.tsx
│   ├── assignments.tsx
│   ├── timer.tsx
│   └── settings.tsx
├── meetings/
│   ├── new.tsx
│   └── [id]/{index,edit,assignments,publish,history}.tsx
├── meetings/[id]/parts/[partId].tsx
├── assignments/{new,[id]/edit}.tsx
├── people/{index,new,[id]/index,[id]/edit}.tsx
├── imports/{source,parse,preview,result}.tsx
├── timer/{fullscreen,settings}.tsx
├── devices/{index,pair,leadership,[id]}.tsx
├── sync/{index,conflicts/[id]}.tsx
├── backups/{index,export,restore}.tsx
└── settings/profile.tsx
```

Routes are thin adapters, not feature implementations. Feature screens live under `src/features/*/presentation`. The tree above **extends**, rather than replaces, the baseline structure in `TECHNICAL_PLAN.md`; actual nesting syntax should be verified against the chosen Expo Router version. Navigation groups do not themselves grant authorization.

### 2.3 Navigation rules

1. **Cold launch:** initialize database, migrations, local crypto identity and settings; check `setup_complete`; route to first-use setup or Home. Database corruption enters a read-only recovery screen, not a destructive reset.
2. **Back behavior:** Android Back closes the top modal, returns to the previous detail screen, then returns to the selected tab; fullscreen Back first restores standard timer display without resetting the timer.
3. **Unsaved forms:** Back or tab change prompts `Keep editing / Discard`, unless a save has committed. Form input is transient until a confirmed transaction.
4. **Deep links:** validate IDs, congregation scope, active device grants and local data availability. Invalid, revoked, or deleted targets show accessible error states with a safe destination.
5. **No internet:** no forced authentication or internet blockers. Optional online import displays offline-retry guidance; other functions remain available.
6. **Role changes:** immediately reevaluate authorization before every destructive action and on returning to the foreground; hide or disable privileged controls with meaningful explanations.
7. **Loading:** show skeleton/progress for asynchronous local reads, parsing, decryption and sync; never present an inert interface without status.
8. **Primary timer:** use a locally owned timer session, not timer values mirrored in navigation params or duplicated Zustand stores.
9. **Sensitive routes:** minimize content in Android app-switcher previews where practical; avoid personally identifying data in notification and diagnostic text.
10. **Screen reader navigation:** each screen announces a meaningful title; focus moves predictably after route transitions, errors and dialogs.

## 3. Screen-level specification

Fields below provide **path | purpose | components | actions | states / authorization**. Each screen must have a TalkBack name and accessible actions. Primary action labels must describe the operation, not merely say “OK”.

### 3.1 Bootstrap and onboarding

| Path / screen | Purpose and key UI components | Primary actions | States, guard, and outcomes |
|---|---|---|---|
| `/` Bootstrap | Logo/status, initialization steps, accessible progress | Retry non-destructive initialization; view recovery guidance | DB migration, Keystore access, and setup state. Do not navigate until invariants pass. |
| `/welcome` Welcome | Brief offline/privacy explanation; choice of new setup or restore | `Set up this device`, `Restore a backup` | First install only; no login prompt, no cloud signup. |
| `/setup/profile` Profile | Congregation label, locale, timezone, meeting days, meeting type defaults | Validate and continue | Confirm data entered is local. No unsupported automatic locale assumptions. |
| `/setup/device` Identity | Device display name, generated fingerprint, pairing explanation | Create local identity; continue | Secure identity creation; no raw private key display/storage in SQLite. |
| `/setup/permissions` Capabilities | Contextual descriptions for local network discovery, document picker, keep awake, fullscreen | Continue, request permission when action requires | Denied LAN permission must not block offline timer or manual scheduling. |
| `/setup/finish` Review | Profile summary, security/privacy reminders, setup checklist | `Finish setup`, `Back` | Atomic commit of initial profile/preferences and setup completion; navigate Home. |

**Bootstrap constraints:** An unpaired initial device has local setup authority for its own store. Creating a second device profile must not create a competing schedule leader in the same trusted network without an explicit join/restore flow. Restore as part of onboarding routes to the backup validation workflow with first-run semantics.

### 3.2 Home and meetings

| Path / screen | Purpose and key UI components | Primary actions | States, guard, and outcomes |
|---|---|---|---|
| `/` Home tab | Next Midweek/Weekend meeting cards, upcoming duty summaries, draft/published badges, sync age | Open meeting, launch timer, view assignments, open pending sync | Empty calendar CTA; no internet warning only when relevant; hide private assignments without `schedule.read`. |
| `/meetings` | Month/week/list switch, type filters, date jump, offline-first search | Select meeting, create, import, view calendar | Distinguish cancelled/draft/published; preserve filter/navigation state transiently. |
| `/meetings/new` | Type, date/time, timezone, template/source choice | `Create from template`, `Enter manually`, `Import workbook`, `Retrieve online` | `schedule.draft` required. Prevent accidental duplicates but allow explicitly confirmed special meetings. |
| `/meetings/[id]` | Title, date, sections and ordered parts, planned durations, song/prayer references, assigned people, revision status | Edit, assign, load into timer, publish, history | `schedule.read` for display, `schedule.draft` for edit, `schedule.publish` for publish. |
| `/meetings/[id]/edit` | Program section editor, reordering, add/delete part, duration validation, import provenance badges | Save draft, revert draft, open part detail | On Save perform a single domain validation and ACID transaction; warn when local edits diverge from published revision. |
| `/meetings/[id]/parts/[partId]` | Part type/title, sequence, duration, timed flag, optional song/material reference, notes | Save part, remove part | Validate non-negative duration, meeting ownership, unique ordering, optional reference safety. |
| `/meetings/[id]/assignments` | Duty slots, people, eligibility, date/time conflicts, statuses | Add assignment, reassign, cancel, review conflicts | `schedule.read` to view, appropriate edit grants for modification. Conflict warnings do not silently auto-resolve. |
| `/meetings/[id]/publish` | Preflight checklist, change diff, conflict warnings, final revision preview | `Publish revision`, `Cancel` | Leader + `schedule.publish` + valid active leadership term required; no publish if another canonical revision supersedes base. |
| `/meetings/[id]/history` | Published revision timeline, draft indicators, change summaries, device attribution | Open read-only revision, inspect differences | Do not label device attribution as identity of a human editor. |

**Meeting detail states:** Loading, missing, locally modified, pending leader approval, published, completed, cancelled, conflicting, and read-only. Destructive actions require confirmation and a reversible record/tombstone policy, not wholesale cascading deletes.

### 3.3 People and assignments

| Path / screen | Purpose and key UI components | Primary actions | States, guard, and outcomes |
|---|---|---|---|
| `/assignments` | Calendar/roster view, filter by responsibility/meeting/date/person, upcoming duty list | Open roster, add assignment, open people | Display role, time, meeting, status, and conflict indicators; viewer read-only. |
| `/assignments/new` | Meeting and optional part, person search, responsibility picker, optional slot/time, status | Validate overlap, save draft | `schedule.draft`; eligibility and person active status checked before commit. |
| `/assignments/[id]/edit` | Existing assignment details, change person/role/time, cancellation control | Save, cancel assignment | Detect conflicting changes, stale version and permission revocation; transactional save. |
| `/people` | Local directory, search, active filter, eligibility chips | Add person, open person, filter | Limit personally identifiable data; no email or phone required. |
| `/people/new` | Name and optional eligibility | `Save person` | `people.manage`; duplicate-name warning is advisory, not automatic deduplication. |
| `/people/[id]` | Person details, eligibility, assigned duties, future conflicts/availability | Edit person, view assignments, deactivate | `schedule.read` for authorized detail, `people.manage` for updates; no permanent deletion with historical links. |
| `/people/[id]/edit` | Editable name, status, eligible roles, optional availability intervals | Save, deactivate | Validate times, prohibit free-form sensitive notes by default. |

**Assignment collision policy:** Present warnings and blocking severity according to a congregation setting. A conflict must be explained in text and not conveyed by color alone. Even when a collision is allowed by policy, the user must explicitly acknowledge it.

### 3.4 Timer

| Path / screen | Purpose and key UI components | Primary actions | States, guard, and outcomes |
|---|---|---|---|
| `/timer` | Meeting and part selector, remaining time, progress and overtime, mode switch, Start/Pause/Resume/Reset/Next/Previous controls | Start, pause, resume, reset, advance, enter fullscreen | `timer.use` locally; session is never a peer-sync record. Confirm destructive Reset and mode change while running. |
| `/timer/fullscreen` | Immersive digits, part title, visual warnings, minimal accessible controls, exit affordance | Pause/resume, exit fullscreen, optional next | Keep awake only while requested; Android Back exits immersive view without ending session. Do not rely only on color. |
| `/timer/settings` | Manual/automatic defaults, warning thresholds, overtime behavior, visual presentation, screen-awake toggle | Save preferences, test warning display | Local-only configuration by default; automatic advance rule requires agreed policy and clear operator control. |

**Timer state presentation:** `Idle → Ready → Running ↔ Paused → Completed`, with valid reset and part transitions. Remaining time is computed from a monotonic time source in the active process; UI render cadence is never the timekeeping authority. On app restart, conservative recovery explains uncertainty and requires an operator choice until a verified policy is approved. A timer continues locally even if the network is unavailable.

### 3.5 Import wizard

| Path / screen | Purpose and key UI components | Primary actions | States, guard, and outcomes |
|---|---|---|---|
| `/imports/source` | PDF file selection, optional permitted online source, fallback manual entry, supported format explanation | Choose file, fetch approved source, cancel | No permissions until document picker/network action; internet unavailable disables only online fetch. |
| `/imports/parse` | Progress, file identity, parser diagnostics and cancel | Cancel, retry with another file | Readable/unsupported/scanned/corrupt PDF cases; parser does not mutate meeting records. |
| `/imports/preview` | Extracted meeting date/type, part list, warnings, editable fields, existing-vs-new diff | Correct data, select destination, confirm import | Require manual review, handle multiple meetings and duplicates, protect manually modified fields. |
| `/imports/result` | Created/updated records, skipped entries, errors, source provenance | View meeting, import another | Commit is atomic; errors retain existing database. Never claim complete accuracy for unverified extraction. |

**Online source caveat:** This workflow remains conditional on a legally permitted, reliable machine-readable source. If none is validated, show a clear explanation and retain manual/PDF flows instead of displaying a broken “Sync with JW.org” action.

### 3.6 Devices, synchronization, and leadership

| Path / screen | Purpose and key UI components | Primary actions | States, guard, and outcomes |
|---|---|---|---|
| `/devices` | Trusted device list, last seen, trust state, local sync status, current leader | Pair device, open details, sync, leadership | `devices.manage` for administrative operations; viewer devices see only permitted status. |
| `/devices/pair` | Invitation QR, fingerprint verification, pairing progress, consent and requested grants | Scan/show invitation, compare fingerprint, approve/deny | Require human approval and authenticated key exchange; reject expired, mismatched or reused requests. |
| `/devices/[id]` | Public fingerprint, grants, last sync, trust history | Change grants, revoke, retry sync | Only device administrator; revocation prevents future sync but not deletion of data already copied offline. |
| `/devices/leadership` | Current leader/term, last accepted revision, transfer preflight, split-brain warnings | Initiate authorized handover, accept transfer | No autonomous offline election; unresolved leadership conflict blocks publication without blocking local drafts. |
| `/sync` | Pending drafts, outgoing revisions, latest accepted revision, peer connectivity, errors | Sync now, inspect queued changes, resolve conflicts | User-visible status: local draft / pending / syncing / current / conflict / unavailable. |
| `/sync/conflicts/[id]` | Side-by-side local/remote changes, base revision, ownership and term information | Keep local draft, accept published, manually merge and submit | No silent last-write-wins; permissions and revision guards required for final commit/publication. |

**Pairing screens do not ask for an online username or password.** App-layer authorization is device based; the OS screen lock is a recommended additional safeguard. Schedule readers receive only fields permitted for their grants. Online publication retrieval never uploads private people/assignment records.

### 3.7 Settings and backup

| Path / screen | Purpose and key UI components | Primary actions | States, guard, and outcomes |
|---|---|---|---|
| `/settings` | Profile, timers, device trust, backups, data privacy, app info, troubleshooting | Open settings area | Show local/offline storage indicators; no cloud sync toggle or login. |
| `/settings/profile` | Congregation name, locale/timezone, meeting defaults, conflict policy, accessibility preferences | Save allowed preferences | Validate role and schedule-impacting changes; identify proposed changes requiring leader publication. |
| `/backups` | Last backup metadata, backup scope, retention guidance, local transfer, restore entry | Export, restore, inspect history | Offline; exclude private keys from exports unless a separately approved secure migration flow exists. |
| `/backups/export` | Data categories, manifest preview, encrypted backup passphrase entry, Android file destination | Create encrypted backup, choose destination | `backup.export`; warn about passphrase loss, never log secrets; verify file/hash. |
| `/backups/restore` | File picker, password entry, integrity/schema checks, compatibility and conflict preview | Validate, confirm restore, cancel | `backup.restore`; atomic or carefully staged replacement and rollback; trusted-device identity requires separate re-pairing. |

## 4. Detailed end-to-end workflows

Notation: `→` next screen or step; **commit point** is the operation where persisted data changes; **recovery** describes a reversible failure path.

### F01 — First-run offline onboarding

1. Open app → `/` checks database schema and Keystore availability.
2. Fresh install → `/welcome` explains local storage, offline use, privacy and backup.
3. User selects `Set up this device` → `/setup/profile` enters congregation name, language, timezone and default meeting days.
4. `/setup/device` assigns a display name, creates a hardware-backed or Android Keystore-protected identity where supported, and displays the public fingerprint.
5. `/setup/permissions` explains optional permissions and permits skipping unrelated functions.
6. `/setup/finish` summarizes entered data; user confirms.
7. **Commit point:** local profile, preferences and setup completion written together; local default device authority initialized under the bootstrap policy.
8. Navigate Home with `Create meeting`, `Import workbook`, and `Add people` entry points.

**Edge paths:** Setup cancellation keeps incomplete steps local without marking the app ready; denied LAN permission still allows offline use; Keystore failure blocks pairing only if local timer/database remain safely usable. No network requirement.

### F02 — Create a Midweek or Weekend meeting manually

1. Home/Meetings → `/meetings/new`.
2. Select `Midweek` or `Weekend`, date, time and timezone; choose blank or configured template.
3. Validate collisions and optionally acknowledge an existing meeting of the same type/date.
4. Open `/meetings/[id]/edit` in local draft mode; add sections, songs/prayers, talks/study parts, durations and optional material references.
5. Reorder parts; check nonnegative duration and part ownership; preview full agenda.
6. Save draft. **Commit point:** meeting, sections, parts and local outbox records in one SQLite transaction.
7. Return to `/meetings/[id]`, marked `Draft`; the timer is immediately able to load its local program.
8. If the device is the schedule leader, choose `/meetings/[id]/publish`, inspect diff and publish a signed authoritative revision. Otherwise keep draft for leader review.

**Edge paths:** back prompts for unsaved edits; import or another editor changing the base produces a comparison rather than overwriting; duplicate date is warn-and-confirm, not universally forbidden.

### F03 — Assign microphone, timer, sound, and other duties

1. Open `/assignments` or a meeting's roster.
2. Select `Add assignment`, meeting, responsibility, slot and relevant time/part.
3. Choose active person from `/people` directory or add a new one if authorized.
4. System checks role eligibility, availability and overlapping assignments.
5. On conflict, show involved meetings, roles and times; resolve or acknowledge only if policy permits.
6. Save assignment. **Commit point:** assignment plus local `change_records` journal entry transactionally.
7. Draft status appears in local roster; leader can publish the schedule revision.
8. Paired authorized devices later receive the published revision, not timer runtime state.

**Edge paths:** same-name people remain distinct IDs; inactive person blocked from new assignment by default; unknown time interval displays `Overlap not fully evaluated` rather than claiming no conflict.

### F04 — Start and operate a meeting timer

1. Open `/timer`; select meeting and agenda part from locally saved records.
2. Review configured duration, warning thresholds and manual/automatic mode.
3. Press Start; timer state moves `Ready → Running`, storing its monotonic start reference locally.
4. Display updates from elapsed-time calculations. Pause/resume and next/previous obey valid state transitions.
5. Select Fullscreen → `/timer/fullscreen`; request keep-awake while screen is active if preference enabled.
6. At zero, overtime/alert behavior follows the selected policy. In automatic mode, only approved transition rules run.
7. Exit fullscreen without stopping the countdown; finishing or resetting a session requires deliberate controls.

**Edge paths:** networking failure does nothing to countdown. Foreground/background and device reboot recovery must be explicit and tested. On unexpected restart, display recovered checkpoint and operator action, not a potentially false precise remaining time.

### F05 — Import a downloaded meeting workbook PDF

1. Meetings → `Import` → `/imports/source` → choose PDF through Android document picker.
2. Read the selected document into an app-controlled temporary space only as needed; calculate a content hash.
3. `/imports/parse` performs local extraction and produces structured candidates and diagnostics. No meeting rows change.
4. `/imports/preview` displays meeting dates, sections, songs, prayers, part titles/durations, parser warnings and collisions with existing records.
5. User edits uncertain fields, chooses create/update/skip for each meeting and reviews replacement of manually edited values.
6. Confirm. **Commit point:** accepted meetings/parts/provenance and journal records stored atomically.
7. `/imports/result` summarizes imported, updated, skipped and unresolved items; open resulting meeting.

**Edge paths:** scanned-only files may be unsupported without on-device OCR; encrypted/corrupt PDFs are rejected; canceled import deletes staging; duplicates are deduplicated by source identity plus explicit user choices rather than title matching alone.

### F06 — Retrieve a supported online meeting program

1. Meetings → `Retrieve online` → `/imports/source`.
2. Check internet availability and whether a **permitted, validated** source adapter exists.
3. User selects supported publication/language/week; download only public program content, not private assignment data.
4. Normalize online response to the same `import_candidates` contract used by PDF import.
5. Review/diff → confirm → atomic commit → result.

**Edge paths:** no source permission/adapter → clear disabled state with PDF/manual alternatives; offline/timeout → retry later, keep local records; changed source version → compare before applying. No undocumented JW.org API dependency assumed.

### F07 — Pair two devices and give schedule-reading access

1. On administrative device, Settings → Devices → `Pair device`.
2. Target Android device enters `Join trusted device` onboarding/pair route.
3. Establish local discovery or manual QR invitation, exchange public keys and verify displayed fingerprints/short code using user confirmation.
4. Administrative device chooses the requested congregation scope and minimal permissions (`schedule.read` initially).
5. Both parties approve a short-lived, authenticated pairing session.
6. **Commit point:** trusted peer identities and scoped grants stored transactionally on each device; relevant authorization proof distributed.
7. Target syncs only permitted published schedule and assignment records and displays the accepted revision.

**Edge paths:** reused/expired QR, mismatched fingerprint, wrong congregation, unauthorized inviter, interrupted handshake and revoked devices produce explicit rejection. Pairing does not upload data to the cloud.

### F08 — Publish and sync schedule edits

1. Editor modifies a local draft in `/meetings/[id]/edit` or `/assignments/[id]/edit`.
2. SQLite persists the domain change and local journal in one transaction; UI marks pending publication.
3. Current leader examines incoming drafts and the base-revision diff.
4. Leader accepts/merges allowed changes, passes validation, then publishes revision `N+1` with parent `N` and active leadership proof.
5. Peer opens `/sync` or local discovery triggers an authorized sync; both authenticate and compare accepted revisions.
6. Peer validates signature, parent chain, grants, schema and record invariants, then applies changes atomically.
7. Peer updates accepted revision and shows `Up to date` with a meaningful revision timestamp.

**Edge paths:** interrupted transfer resumes from last committed revision; stale base or concurrent edits enter `/sync/conflicts/[id]`; a disconnected device keeps drafts; revocation stops future sync. Never overwrite local edits silently, and never treat a received timer state as schedule data.

### F09 — Transfer publishing leadership

1. Existing leader opens `/devices/leadership` and selects target trusted device.
2. Review target grants, recent revision, pending conflicts and connectivity.
3. Start an explicit signed transfer; target confirms and verifies the term and parent head.
4. **Commit point:** accepted new `leadership_terms` authority changes with a unique increasing term number and transfer proof.
5. Old leader relinquishes publish authority. Devices later learn the new term during sync.

**Edge paths:** offline target, incomplete proof or competing terms → halt publication and show recovery path; never automatically elect another leader during partition. Lost-leader recovery remains an unresolved governance decision.

### F10 — Resolve a schedule conflict

1. `/sync` shows a conflict badge and lists affected records.
2. Open `/sync/conflicts/[id]`; inspect local value, accepted published value and common ancestor/base.
3. Choose `Keep local as unpublished draft`, `Accept published version`, or `Edit merge draft` if permitted.
4. Validate changed meeting/assignments and current leader term.
5. **Commit point:** resolution record and resulting draft or accepted revision updated transactionally.
6. Only leader then publishes an authoritative new revision; peers synchronize it.

**Edge paths:** device lacks `schedule.draft` → read-only explanation; deletion/edit conflict keeps tombstone history; stale conflict view reloads latest revision before confirming.

### F11 — Create encrypted backup and move to another device

1. Settings → Backups → `/backups/export`.
2. Select permitted data categories, encrypted format, destination and strong passphrase.
3. Export a consistent SQLite snapshot and versioned manifest; omit Android Keystore private keys.
4. Encrypt and integrity-check the resulting file, then hand it to Android file sharing/document storage by explicit user action.
5. Receiving device opens `/backups/restore`, selects file, supplies passphrase and previews included congregation, schema version, time and records.
6. User chooses safe restoration mode; **commit point:** validated staging and atomic database swap or safeguarded migration with rollback strategy.
7. Require re-pairing/re-authorization where device identity has changed.

**Edge paths:** wrong passphrase, tampered file, unsupported future schema, insufficient space and conflicting newer local records → abort or present safe options; never silently overwrite or transfer device private keys.

### F12 — Edit or cancel an assignment after publication

1. Leader/editor opens meeting roster → specific assignment.
2. Change person, responsibility or status. The app presents previous values and any conflicts.
3. Save as a new draft, retaining published history.
4. Leader reviews diff and publishes a subsequent revision.
5. Paired devices receive and validate updated records; the schedule and agenda stay coherent even if a timer is running locally.

**Edge paths:** viewer cannot edit; change referencing inactive/deleted person is rejected; stale version triggers conflict review; cancellation is a status/tombstone change, not hard deletion.

## 5. Interaction contracts and consistency rules

### 5.1 Write path and authoritative sources

```text
User input
  → screen/form state (temporary, Zustand only when useful)
  → application use case
  → permission + schema + domain invariants
  → SQLite transaction (domain rows + change journal)
  → commit event / query invalidation
  → fresh database-backed screen projection
  → optional leader publish / peer sync
```

- **SQLite** is the only durable authoritative source for meetings, people and assignments.
- **Timer domain engine** is the runtime source of truth for elapsed time; optional local checkpoints support conservative recovery. It is not part of schedule sync.
- **Zustand** holds UI presentation state, navigation filters, in-progress form values and nonauthoritative indicators; it must not maintain a conflicting schedule database.
- **Import candidates** remain staged until an explicit user approval and ACID commit.
- **Sync** applies only authenticated, authorized published revisions, preserving local drafts/conflicts separately.

### 5.2 Domain invariants reflected in screens

1. An assignment's part, when provided, must belong to its referenced meeting.
2. A timed part's duration must be nonnegative; zero-time/untimed semantics are explicit.
3. Only the active authorized leader publishes schedule revisions.
4. Missing or stale base revisions trigger conflict handling, not last-write-wins.
5. Deleting/deactivating a person does not erase historical assignments.
6. Publishing requires a valid agenda and enforceable configured assignment policies.
7. Importing never automatically overwrites manually edited fields.
8. Network connectivity is never a prerequisite for an active timer or reading saved programs.
9. Pairing, sync and restore verify integrity and identity before changes are committed.
10. A device without a relevant grant cannot access a privileged route's data through deep linking or background requests.

### 5.3 Status vocabulary (consistent across screens)

| Label | Meaning | Presentation guidance |
|---|---|---|
| `Draft` | Local unpublished edits | Local edit icon plus readable description |
| `Pending` | Awaiting leader review/publish or sync | Explain which step is pending |
| `Published` | Authoritative revision on leader | Show revision identifier when relevant |
| `Up to date` | Peer accepted current known revision | Show last verified sync time; do not claim worldwide freshness |
| `Offline` | No usable online/source or peer transport | Explain which function remains available |
| `Conflict` | Divergent records/terms need review | Text status + link to comparison |
| `Revoked` | Device no longer authorized | No further network access |
| `Unsupported` | Source/document cannot be processed | Safe alternatives and reason |

## 6. Navigation, accessibility, security and error standards

### 6.1 Mobile-first visual hierarchy

- Use a bottom tab bar with five main destinations; no nested horizontal tab crowding on small Android devices.
- Each screen exposes one obvious primary action; secondary actions use concise menus where appropriate.
- Lists support empty-state guidance, searching/filtering where meaningful, and predictable back navigation.
- Timer remains readable in portrait and landscape, at large type scales, with non-color status text.
- Long programs and rosters use virtualized lists with stable keys and accessible ordering.
- Actions changing persistent records expose explicit `Save`, `Publish`, `Restore`, `Revoke`, or `Cancel` labels.

### 6.2 Accessibility acceptance gates

- Target applicable WCAG 2.2 AA outcomes and Android TalkBack behavior.
- Minimum preferred touch area 48 × 48 dp, accessible name/role/value/state, focus restoration after navigation.
- Honor large system fonts (test 200% text scale), adequate contrast, reduced motion, landscape use and error summaries.
- Never represent conflicts, elapsed/remaining time, sync status, or required fields with color only.
- Use accessible countdown announcements sparingly (threshold changes, pause/resume/complete), not every rendering tick.
- If fullscreen hides system bars, provide clear reversible exit action and validate Android gestures and assistive access.

### 6.3 Least-privilege and privacy UX

- Disabled privileged actions display meaningful restrictions when safe; inaccessible data is not fetched for display.
- Device grant changes and revocations require deliberate confirmation; no cloud account is implied.
- Private data should not appear in crash logs, debug telemetry or insecure exported files.
- Any Android permissions are requested contextually when the related feature is used.
- Export/restore flow uses encrypted backups and should avoid exposing private encryption secrets in UI history.

### 6.4 Failure states and recovery

| Situation | Screen response | Safe user action |
|---|---|---|
| Empty congregation | Explain no meetings exist | Create meeting or import PDF |
| Meeting not found | Show missing/cancelled explanation | Back to Meetings |
| Read-only device | Show view-only access | Return to list; request appropriate pairing/grant via administrator |
| No internet for online source | Keep local records usable | Import PDF or enter manually |
| No LAN during sync | Pending status with local change retention | Retry when peers are reachable |
| Corrupt/unsupported PDF | Preserve database unchanged | Choose other file or manual entry |
| Duplicate or overlapping assignment | Show affected records and severity | Change role/time/person or policy-approved override |
| Import conflicts with manual edits | Diff each affected field | Explicit keep/replace/skip |
| Competing leaders | Freeze publication, preserve drafts | Authorized leadership recovery procedure |
| Invalid backup | No destructive write | Retry another file |
| App restart during timer | Show conservative checkpoint and uncertainty | Resume/restart/abandon based on approved recovery policy |
| Migration/DB integrity issue | Recovery state, no wipe-by-default | Verify backup; restore with consent |

## 7. Phase-to-screen delivery map

| Phase | Screens / journeys | Exit gate |
|---|---|---|
| **0 Feasibility** | Clickable route map, timer orientation mock, pairing and PDF import spike prototypes | Navigation, Android native capabilities, a11y and security assumptions evaluated |
| **1 Foundation** | Bootstrap, Welcome, Setup, Home, tabs, Settings, empty states | Offline startup and navigation tests, schema migration integrity |
| **2 Meetings + timer** | Meetings list/new/detail/edit/parts, Timer, Fullscreen, Timer Settings | Create/modify meeting offline and operate manual/approved automatic timer reliably |
| **3 People + scheduling** | Assignments, assignment form/edit, People directory/forms, meeting roster | Eligibility/conflicts, permission checks, transactional writes |
| **4 Backup** | Backup index/export/restore, first-run restore | Encrypted export and tamper-safe restore tested |
| **5 Imports** | Import source/parse/preview/result, source provenance in program detail | Offline PDF review, safe commit, online adapter only if permitted |
| **6 LAN device sync** | Device list/pair/detail, Leadership, Sync, Conflict review, Publish/History | Authenticated trust, scoped grants, signed revisions, conflict-safe convergence |
| **7 Release hardening** | All screens, TalkBack/contrast/large-text, device loss/recovery states | Stable APK/AAB, accessibility and end-to-end regression acceptance |

## 8. Screen and flow testing plan

### 8.1 Unit / domain tests

- Field validation for dates, meeting types, timed durations and assignment role eligibility.
- Timer state transitions and monotonic elapsed-time math; automatic transition policy matrix.
- Permission decision table for viewer/editor/leader/admin roles.
- Import diffs preserving manually edited fields; conflict classifications.
- Navigation state helpers, form dirty-state and status mapping.

### 8.2 Integration tests

- Create/edit/reorder meeting parts in a single SQLite transaction and verify rollback on failure.
- Assignment save with journal entry and stale-version rejection.
- PDF parse candidates → review → transactional import.
- Backup staged restore with bad password/schema and unchanged prior state.
- Peer trust, grant enforcement, signed schedule revision and interrupted transfer resume.

### 8.3 Android end-to-end journeys

1. Clean install → offline onboarding → create Midweek meeting → close and reopen → data persists.
2. Create Weekend program → operate timer → fullscreen → screen awake → exit without losing session.
3. Add people and assign microphone/sound/timer roles → trigger collision → resolve and save.
4. Import test PDF → correct title/duration → commit → verify agenda and provenance.
5. Two Android devices pair → leader publishes → peer syncs schedule while timers stay independent.
6. Editing on two devices offline → reconnect → conflict review → leader publishes valid revision.
7. Export encrypted backup → restore on another test device → verify data and required re-pairing.
8. Toggle airplane mode during every core workflow; only online and live LAN actions fail gracefully.
9. Enable TalkBack, increase font scale, rotate device, and exercise hardware/system Back throughout.
10. Revoke pairing → rejected future sync; attempt privileged deep link → denied.

## 9. Unresolved UX/domain decisions

These must be decided before their dependent screens are considered final. They do **not** block preparation of screen wireframes or early offline features.

| ID | Decision required | Affected screens / flow | Provisional behavior |
|---|---|---|---|
| UX-01 | Android minimum version and tablet expectations | All, fullscreen | Responsive phone-first layouts; test tablets as additional form factor |
| UX-02 | Supported program languages | Setup, import, meetings | Configurable locale with English baseline |
| UX-03 | Automatic timer transitions including zero-time parts and overtime | Timer, settings, F04 | Explicit user-selected policy; never assume silent auto-advance |
| UX-04 | Background/restart timer recovery | Timer, F04 | Conservative checkpoint, operator confirmation |
| UX-05 | Assignment overlapping times with unknown durations | Assignments, F03 | Warn `not fully evaluated`; prevent silent approval |
| UX-06 | Which device grants manage people versus schedule edit | People, assignments, devices | Separate permission scopes; no implicit escalation |
| UX-07 | Whether a non-leader editor submits a draft to leader over LAN or by file | Publish, sync, F08 | Preserve draft pending transport approval |
| UX-08 | Lost-leader recovery / quorum policy | Leadership, F09 | No automatic election; freeze publishing on conflict |
| UX-09 | Officially permitted online program access and update cadence | Import, F06 | Conditional feature; PDF and manual always work |
| UX-10 | PDF languages, scanned documents, OCR requirement | Import, F05 | Native-text PDF extraction first; explicit unsupported status |
| UX-11 | Backup encryption and recovery-key UX | Backup, F11 | Encrypted passphrase file; key never logged |
| UX-12 | Multiple congregation profiles | Setup, Settings, Meetings | One active congregation initially; future extension |
| UX-13 | Exact duration/meeting-part defaults for future workbook changes | Meeting templates, Timer | Configurable templates; source metadata retained |
| UX-14 | Leader publication UI for partial updates and privacy scopes | Publish, Sync | Atomic revision with authorized payload filter |

## 10. Acceptance checklist for SCREEN_FLOWS.md

- [x] Five-tab Android navigation, route map and hierarchy established.
- [x] Every screen specifies a path, purpose, components, actions, permissions and states.
- [x] Onboarding, creation, editing, import, timer, people/assignment, pairing, publication, sync, conflict, backup and restore flows documented.
- [x] Local timer and schedule synchronization remain independent.
- [x] Offline-first, no-login, PoLP, ACID and single-source-of-truth boundaries mapped to interactions.
- [x] Accessibility, errors, destructive-action safeguards and deep-link guards covered.
- [x] Phase-to-screen delivery order and testing journeys supplied.
- [ ] Unresolved decisions reviewed and approved by project owner.
- [ ] Wireframes and component interaction prototypes validated on Android devices.

**Next design deliverable:** Wireframes and UI component specification, using these navigation and action contracts. Application coding should begin only after Phase 0 feasibility decisions and relevant security constraints are validated.


## Home and navigation redesign — 2026-11-22

The approved redesign adds Home, Meetings, Assignments, Timer, and Settings
tabs. Internal tab names are Home, Meetings, Assignments, Timer, and
SettingsTab. Existing root Settings and MeetingPrograms routes remain
available for compatibility.

Home selects the earliest local program dated today or later using the
congregation profile time zone. Programs sharing a date use an identifier
tie-break. Selection refreshes on focus, foreground, and local midnight.

Home shows actual part count, timed duration, and filled technical-duty
slots for that program. Filled slots do not imply eligibility approval.
Received schedules remain separate and open through their existing reader.

Opening a program opens its existing editor. No timer starts automatically.
Sync, backup, trust, and publication rules are unchanged.

Source application and owner verification must be reported separately.

## Meetings redesign — 2026-11-22

Meetings supports Midweek/Weekend filtering and Monday-based week
navigation. Initial week selection uses the congregation profile time
zone. A validated YYYY-MM-DD date selects its containing week.

Every matching local program remains selectable. Selection survives
editor visits. Data reloads on focus, foreground, and explicit retry.
Empty weeks remain visible instead of silently jumping to another week.

Program sections retain saved titles and part order. Expandable cards
show every part and identify untimed items. Program totals include every
part but sum duration only for timed parts.

Create and Edit retain their existing editor behavior. Open timer retains
the existing timer-loading and recovery flow; it never starts timing
automatically. Received schedules remain separate.

Source applied; owner typecheck, tests, and device verification pending.

## Timer presentation redesign — 2026-11-22

The Timer tab presents existing program-management and current-timer
entry actions using shared themed components.

The session screen shows large countdown digits, current status,
elapsed/allotted progress, current and next parts, and expandable
access to the virtualized program agenda. Controls remain scrollable
when large text requires more space.

Progress reads existing monotonic timer state and caps at 100 percent.
It never advances, starts, resets, or otherwise changes the timer.

Start/Pause/Resume, Next/Finish, confirmed Restart, recovery choices,
part menus, snapshot editing behavior, and fullscreen exit retain their
existing handlers. Keep-awake remains limited to active fullscreen
presentation when enabled.

Recovery choices remain explicit. Backgrounding and navigation keep
their existing pause/checkpoint behavior. No timer state is synchronized.

Source applied; owner typecheck, tests, and device verification pending.

## Assignments presentation redesign — 2026-11-22

Assignments and Manage assignments share meeting-week navigation and
single-meeting selection. Initial week selection uses the congregation
profile time zone. Multiple meetings remain individually selectable.

Each selected meeting displays exactly four cards: Mic Server,
Sound Operator, Laptop Operator, and Microphone Adjuster.

The Assignments tab remains read-only. Edit and publisher-management
actions remain exclusive to Manage assignments. Received schedules
retain their separate trusted-reader entry.

All meetings and publishers are loaded and reviewed before display-week
filtering. Filtering must never hide cross-week overlap, missing or
inactive publisher, eligibility, duplicate-duty, or unverifiable-time
warnings.

Meetings and Assignments share the existing validated date dialog through
MeetingWeekPicker. Data refreshes on focus, foreground, and explicit retry.

Source applied; owner typecheck, tests, and device verification pending.

## Settings presentation redesign — 2026-11-22

Both Settings entry routes use the same grouped Settings view.

Groups are General, Programs, Connections, Backups, and Diagnostics.
Existing navigation callbacks remain owned by useSectionScreen.
No setting changes, checks, transfers, or permission grants execute merely
by opening Settings.

Appearance displays the active preference: System, Light, or Dark.
Existing development-only visibility for Design preview is preserved.

Unrecognized actions remain accessible under Other tools rather than
being silently omitted.

Source applied; owner typecheck and device verification pending.

## Profile and publisher presentation — 2026-11-22

Profile setup and editing use shared themed fields and cards.
Validation, review-before-save, conflict handling, and unsaved-change
confirmation retain their existing hooks and handlers.

Publisher search remains virtualized. Empty data, no filter matches,
inactive publishers, loading, and errors retain distinct presentation.

The publisher editor exposes only the four existing technical duties.
Saving, reload confirmation, revision conflicts, and discard protection
retain their existing behavior.

No database schema, assignment eligibility, or synchronization rule changes.
Source applied; owner typecheck, tests, and device verification pending.

## Meeting and duty editor presentation — 2026-11-22

Meeting editor styling resolves the current appearance palette.
Shared themed inputs, radio choices, buttons, and timing toggles retain
the existing form model and handlers.

Section and part ordering, removal confirmation, duration validation,
save conflicts, and unsaved-change protection remain unchanged.

The four-duty editor uses themed cards and a virtualized eligible-publisher
list. Assign, clear assignment, reload, and return actions retain their
existing handlers and checks.

The shared MeetingField also themes workbook-import fields.
The separate legacy part-assignment editor is not changed by this batch.

Source applied; owner typecheck, tests, and device verification pending.

## Import and received-schedule presentation — 2026-11-22

Workbook selection, extraction, candidate review, and extracted-page
previews use themed presentation. PDF limits, warnings, candidate
confirmation, and editor navigation retain their existing handlers.

Received-device lists and schedule details use themed cards.
Trust checks and separate read-only received copies remain unchanged.

The shared received-schedule preview also updates within LAN and Sync
screens. Their surrounding screens remain scheduled for later redesign.

Source applied; owner typecheck, tests, and device verification pending.

## Device and Sync presentation — 2026-11-22

Device identity, pairing, permissions, LAN, discovery, and Sync views
use shared themed document styles and buttons.

Existing trust checks, full fingerprint comparison, grants, fixed-leader
adoption, proposal review, publishing confirmations, and cancellation
handlers remain unchanged.

QR helpers retain existing scan bounds and camera lifecycle behavior.
Opening a screen never grants trust or initiates publishing.

Source applied; owner typecheck, tests, and device verification pending.

## Backup and diagnostic presentation — 2026-11-22

Backup forms and backup/sync storage-check results use themed document
styles and buttons. SQLite diagnostics use shared themed cards.

Password masking, preview, restore confirmation, post-restore restart,
and explicit diagnostic execution retain their existing handlers.

Source applied; owner typecheck and device verification pending.

## Remaining presentation states — 2026-11-22

Profile loading and error states follow the resolved appearance palette.
Retry retains its existing handler.

The legacy part-assignment editor receives themed presentation only.
No route, supported duty, or permission is added. Existing selection,
validation, save, and discard handlers remain unchanged.

Source applied; owner typecheck, tests, and device verification pending.

## Import-first program entry — 2026-11-22

Meetings opens WorkbookImport instead of creating a blank local program.
Existing programs remain editable. PDF candidates still require review
and explicit saving through the existing editor.

Midweek import compares printed minute values with imported timed parts.
Missing or mismatched values and unexpected song counts produce warnings.
Unprinted durations are never invented. Review remains necessary for titles,
order, column extraction, and missing content.

WOL retrieval and Weekend import are separate pending batches.
Source applied; owner typecheck, tests, and device verification pending.

## Watchtower PDF review — 2026-11-22

The existing local PDF importer lists study candidates from the supported
Waray Watchtower layout. Selecting a candidate opens confirmation fields
for the article title, three song numbers, meeting date, and local start time.

The congregation profile supplies the scheduling timezone. Missing profile
data blocks review. The printed study week is displayed for comparison;
it does not determine the actual meeting date or start time.

Opening song requires local confirmation. Missing or ambiguous study songs
remain blank. A valid preview contains five timed parts totaling 105 minutes:
opening song 5, Public Talk 30, middle song 5, Watchtower study 60,
and closing song 5.

Opening the existing editor does not save. Its existing validation,
duplicate protection, and explicit Save action remain responsible for
persistence. Leaving a staged review or replacing its PDF requires
discard confirmation.

Source metadata adds the watchtower-v1 parser identifier. Existing PDF
identifiers remain supported. Older app builds cannot read the new
Watchtower source identifier in local drafts or restored backups.
Local PDF provenance remains excluded from shared schedules.

Source applied; owner verification pending.

## English Watchtower PDF support — 2026-11-22

The existing importer recognizes the supplied English and Waray layouts.
Contents headings determine program language. English uses SONG headers;
Waray uses KARANTAHON. Missing or ambiguous song numbers remain unassigned.

Both languages use the same review form, saved congregation timezone,
105-minute program builder, PDF provenance, duplicate protection,
and explicit editor save. No database migration is required.

Source applied; owner verification pending.


## PDF import checkpoint closed — 2026-11-22

Status: complete based on owner-reported verification.

The owner reported completing typecheck, targeted tests, and device checks
for the supplied English and Waray Watchtower PDFs, including study
detection, song pairs, language, and the 105-minute review preview.

The owner also reported completing saved-program timer checks:
five parts, explicit Start/Next, continued overtime at zero, and offline
operation. Test-device backup/restore retained title, songs, and timezone.

The agent did not run tests, builds, or device checks.
Earlier pending statements remain historical checkpoints.

Scope: supported local PDF layouts. Direct online retrieval remains deferred.

## Assignment and device-sharing retirement: batch 1

Per ADR 0006, active navigation retains Home, Meetings, Timer, and Settings.
Assignment, publisher, device-management, received-schedule, and sync
screens are unregistered. Their Home and Settings entry points are removed.

Home shows meeting details, part count, and timed duration.
Existing meeting import, editor, timer, appearance, profile, and backup
flows remain registered.

Retired source files and legacy route declarations remain temporarily
for the next removal batch. This checkpoint does not claim complete
source or dependency removal.

Source applied; owner verification pending.

## Assignment retirement: shared dependency separation

The owner reported completing batch 1 navigation checks.

Meeting-week calculation moves into the meeting domain. Retired assignment
code temporarily re-exports that function. Home no longer reads or exposes
assignment counts.

Historical sync codecs and types move into domain/legacy. Backup capture
and restore use legacySyncBackup directly. Temporary exports at the old
sync paths keep remaining retired feature files typecheckable.

Backup versions, validation, restoration rules, migration history, and
stored data are unchanged. Some historical validators still depend on
assignment/device helpers; compatibility extraction precedes their deletion.

Feature-source deletion remains pending.
Source applied; owner verification pending.

## Assignment retirement: UI source removal

The owner reported completing the shared-dependency separation checks.

This batch removes 51 retired assignment, publisher, device, pairing,
received-schedule, and sync UI files, including their screens, components,
hooks, and dedicated styles.

Navigation types now contain only registered screens and the four retained
tabs. Assignment section metadata and its temporary action-map entry
are removed.

The dutyOverview utility remains temporarily because its existing test
imports it. Backend feature removal, historical-validator extraction,
native networking removal, dependency cleanup, and obsolete-test cleanup
remain pending.

Stored data, migration history, and legacy backup compatibility are preserved.

Source applied; owner verification pending.

## Assignment retirement: historical validator separation

The owner reported completing the UI source-removal checks.

Historical publisher, duty, device-fingerprint, shared-schedule, and overlap
validation is owned by legacy compatibility modules. Temporary re-exports
preserve remaining retired callers.

Backup publisher reads and duty decoding use legacyStoredRecords directly,
without importing publisher or duty CRUD repositories. Existing validation,
error behavior, backup formats, transactions, and stored data are preserved.

Remaining assignment-dependent meeting-editor constraints are addressed
during backend retirement. This batch preserves their existing behavior.

Backend/native feature deletion and final dependency cleanup remain pending.
Source applied; owner verification pending.

## Assignment retirement: backend and native sharing removal

The owner reported completing historical-validator separation checks.

This batch removes 64 retired backend/bootstrap, utility, string, and test
files, plus the native device-identity module. Active assignment editing,
publisher management, pairing, permissions, received-schedule delivery,
synchronization, LAN transport, and their native adapters are removed.

Historical publisher, shared-schedule, overlap, and sync-format tests point
directly at legacy compatibility modules. Live synchronization mutation
tests are retired; historical document-chain validation remains covered.

Meeting conflict safeguards move to legacyMeetingConflictCheck.
Existing assignment-linked meeting-edit restrictions remain until a
separate preservation-safe data change addresses those links.

Backup encryption, local PDF extraction, migration history, stored data,
and legacy backup capture/restore are preserved.

Unused camera/QR dependencies, remaining obsolete labels, and final
documentation reconciliation remain pending. Rebuild the Android app
to remove the native sharing module from the installed application.

Source applied; owner verification pending.

## Assignment retirement: dependency and label cleanup

Removed the unused camera hook, Expo camera plugin, camera and QR
packages, and retired Home and Settings labels. Updated the npm lockfile.

Legacy backup compatibility and historical assignment safeguards remain.
Owner verification pending.

## Assignment retirement: meeting edits

Retired technical duties no longer block rescheduling. When a program part
is removed, its assignment rows move to the existing legacy archive within
the meeting save transaction. Schema and backup formats are unchanged.
Owner verification pending.

## Assignment and device-sharing retirement closed — 2026-11-26

The owner reported completing typecheck, tests, the Android rebuild,
and the Backup checks diagnostic for meeting edits and restore.

Retired duties no longer block rescheduling. Removing a program part
archives its assignment records in the same save transaction.
Existing databases and backup formats remain compatible.

Earlier pending notes record the status at each batch.

## Fullscreen timer layout update - 2026-11-27

Fullscreen places the current part title above a larger centered countdown,
subject to the current-part visibility preference. Compact Start/Pause/Resume
and Restart controls sit below it. A small list icon opens the timer picker;
selection stays disabled while running. The picker retains Finish program
for the final part. A small exit icon sits in the top-right corner.
All controls retain at least 48 dp touch targets.

The standard Timer view retains its layout. Fullscreen size, color, progress,
per-part elapsed time, restart, and recovery behavior remain supported.
The Settings preview uses the same fullscreen face. No rotation control is added.
Owner typecheck and Android portrait/landscape verification remain pending.

## Estimated meeting finish update - 2026-11-27

The finish estimate follows the live projection described in the
[JW Time manual](https://jwtime.github.io/jwtime/en/manual.html#schermata-principale).
It remains visible while paused and ready between parts. It stays fixed
during a normal running countdown and uses the active and later parts'
remaining durations, including saved elapsed time. While a part is paused,
its elapsed time stops but the finish moves later with the pause duration.
Waiting to start another part also moves the finish later. Running overtime
extends the finish without reducing later parts' allotted time.
Resume continues the projection without adding the pause twice.
Completion freezes the final estimate; loading another program creates a
fresh estimate. Formatting remains time-only in the program/profile time zone.
Owner regression tests, typecheck, and Android verification remain pending.

## Agenda: reset all timers - 2026-11-27

The agenda offers Reset all timers while paused, ready, or completed.
Confirmation reloads the program currently saved in Meetings, restores
its allotted durations, clears elapsed history for every part, and selects
the first timer in Ready. Saved meeting records remain unchanged.
A practice program resets to its current allotted durations.
Cancellation or an unavailable saved meeting preserves session progress.
The existing checkpoint save path persists the reset; save failures retain
the previous session through its existing recovery behavior.
Owner typecheck and Android verification remain pending.

## Local PDF automatic timer import - 2026-11-27

Selecting a local workbook or supported English/Waray Watchtower study PDF
now extracts, validates, and saves its complete weekly programs automatically.
There is no extracted-text review, song/date form, or Meeting Editor step.
The importer reports saved, already-saved, and incomplete/failed weeks.
Open Meetings selects a saved program; timers can be edited there as usual.

Midweek uses the same completeness checks, song durations, and counsel
timers as online import. Weekend shares the online layout: opening song,
30-minute public talk, study song, 60-minute Watchtower study, closing song.
The opening song remains unnamed when the publication does not specify it.
Watchtower study dates use the printed year; workbook dates use the original
publication filename. The local profile supplies the time zone.
Incomplete dates/songs/durations are reported without guessing.
Existing programs of the same week, type, and language are preserved.
Each save uses the existing transactional MeetingService path.
Leaving during extraction prevents subsequent saves. Online import continues
to use website content only. PDF selection/extraction stays local.
Owner typecheck, parser/service tests, and Android verification remain pending.

## Meetings calendar popup - 2026-11-27

Tapping the meeting week opens a calendar popup instead of a date text field.
The popup shows a Monday-first month grid, previous/next month controls,
and the selected day. Show this week applies that day's existing week
selection; Cancel and Android Back close without changing the selected week.
Calendar dates remain independent of UTC/device time conversions.
The popup supports portrait/landscape scrolling and 48 dp day targets.
No new native dependency or Android rebuild is required for this UI change.
Owner typecheck, calendar tests, and device verification remain pending.

## Home cards for online and PDF imports - 2026-11-27

Home treats programs without a scheduled start time as weekly programs.
Their Monday date identifies the week, so they remain eligible throughout
that week in the profile time zone. This applies equally to WOL, PDF,
Midweek, and Weekend programs. Past scheduled meetings and previous-week
programs remain excluded. Existing card counts, timed duration, and
Open program routing use the selected saved meeting as before.
Owner typecheck, Home regression tests, and Android verification remain pending.

## Home meeting overview redesign - 2026-11-27

Home follows the approved reference: welcome/overview header, Settings
shortcut, offline-ready banner, dark Up next meeting card, and mint
Open meeting program button. Part count and timed duration sit inside
the meeting card. Quick access contains two equal Meetings/Timer cards.

Recent session displays the saved checkpoint's actual current part and
remaining/overtime digits. A saved Running checkpoint is labelled Saved at,
not presented as a live timer. Tapping it opens the existing Timer tab
with its existing recovery flow. No checkpoint or practice-only data
shows an empty recent-session state. Checkpoint read errors do not hide
the meeting overview. Viewing Home never starts or changes a timer.

The redundant Home navigation title is hidden; its header respects the
top safe area. Other screen headers and the bottom tab navigation remain.
Colors support light/dark appearance, text wraps, and buttons retain
minimum touch targets. Current-week WOL/PDF selection and empty/error
states retain their existing behavior. No new dependency or schema.
Owner typecheck, Home regression tests, and Android visual checks pending.

## Meetings screen visual redesign - 2026-11-27

Meetings follows the approved reference: in-page title/subtitle and plus
button, segmented Midweek/Weekend control, bordered calendar week picker,
and compact PDF/WOL/Manual source choices. The source count reflects
actual saved source types; absent sources are not fabricated.
Multiple records from one source retain separate numbered choices.

The agenda groups all saved parts under numbered pastel section headers.
Each part is an editable title/duration card. Untimed parts remain visible.
The program summary counts timed parts and their allotted durations.
Open timer stays fixed below the scroll area, above the existing tabs.

The plus button opens Add timer, Import from WOL, and Local PDF actions.
Add timer uses the existing validation/save path inside a scrollable popup.
Part edit/delete confirmation, calendar selection, import cancellation,
duplicate handling, and timer routing retain their existing handlers.
The redundant navigation header is hidden only for Meetings.
Light/dark colors, top safe area, text wrapping, and minimum touch targets
remain supported. No data schema or dependency changes.
Owner typecheck, calendar tests, and device visual checks remain pending.

## Timer screen visual redesign - 2026-11-27

The standard Timer view follows the approved reference: Timer heading,
meeting/week caption and state badge, dark current-part card with large
countdown, allotted duration, elapsed progress, and remaining/overtime state.
Resume/Pause and Restart use two adjacent controls. The existing Choose
timer selector remains below them and stays locked while running.

An Up next card selects the next part through the existing guarded
selection/confirmation handler while paused; it does not auto-start it.
The dark Enter fullscreen button and keep-awake switch remain below.
Agenda popup/reset-all, current clock, live estimated finish, recovery,
and per-part elapsed history remain available. Fullscreen rendering and
customization retain their existing path.

Normal countdown sizing accounts for the new card padding and available
width. The layout supports light/dark appearance, scrolling, large text,
and minimum touch targets. No timer engine, schema, or dependency changes.
Owner typecheck, timer regression tests, and Android visual checks pending.

## Settings screen visual redesign - 2026-11-27

Settings follows the approved reference: in-page title/subtitle, uppercase
group labels, and individual rounded navigation cards with circular icon
badges, descriptions, and chevrons. Groups are General, Programs, Timer
and data, and Developer tools. Every existing destination is preserved,
including separate backup recovery checks and the development-only
styling preview. Current profile/appearance values remain in accessible
row labels. Selecting a row retains its existing navigation handler.

The Settings tab uses the custom header and top safe area. The legacy
root Settings route keeps its native Back header without duplicating
the page title. Light/dark appearance, large-text wrapping, scrolling,
and minimum touch targets remain supported. No settings persistence,
backup, import, schema, or dependency changes.
Owner typecheck and Android navigation/visual verification remain pending.

## Fullscreen timer Quiet Focus redesign - 2026-11-27

Fullscreen follows the owner's portrait and landscape references.
Portrait places Exit fullscreen and the state badge above the centered
meeting/part and countdown, with Resume/Pause and Restart part above the
View program action. Landscape uses a meeting/part header, state badge,
large centered digits, progress, and one bottom control row with Program
and an accessible Exit icon. Short viewports can scroll.

The owner confirmed dark reference defaults in both app themes. Existing
explicit custom colors, digit sizes, and title/progress switches retain
precedence. The customization preview and default-color swatches use the
same resolver as the actual display. No stored preference schema changes.

Digits fit their measured region and device font scale. Program selection
remains disabled while running; selection, per-part elapsed history,
restart confirmation, Finish program, recovery, keep-awake, and Android
Back retain their existing handlers. No forced orientation or rotation
button is added. Standard Timer rendering remains separate.

Impeccable context is recorded in PRODUCT.md, DESIGN.md, and
.impeccable/surfaces/fullscreen-timer.md. Owner-run typecheck, fullscreen
and timer regression tests, and portrait/landscape screenshot checks
remain pending. Source inspection is not a visual-fidelity verdict.

## First-use introduction - 2026-11-27

New users see the owner-approved skippable three-step intro before the
existing congregation profile setup. It explains program import, deliberate
timer controls, and local profile/offline use in the Quiet Focus style.
Next/Back and accessible progress guide the intro. Skip intro and the
last action open SetupProfile without bypassing required profile validation.

Only the unconfigured navigation group contains Onboarding and SetupProfile.
Existing saved profiles open Main directly. Successful profile creation
replaces the setup group, so Back cannot reopen onboarding after completion.
If setup is abandoned before saving a profile, the intro can appear again
on relaunch. Existing profile read-error recovery stays unchanged.
No onboarding flag, database migration, network request, sample meeting,
automatic timer, or dependency is added.

Android Back returns to the previous intro step while the intro is focused;
it retains normal platform behavior on the first step and on other screens.
Both themes, safe areas, font scaling, and small/landscape scrolling are
supported. Owner typecheck, clean-install flow, Skip/Back, failed-save,
relaunch, and existing-profile device checks remain pending.

## Settings: reset app (2026-11-27)

Settings ends with Reset app. Native confirmation explains permanent deletion
of programs, profile, timer progress and preferences. Cancel leaves data intact.
Confirm unmounts the application, clears both app and timer SQLite databases
and private import/temporary backup files, then remounts with default preferences
and opens onboarding. Original PDFs and externally exported backups remain.

A private pending marker is written before deletion and removed only after
every store is cleared. Interrupted or failed resets block the application
until a retry finishes; startup checks the marker before mounting providers.
Owner-run Android, lifecycle, accessibility and automated checks remain pending.

## Reference onboarding redesign and optional setup - 2026-11-27

This supersedes the earlier three-step intro's required-profile gate.
The owner supplied a reference with a teal welcome, two light feature
pages and a final ready page, and explicitly allowed setup later.

Get started opens the program overview, Next opens the timer overview,
and Next opens You're Ready. Skip jumps to ready. Back, including Android
Back, returns one page. Set up now opens the existing validated profile
form. Do it later writes onboarding_complete to app_preferences before
entering Main, without creating a dummy congregation or sample program.

The saved preference skips onboarding on relaunch. Saving a first profile
after deferral replaces the navigation group and returns Home. Home and
Meetings show setup prompts while no congregation exists; Settings retains
Congregation profile. Program imports still need the profile's language
and time zone. Read errors retain a retry boundary. Failed completion
writes leave the user on ready with an error and retry action.
Reset app removes this preference with the rest of app_preferences.

Welcome remains dark teal; other pages respect appearance. Illustrated
program/timer previews are static native UI. The mint meeting-hall image
is bundled locally. Portrait stacks content; wide landscape splits it.
Safe areas, font scaling, accessible progress and scrolling remain.
Owner-run typecheck, tests, TalkBack, portrait/landscape screenshots,
setup-now/later relaunch, first profile save after deferral, and reset
checks remain pending.

## Congregation profile reference redesign - 2026-11-27

SetupProfile and EditProfile now share the owner's reference layout:
Back/title header, decorative settings badge, mint meeting-hall hero,
grouped congregation details, icon-led name and timezone fields,
full-width language radio choices, and teal Review profile action.
Review/save/keep-editing use matching summary sections. The bundled
onboarding building artwork is reused; no remote asset is fetched.

Timezone is a searchable modal selector. Supported native Intl zones are
listed when available; a common-zone fallback and custom IANA entry keep
manual input available on runtimes without enumeration. Selection updates
only the draft. Existing validation runs on Review, including for custom
values. Closing the selector without choosing makes no changes.

Existing default timezone, name limits, selected language, validation,
revision checks, persistence and unsaved-change confirmation remain.
The new header Back returns from review to editing and otherwise uses
guarded navigation. SetupProfile with no previous route returns to
Onboarding; editing keeps its existing Main/Settings fallback.
Language and field errors remain accessible next to the relevant control.

The form scrolls and avoids the keyboard. Dark mode uses current palette
tokens. Hero artwork stacks on narrow screens and at large font scales.
Owner-run typecheck, new/existing/deferred profile navigation, timezone
search/custom-invalid input, review/save, discard, TalkBack, keyboard,
font scaling and portrait/landscape visual checks remain pending.

## Onboarding swipe navigation and fixed controls - 2026-11-27

Onboarding now uses native horizontal paging across welcome, program,
timer and ready pages. Get started and Next remain available as centered,
full-width bottom buttons. Skip and on-screen Back arrows are removed.
Android Back still returns one page; the introduction progress control
also offers accessibility increment/decrement actions.

Each page can scroll vertically, while primary controls sit outside that
scroll region. Set up now and Do it later stay in the final page's fixed
bottom footer. Setup keeps its existing route and deferred setup keeps
its existing durable preference/error handling.

Page width is measured inside the safe area and the selected page realigns
on width/orientation changes. Native button-driven paging respects reduced
motion. Offscreen page content is excluded from the accessibility tree.

Owner-run checks remain pending: swipe both directions through all four
pages, button/swipe agreement, vertical scrolling, rapid Next taps, Android
Back, portrait/landscape, large text, TalkBack, and final setup action.
No automated UI/gesture test runner exists in this checkout; source review
and diff checks do not verify native gesture behavior.

## Onboarding swipe removal - 2026-11-27

At the owner's request, horizontal swipe navigation and slide transitions
are removed. Onboarding renders only its current page. Get started and
centered full-width Next buttons advance; Android Back and accessible
progress actions retain their existing navigation behavior.

Vertical scrolling remains for long content. Set up now and Do it later
remain in the fixed final footer. Skip and on-screen Back arrows remain
removed. No profile, preference, setup or reset behavior changes.
Owner-run typecheck and button/Back, vertical scroll, no-swipe, rotation,
and final setup visibility checks remain pending.

## Onboarding button rendering correction - 2026-11-27

The owner's emulator screenshot showed Get started text without its pill
background, with its chevron on a separate row. The same shared button
made light-text Next and setup actions appear missing on light pages.

Source tracing found a NativeWind interop incompatibility: the onboarding
Pressable supplied a style callback. The installed CSS interop collects
that callback as an inline declaration, then spreads it as an object
instead of evaluating it, dropping the button's container styles.
The existing AppButton uses NativeWind pressed styling without a callback.

IntroButton now passes a static style array and uses active:opacity-75
for feedback. Welcome uses a full-width white pill; Next and Set up now
use solid primary surfaces, with centered labels and a right-aligned
chevron. All existing navigation and setup handlers remain.
Decorative waves now sit behind the full-width body instead of inside
the padded content column, removing the inset rectangular artwork block.

Diff/source checks are not a runtime verdict. Owner-run typecheck and
emulator checks remain pending for visible Get started, both Next buttons,
Set up now/Do it later, pressed feedback, both themes and large text.

## Profile control rendering correction - 2026-11-27

The owner's emulator screenshot showed the timezone icon, value and
chevron stacked without a border, an invisible selected language option,
and missing primary-action surfaces. These controls used Pressable style
callbacks, the same installed NativeWind interop incompatibility traced
during the onboarding correction.

Profile Back, timezone field, language radios, review/save/edit actions
and timezone-picker options now pass static style arrays. NativeWind
active/disabled classes provide feedback. This restores the field's
horizontal bordered layout, full-width language choices with selected
checkmark, and primary action surfaces without changing their handlers.

The profile hero now gives copy and illustration separate layout columns,
clipping artwork inside its own region so it cannot overlap the text.
Narrow/large-text layouts still stack those regions.
Owner-run typecheck and emulator checks remain pending: selected language
visibility, timezone selection/search, Review/Save/Keep editing, Back/discard,
both themes, large text and header artwork.

## Icon library update - 2026-11-27

All app icons now use lucide-react-native through the existing AppIcon
component. The hand-authored icon path map is removed. Existing icon
names, caller-provided size/color and decorative accessibility behavior
remain. Lucide uses its standard 2-unit stroke and the existing installed
react-native-svg dependency. Decorative wave SVGs remain artwork.

Owner-run typecheck and Android visual checks remain pending for tabs,
Home/Meetings, timer/fullscreen, Settings, profile and onboarding.

## App logo update

The owner-provided workbook-and-stopwatch logo is now bundled as
assets/app-icon.png. The icon version omits the external wordmark and
canvas. app.config.ts references the 1024px master for future native icon
generation. Current local Android launcher/round-launcher resources were
regenerated for all five density buckets without running an app build.

Onboarding welcome and ready screens display the same asset through
OnboardingMark. General interface icons remain Lucide.
Owner-run typecheck, native rebuild/install, launcher and onboarding
visual checks remain pending. A Metro reload updates JS content but
does not replace an installed launcher's native icon.

## Timer session editing - 0.0.3

In the regular Timer screen, expand Choose timer. Each timer name has a separate
Edit button on the right, including the selected row. Editing is available only
while the session is Ready or Paused. Running, completed, recovery, and storage
error states cannot save edits.

The editor changes the title and allotted duration (minutes and seconds,
1 second through 24 hours). Save validates the existing session snapshot, preserves
part IDs, selection, status, and all elapsed progress, and writes only the timer
checkpoint. A shortened duration may put existing progress into overtime.
Saved meeting records and their revisions remain unchanged.

Cancel discards the draft. Switching screens, backgrounding, or replacing the
program closes the editor; a stale editor cannot save into another program.
Recovery retains the session edits. Reset all timers or reopening the saved
program from Meetings restores saved defaults. Fullscreen controls stay as before.

Owner checks: edit selected and other parts while paused, preserve elapsed time,
shorten below elapsed for overtime, verify remaining/estimated finish, recover
the checkpoint, cancel drafts, reject blank titles/invalid durations, and confirm
Meetings is unchanged. Confirm no edits while running and no stale saves after
navigation or reset. Typecheck and timerAgenda tests remain owner-run.

## Timer colors and icon-only editing - 0.0.3

The owner approved automatic countdown colors on both regular and fullscreen
displays, overriding custom countdown colors. Above 10% of the allotted duration
remaining, the countdown is green. At 10% or less remaining but above zero, it is
yellow. Zero and overtime are red. Use actual remaining milliseconds, not rounded
display seconds. Pausing keeps the same color; session duration edits recompute
the threshold. Digital digits, progress fills, analog hands, and remaining-time
sector share the same rule. Fullscreen preview uses it too.

Existing background, title/details, and overtime-accent customizations remain.
The analog remaining-color picker is hidden because that sector now changes
automatically. Stored legacy color preferences are retained without a migration.

Choose Timer rows now show only a pencil icon for Edit. The timer-specific
accessibility label and minimum touch target remain.

Owner checks: verify a 10-minute timer is green above 1 minute, yellow at
1 minute and below, and red at zero/overtime. Check paused state, session duration
edits, Digital/Hybrid/Analog fullscreen and preview. Confirm the pencil still
opens the session editor. Tests and device checks remain owner-run.

## App interruption and one-hour recovery - 0.0.3

The owner superseded the earlier pause-on-background behavior. A running timer
keeps its running checkpoint when the app backgrounds or unmounts. Foreground
timing still uses the monotonic engine. On returning within one hour (including
the exact one-hour boundary), add elapsed wall-clock time since the checkpoint,
rebase onto the current process monotonic clock, and resume without prompting.
This applies across process death and phone restarts while the device clock
remains consistent. Manual Ready/Paused states do not auto-start or accrue downtime.

After more than one hour away, show Recover saved timer. The owner chose paused
checkpoint recovery that excludes closed time. Completed programs never require
recovery. Clock rollback or invalid timing data also uses explicit recovery.
No one silently restarts, resets, or advances the selected part.

Capture one checkpoint at the start of backgrounding, stop background checkpoint
ticks, and resolve the absence once on foregrounding. Pending recovery is not
overwritten by later lifecycle events. Initializing the Timer tab on app entry
ensures reopening on Home does not defer the resume/recovery decision.
Session edits, selected part and all per-part elapsed history remain in the
existing checkpoint format; no database migration or background service is added.

Owner checks: run a timer, switch tabs, background/lock the phone briefly, and
return; repeat after force-closing and reopening. Expect running time to include
the short absence exactly once and to enter overtime when appropriate. Pause
manually before leaving and confirm it stays paused. Test the over-one-hour
recovery prompt, restore without closed time, completed programs, and session
history. Check cold launch on Home as well as opening Timer directly.
Typecheck, regression tests and device lifecycle checks remain owner-run.

## Hidden developer tools - 0.0.3

The owner requested hiding Developer Tools in Settings. The developer group
(Diagnostics, Backup recovery checks, and Style preview) is not rendered in
development or release builds. Its action IDs remain recognized so these rows
do not reappear under Other tools. The diagnostic implementations and existing
routes remain intact; this is a Settings visibility change.

## Recurring congregation meeting schedules

Congregation Profile now has Midweek and Weekend weekday/time controls. Android
native dialogs select an ISO weekday (Monday through Sunday) and local meeting
time. Times use the profile timezone and are stored in HH:mm format. A type may
remain unconfigured, but a configured schedule needs both fields. The existing
review screen displays both schedules and warns that imported programs will move.

Saving changes the profile and reschedules existing imported programs for affected
types in one SQLite transaction. Program dates move only within their original
Monday-based publication week. A timezone change realigns all configured types;
name/language-only edits do not move dates. The operation changes parent schedule
fields and revisions without rewriting titles, sections, parts, durations, IDs,
or import provenance. Manual programs and active timer snapshots stay unchanged.

Future PDF/WOL insertions read the current profile inside the save transaction
and apply the same alignment rule. Week-based duplicate checks still match the
source publication week. Clearing a schedule leaves current program dates intact
and disables automatic alignment for that type.

An existing custom end-time interval moves with the start time. A range that would
cross midnight is rejected, preserving the prior profile and every program through
rollback. Adjust that program in Meetings before choosing such a schedule.

Older profiles and backups remain readable with no inferred meeting times.
A new Android build is required for modules/meeting-schedule-picker. Older native
binaries show a rebuild message instead of inventing selections.

Owner checks: native picker confirmation/cancellation, incomplete-field validation,
review/save/cancel, Midweek-only and Weekend-only changes, local timezone and year
boundaries, new PDF/WOL imports, saved imported programs, duplicate import retries,
manual programs, active timer preservation, and backup round trips. Test a custom
end-time conflict and confirm profile and program dates all remain unchanged.
Typecheck, tests, native compilation, SQLite rollback, and visual/device checks
remain owner-run; source checks alone do not prove these behaviors.

## Home congregation profile shortcut

The owner reported completion of the preceding schedule step. The Home header
shortcut now opens Congregation Profile directly through the existing EditProfile
route. Its gear is replaced by the Lucide users icon, with a Congregation profile
accessibility label. The Settings tab and its existing profile entry remain.
Returning from the profile editor goes back to Home.

## Startup loading screen

App startup checks and profile initialization share a branded loading screen with
the existing app icon, configured app name, activity indicator, and version footer.
The version comes from the bundled Expo app configuration rather than a hardcoded
number. A missing version is labeled unavailable instead of inventing a value.

The screen renders through existing initialization boundaries and disappears when
those checks finish. No fixed minimum delay, extra readiness state, network check,
or native dependency is introduced. Before saved appearance is available, it uses
the system scheme; profile loading uses the resolved app scheme. Onboarding and
Home routing remain owned by the existing navigator.

Reset progress and startup/profile failures retain their existing error and Retry
screens. Android still displays its own native launch splash before JavaScript UI
is ready; this change is the app loading view after that handoff.

Owner checks: cold launch with/without a saved profile, correct build version,
Light/Dark appearance, large text, startup retry/error handling and app reset.
On fast devices the loading view can be brief. Runtime and visual checks remain
owner-run; no tests or builds were executed for this UI change.


## UI/UX refinement: action hierarchy and countdown readability (2026-11-29)

Source implementation of approved Task 1 is present; typecheck, tests and
rendered device verification remain owner-run and pending.

Session Edit keeps Save primary and Cancel secondary. The update dialog keeps
Download/Install primary and Later/Close/Cancel secondary, without changing any
handlers, disabled states, persistence or APK validation.

Fullscreen customization offers Normal, Warning and Overtime preview states.
Warning shows 00:30 of a five-minute part: exactly 10% positive time remaining.
These choices are preview-only and do not add a saved preference.

Countdown state still uses raw milliseconds: green above 10%, yellow at or below
10% while positive, and red at zero/overtime. The same presentation resolver uses
the actual background in regular/fullscreen/live/preview displays. Rendered shades
may adjust; saved background and color preferences are not rewritten. Ordinary
details use a 4.5:1 target; large bold countdowns and essential hands use 3.1:1,
with native digit fitting bounded to a 20-unit readable minimum after font scaling.

The analog face remains transparent. Its existing remaining sector can increase
opacity from 0.65 to achieve a 3.05:1 composite target against the actual background.
Narrow exact-background underlays separate hands, tick marks and labels from the
sector. No whole-dial backing is added. These mathematical targets are not proof
of rendered legibility or recognizable state hues on every custom background.

Owner checks: paired buttons in both themes; Normal/Warning/zero/Overtime; white,
dark and medium-gray custom backgrounds; all three display styles; compact
portrait/landscape; 200% text and TalkBack. Check thin hands/captions over both
filled and unfilled sectors, long fitted countdowns and unchanged saved colors.


## Timer selection and recovery clarity (2026-11-29)

Approved Task 2 source implementation is present. Source review passed; owner
typecheck, regression tests and rendered/device checks remain pending.

Choose Timer rows now show allotted duration and elapsed time, with part position
and section context. The active row reads the timer engine; other rows read retained
per-part history. Repeated titles remain distinct by position and section, including
TalkBack selection and icon-only edit labels. Rows are constructed only while the
chooser is open. Duration formatting is shared with the existing agenda.

The chooser uses Lucide chevrons. Running-state guidance explains pause-before-
selection/editing on the normal Timer screen; fullscreen guidance mentions selection
only, matching its existing controls. Its text uses the actual-background contrast
resolver. The editor explicitly names the session scope. Existing selection
confirmation, saved meeting independence and explicit Start/Resume remain unchanged.

Long-interruption recovery keeps Restore primary and Reset this part secondary.
Reset confirms before discarding nonzero selected-part elapsed progress. Cancel,
Android Back and dismiss perform no recovery write. An unchanged zero-elapsed part
can reset without confirmation. A confirmed reset still waits Ready for Start;
other part histories and saved meeting defaults remain intact.

A captured checkpoint and lifecycle epoch guard reject confirmation after background,
focus loss or checkpoint replacement. The existing prompt lock prevents duplicate
confirmations. Storage failure retains pending recovery for retry. The one-hour
catch-up/paused-recovery policy is unchanged.

Owner checks: repeated titles and different elapsed histories; current/future
session edits while Ready/Paused; checkpoint reopen; TalkBack and large text;
portrait/landscape fullscreen with light/custom backgrounds; nonzero recovery
cancel/confirm/Back, repeated taps, storage failures and stale confirmation.


## Congregation schedule feedback and accessibility (2026-11-29)

Approved Task 3 source implementation/review passed. Owner tests, real SQLite
rollback checks and rendered/accessibility evidence remain pending.

Day/time picker accessibility labels include the selected weekday/time or Not set.
Incomplete weekly schedule feedback identifies Midweek, Weekend or both. Editing
and picker cancellation retain the existing draft behavior.

Review warnings appear only for configured meeting types whose schedule or timezone
actually changes. They show old and new schedule/timezone values. Name/language-only
edits do not show reschedule warnings. Clearing a schedule retains the existing rule:
it disables future alignment without moving existing programs.

An imported program with a custom end interval crossing midnight raises a typed
schedule conflict. Profile saving catches this only after the existing transaction
unwinds. Feedback names the original program title/date, states that nothing was
saved, and suggests adjusting its end time in Meetings or choosing an earlier start.
The editable profile draft remains available through Keep editing and a new review.

No transaction boundaries, meeting persistence, child parts, import provenance,
manual programs or active timer snapshots were changed.


## Current-week WOL import clarity (2026-11-29)

Approved Task 4 source implementation/review passed; owner tests and device
checks remain pending. The import dialog now uses the existing Midweek workbook
or Weekend Watchtower current-week action label. It explains that WOL uses the
current week in the congregation timezone, regardless of the browsed week.

Success and already-saved messages identify the actual returned publication week,
including its year, through the shared date-only formatter. Already-saved feedback
states that the saved program was kept. Existing returned-week navigation remains.

Empty Meetings provides Import program, opening the same Add or import dialog
as the header action. It retains the busy lock and shared accessible button.
No importer, request, parser, source selection or persistence behavior changed.
Duplicate protection, cancellation and website-only online/local offline PDF
boundaries remain in their existing owners.


## Manual update-check error feedback (2026-11-29)

Approved Task 5 source implementation/review passed; owner tests and runtime
verification remain pending. Manual checks distinguish connection failure,
ten-second timeout, GitHub rate limiting, HTTP server/access failure and invalid
release/APK metadata. Messages contain fixed guidance, not remote bodies or
exception diagnostics. Local preference-storage and invalid installed-version
failures have separate messages rather than being called connection problems.

Manual failures offer Close and Try again; an invalid installed-version
configuration offers Close only and directs installation of a correctly versioned
build. A manual retry continues to bypass the daily automatic-check throttle.
No new background retry loop is introduced. Automatic failures and cancellation
remain quiet; no-release and current-version notices retain their existing flows.

GitHub 429 is rate-limited; 403 is rate-limited only when response headers indicate
exhaustion/retry. Other HTTP failures use the server/access category. External
cancellation takes precedence over timeout. The existing trusted APK offer,
download, verification and Android installer handoff remain unchanged.


## Current-month WOL import (2026-11-29)

This owner-approved feature supersedes the earlier current-week import scope.
The selected Midweek or Weekend action imports the current calendar month in the
congregation timezone. Weeks are selected by the configured recurring meeting
weekday falling in that month, including publication Mondays in a prior month.
When no weekday is configured, Monday (Midweek) or Sunday (Weekend) selects the
publication weeks only; no saved meeting start time is invented.

A monthly batch pins its month and individual ISO week/year URLs once, then uses
the existing website-only parser, validation, duplicate guard and meeting saves
sequentially. Each successful week commits immediately to local SQLite. Existing
programs are kept, including matching local/PDF programs. Unavailable weeks do
not discard successful weeks; results show imported, already-saved and unavailable
counts with missing publication Mondays. Explicit retry skips saved weeks.

Closing, locking, backgrounding or leaving Meetings cancels unfinished work.
There is no background worker or automatic resume. Completed programs remain
across process restarts and are usable offline; interrupted imports can be retried
explicitly. Cancellation does not navigate to another week.

Owner checks remain required: month/timezone/ISO-year boundaries, both types,
configured/fallback weekdays, duplicate preservation, partial save then force-stop,
offline relaunch, missing-week retry, cancellation and background/lock behavior.


## Complete current workbook issue (2026-11-29 revision)

Midweek WOL import now supersedes its monthly scope: it follows the current week's
article to the full workbook issue contents and imports all verified agenda weeks.
The cover's named issue months/year and every dated entry must agree, including
first/last weeks and contiguous ISO Mondays. Malformed entries and conflicting
explicit years fail discovery instead of silently importing an incomplete issue.
Weekend remains monthly. Counts, local persistence, duplicate protection and
explicit retry/cancellation retain their existing behavior. Saved PDF/local programs
are preserved and can be reported already saved; a WOL duplicate is not created.

Source review/static syntax passed. Owner tests, actual English/Waray import and
offline relaunch/device proof remain pending. No build was run.


## Calm Console foundation (2026-11-29)

Owner approved staged Calm Console/Dark Console redesign from SPEC.md Concept2.0.
Foundation uses one existing AppearanceProvider and preference store. Shared
buttons/inputs/cards and tabs use semantic selected, disabled, raised, divider and
focus roles in both schemes. Touch targets, handler forwarding, font scaling and
safe areas are preserved. Existing routes, engine owners, services, databases,
fullscreen colors and import rules are unchanged. Screen layouts/artwork are
subsequent batches. Owner tests and device/visual proof remain pending.


## Calm Console Home redesign

Owner approved the Home batch after reporting foundation checks complete. Home
uses the supplied Light/Dark hero-card backgrounds through static bundled PNG
requires. Artwork is decorative; headings, dates, buttons and profile details
remain native readable controls. No new image/network dependency is introduced.

The existing next-meeting read model supplies the real meeting type, weekday,
saved start time when present, publication week, part count and allotted duration.
View meeting program retains its existing Meetings route. Missing start time is
not replaced with a guessed value. Loading/error/empty states and retry remain.

One compact offline strip precedes the hero. Programs and Timer quick-access
tiles stack for narrow/large-text layouts. Recent session retains checkpoint
wording instead of presenting saved time as a live running clock. Your setup
shows the real profile name, language and timezone with the existing edit route;
the header profile shortcut remains. Setup-later gating is unchanged.

Source/static checks do not prove visual fidelity. Owner checks include both
themes, long names, 200percent font, TalkBack, actual callback routes, loading/
empty/error cases and offline bundled assets. Services, SQLite, timer lifecycle
and import rules were not changed by this batch.


## Calm Console Meetings redesign (2026-11-29)

Meetings uses themed Midweek/Weekend tabs, the existing calendar picker, a local
program count and a tinted summary of the selected saved program. Multiple saved
sources retain their selection controls; one source is identified in the summary.
Numbered agenda rows show each title and allotted duration with expandable editing.
Existing add/import, part save/removal, busy/cancel/error states and Open timer
actions retain their handlers. WOL issue/month rules and PDF persistence are unchanged.

Source review passed after correcting the summary action label to Add or import.
Four changed TypeScript files parsed without syntax diagnostics; scoped whitespace
checks passed. Semantic typecheck, tests and device checks remain owner-run.
Check both themes, narrow screens, large text, TalkBack, source switching, calendar,
part editing/removal and import cancellation. No tests, builds or app launches ran.


## Calm Console Timer and agenda redesign (2026-11-29)

The regular Timer screen uses a deep-green countdown stage in both app themes.
Part position precedes the digits; the title and allotted duration sit below.
Existing semantic green/yellow/red digits and elapsed progress remain. Start,
Pause and Resume stay primary; Restart part and fullscreen use quieter controls.
The full-width Choose timer control retains the existing locked-while-running
chooser and session-only edit actions. The header agenda shortcut remains.

Next-part selection retains its running lock. Estimated finish and current time
share a wrapping facts row, preserving estimate notes and the actual timezone.
Agenda rows use neutral section headings, numbered parts, a tinted selected row
with a full outline and explicit selected text, plus the existing part-menu action.
Reset all and Close agenda use secondary button presentation; reset confirmation
and all callbacks remain unchanged. Fullscreen layout/customization and all timer,
recovery, checkpoint and estimated-finish rules are unchanged.

Source review and syntax checks passed. Owner typecheck, timer tests and rendered
checks remain pending. Check both themes, long titles, narrow/large-text layouts,
TalkBack, running selection locks, session edits, restart/reset confirmation,
warning/overtime, time facts and fullscreen regression. Graphify was not used at
the owner's request. No tests, builds or app launches were run by the agent.


## Calm Console fullscreen redesign (2026-11-29)

Fullscreen uses an independent deep-green default stage, mint primary control
with dark ink, and quiet green Restart/Program controls. Portrait Exit is a
48 dp icon at top-right; landscape retains Exit beside status and Program on
the left of the action row. Actions can wrap on constrained widths. The old
decorative landscape rail is removed. Meeting titles keep their natural case.

Digital, stacked portrait Hybrid, side-by-side landscape Hybrid and Analog-only
retain existing measurements and sizing. Saved custom colors, contrast correction,
semantic thresholds, title/progress toggles, preview, manual start/advance, running
selection locks, reset confirmation, awake and Android Back behavior are unchanged.
No orientation, engine, preference-storage or normal Timer behavior changed.

Source review and four-file syntax checks passed; owner tests and rendered checks
remain pending. Check all modes and sizes in both orientations, custom light/dark
backgrounds, warning/overtime, long titles, large text, wrapped controls and Back.
The missing Graphify index was rebuilt with AST-only extraction and queried.


## Calm Console Settings and detail routes (2026-11-29)

Settings groups Profile, Appearance and Updates above Programs, Timer/Data and
Reset. Groups use one outlined surface with dividers, Lucide icons and native
wrapping labels. Current appearance and profile language remain visible. All
existing route ids, update busy state, developer hiding and reset confirmation
remain unchanged. Appearance uses native radio roles with explicit checked state,
the existing persisted choice and existing error/retry feedback. Fullscreen
display choices use quieter unselected controls and wrapping size choices;
preview, custom colors, switches, saving, reset and retry retain their handlers.

Profile uses supplied theme-specific profile-card backgrounds as bundled,
noninteractive absolute artwork. Native content defines hero height. The form,
review step, local schedule/timezone validation, atomic rescheduling, leave/back
and save behavior remain intact. No new profile state is introduced.

Backup password and guidance appear above both export and restore. The same
password state still encrypts/decrypts; only export requires confirmation. Grouped
export and restore surfaces retain busy locks, preview counts, destructive
replacement notice, confirmation and restart. Shared AppInput supplies focus and
disabled styles while preserving secure entry and the 128-character limit.
Local PDF keeps automatic import, profile gating, errors, saved/skipped counts,
warnings and Open Meetings. Updates retain all download/install phases and
security callbacks; only the dialog header/icon and divider styling change.

Source review passed after moving the shared backup password out of the export
card. Twelve changed TypeScript files parsed without syntax diagnostics; corrected
backup files were parsed again. Scoped whitespace checks passed. AST-only Graphify
update ran; document semantic indexing did not. Owner tests and rendered checks
remain pending. No tests, semantic typecheck, build or app launch ran.


## Calm Console onboarding redesign (2026-11-29)

The four existing pages use supplied Welcome, Meetings, Timer and Setup PNGs
with literal Light/Dark mappings. Artwork remains decorative; titles, descriptions,
progress and actions are native controls. All pages follow the app appearance.
Get started and Next advance the same bounded step state. Set up now retains the
SetupProfile route; Do it later retains the existing completion persistence and
save-error message. No sample programs or profile data are created.

Four progress indicators now describe all four pages and retain accessible
increment/decrement actions. Android Back returns to the previous page. No swipe,
Skip or visible back-arrow controls are introduced. Wide screens use two columns
at normal font sizes; large text uses the stacked layout. The action area sits
at the bottom for short content and scrolls with long content so it stays reachable.

Only onboarding presentation, strings, eight bundled PNGs and relevant docs changed.
Owner requested no tests, Git commands or Graphify; none were run. Automated,
rendered and device validation remain pending.


## Startup loading readiness (2026-11-29)

The existing branded loading surface and version label now remain above the
initial navigation tree until local profile loading settles and NavigationContainer
signals readiness, followed by the initial animation frame. The navigator stays
mounted beneath the surface so it can finish initialization. Touch and screen
reader access to the covered content are disabled while loading. The navigation
linking fallback uses the same loading surface. No fixed-duration timeout is used.

Reset checking retains its existing loader. Appearance/fullscreen/onboarding
preferences use their existing synchronous initialization. Profile or onboarding
load failures expose the existing error/retry UI instead of being hidden forever.
Reset unmounts the application and starts a fresh readiness gate. Startup does not
wait for optional network update checks or lazy, unopened routes. This gate covers
React application initialization; native/JavaScript bundle startup still uses the
platform launch surface. No new native dependency or persistence is introduced.

Owner requested edits only: no tests, typecheck, builds, Git or Graphify ran.
Owner should cold-launch configured and first-use installs, open a deep link,
exercise profile retry and reset, and confirm no Home/onboarding flash while
loading. Check version label, both themes, TalkBack and offline startup.


## Settings About page (2026-11-29)

Settings > General > About JW Timer opens a native stack detail route with Back.
The themed page shows the existing logo, version from Expo build configuration
(with an explicit unavailable fallback), purpose, supported features, local-storage
and internet requirements, and the selectable public repository address. No
version is hard-coded, external request is made, or personal data is displayed.
The page uses shared scrolling/native text and the existing semantic palette.
Owner-only typecheck, visual and navigation checks remain pending; no tests,
Git commands or Graphify were run for this addition.


## Per-version What's New (2026-11-29)

After startup readiness and entry into the configured/setup-later app, a themed
What's New modal shows bundled notes for the actual Expo app version. First-use
onboarding is not interrupted. Notes are explicitly keyed by version in
src/constants/strings/whatsNewEn.ts; versions without an entry do not show stale
notes. Add the matching release entry when preparing the next app version.

Got it and Android Back save a seen-version preference in the existing local
app_preferences table. Reopening the same version does not show the modal again.
Persistence failure leaves an actionable message, retry and Close for now; the
latter dismisses for this session and may show again next launch. Existing app
reset clears app preferences as before. No schema or backup format change.

The popup waits for foreground and navigation readiness. Automatic update checks
wait until What's New has been resolved, preventing two startup offer dialogs.
Manual update checks and download/install validation retain existing behavior.
No tests, Git commands or Graphify were run, per owner instructions. Owner checks:
first launch/update, onboarding completion, dismissal/relaunch, offline mode,
Android Back, both themes, large text, reset and failed preference persistence.


## Profile hierarchy and disclosure refinement (2026-11-29)

Profile editing follows congregation/local time, program language, optional weekly
schedules, then Review. Compact introductory copy explains this order. Related
controls share titled sections with short descriptions; selected language uses
a restrained tint. Review/save handlers and all validation/rescheduling remain.

Existing profiles show weekly schedules as a collapsed summary; new profiles
start expanded. Schedule validation/conflict errors force the schedule open.
Help for timezone, interface language and schedule mechanics uses accessible
expandable disclosures. The schedule-change impact remains visible when editing
schedules; the review page always exposes concrete rescheduling changes. Required
name/timezone/language fields and errors are never hidden in accordions.
No tests, Git commands or Graphify ran. Owner checks: new/edit/review, schedule
errors, all disclosures, native pickers, large text, TalkBack and both themes.


## Profile step flow (supersedes long-form hierarchy)

Profile now progresses through Name, Content language, Weekly schedule/timezone
and Summary. Next preserves draft values; Back returns to the preceding step.
The existing domain validation and review/save mutation remain authoritative.
Name errors stop its Next action; final review validates all fields and routes
name/language/timezone/schedule errors to their step. No step saves partial data.
Existing saved profiles open on Summary, with pencil actions targeting the
corresponding step. New/edited profiles require Review then explicit Save; saved
summary has Done. Concrete rescheduling warnings remain visible before Save.
No tests, Git commands or Graphify ran. Owner should check new setup, every
Next/Back, invalid entries, summary pencils, save/reopen and schedule conflicts.


### Three-step profile and separate summary

Setup progress now counts Name, Language and Weekly schedule only (1 of 3).
Summary is separate, without a step indicator. Steps 2 and 3 have a Previous
button; the unsaved review summary also has Previous, returning to Schedule.
Draft values and pencil editing remain intact. Saved Summary retains Done.
No tests, Git commands or Graphify ran for this presentation change.


### Profile settings shortcut

The profile header gear is now an accessible 48 dp Settings button using the
existing Settings route. Saving disables the shortcut. First-time SetupProfile
hides it because Settings is unavailable in the onboarding navigation group.
The existing draft and unsaved-change protection remain owned by useProfileForm.
No tests, Git commands or Graphify ran; owner should check Profile > Settings >
Back with an unsaved draft, and confirm no gear during initial setup.


### Onboarding artwork sizing correction

Onboarding now measures the artwork column and gives Image explicit numeric
width/height using each bundled PNG's actual aspect ratio. This replaces the
percentage-width/aspect-ratio combination associated with the oversized, clipped
artwork in the owner's screenshot. Rotation remeasures the column; containment
prevents the image from extending outside it. No artwork or navigation changed.
Owner visual verification remains pending; no tests, Git or Graphify ran.


## Meetings controls and action-sheet refinement

Midweek/Weekend tabs use distinct workbook/microphone identities, supporting
labels and an explicit selected check. Week selection is a grouped date control
with calendar access and labeled Previous/Next actions that wrap on small widths.
All existing selection, calendar and disabled-navigation behavior remains.

Add or Import is a scrollable bottom sheet with meeting-type context, clear
Online Library and Local PDF choices, and a separate customization group for
adding a timer. Current issue/month scope is explicit. Existing readiness/busy
locks, close-before-import, PDF route, add-timer editor, cancellation and Android
Back remain. No parser, persistence or program mutation logic changed.
No tests, Git commands or Graphify ran. Owner should inspect both themes, large
text, week bounds/calendar, selected tabs, all three actions and dismissal.


## Timer lower-screen hierarchy refinement

Below Up next, estimated finish is the leading time value in a tinted summary,
with its original estimate note, a quieter current-clock row and timezone.
Presentation groups the fullscreen entry and keep-awake switch on one divided
surface. Fullscreen retains its existing lock and handler; awake retains its
preference callback. Session snapshot and legacy notes move into an accessible
About this timer session disclosure. No timing/estimate/recovery calculation,
fullscreen layout or preference storage changed.
No tests, Git or Graphify ran. Owner checks: both themes, narrow/large text,
TalkBack, finish stability through pause/overtime, fullscreen entry/exit, awake
and disclosure expansion. Rendered verification remains pending.


## Agenda hierarchy refinement

The agenda has a persistent title/close header, program context and running-lock
guidance. Compact rows prioritize part title and allotted duration; only the
selected part shows its live timer label and selected text/check. Tapping a row
opens the existing part-actions menu, with all running/locked guards retained.
Neutral section headings group rows without repeated statistic blocks. Reset all
moves to the list footer with its existing confirmation and disabled rules.
No engine, selection, elapsed-time, save or reset logic changed. No tests, Git
or Graphify ran. Owner should check selection/actions, running locks, long names,
large text, TalkBack, footer reset/cancel and header close in both orientations.


## Agenda duration editing

Part actions now offer Edit duration instead of Restart part for the selected
part. Other parts retain Select part and also offer Edit duration. The existing
session editor supports a duration-only presentation with minutes/seconds and
a read-only part title. Editing is allowed only in ready/paused sessions.
Existing duration validation, stale-program checks, checkpoint save and error
feedback remain. Elapsed time and saved meeting programs are preserved.

Successful saves use the existing immutable editSessionPart/commit path. The
agenda estimate reads model.program and model.timer on render, so changed
remaining durations are included immediately. Earlier parts do not contribute
to remaining time; elapsed portions are still subtracted. No duplicate finish
calculation was added. Regular Restart and Reset all remain available elsewhere.
No tests, Git commands or Graphify ran. Owner checks: current/future duration
changes while paused, retained elapsed, estimated finish difference, cancel,
invalid input, running locks and reopen/recovery persistence.


## About hierarchy refinement

About now leads with a compact logo/name/version identity and a distinct tagline.
Purpose precedes one divided feature list with recognizable icons, short feature
titles and supporting copy. Storage/network explanation and project/reporting
guidance use accessible expandable rows; the repository remains selectable text.
Version still comes from build configuration. Copy, route/Back and local-only
behavior are preserved; no new network action or dependency. No tests, Git or
Graphify ran. Owner visual checks: both themes, long/large text, disclosures,
version visibility, repository selection and Android Back.


## Fullscreen customization hierarchy refinement

Customization leads with short guidance and the existing live preview. Layout
and size starts expanded with compact radio-style display choices. Preview
state, Colors and Visible details use accessible expandable groups with current
selection summaries. Long color/dial explanations are inside their related
groups. Save remains the sole primary action; default reset is a quieter row.
Draft, sample preview states, colors, sizing, visibility switches, validation,
persistence, retry and immediate default-reset semantics remain unchanged.
No tests, Git or Graphify ran. Owner checks: every group/option, preview updates,
save/reopen, reset/retry, both themes, narrow/large text and TalkBack.


## Landscape fullscreen detail toggle

An accessible eye toggle sits between status and Close in landscape fullscreen.
It hides meeting/part text, allotted caption, progress and the bottom controls.
The selected Digital/Hybrid/Analog face, status, toggle and Close remain visible;
errors/recovery messages remain accessible. Tap again to restore details/controls.
This is temporary presentation state only; no timer state or saved customization
is changed. Portrait rotation restores details, and exiting fullscreen discards
the toggle state. No tests, Git or Graphify ran. Owner checks all display modes,
running/paused/overtime, restore controls, rotation, Close/Back and TalkBack.


## First-use practical tutorial

After startup and completed onboarding/profile entry, five tutorial lessons cover
Profile, Imports, Timer, Agenda editing and Fullscreen. Each identifies the real
route, explains actions and provides a relevant operational hint. Next/Previous,
Skip, scrollable large text, accessible progress and Android Back are supported.
The guide contains no fake programs and performs no import or timer mutation.

Completing or skipping saves tutorial_complete in app_preferences through the
existing validated completion-flag service. Missing/invalid/unreadable state
shows the guide rather than pretending completion. Save failures offer retry or
session-only dismissal. Reset clears the local flag with other preferences.
The guide appears once on installations without that flag, including existing
users receiving this feature. Settings > How to use JW Timer replays it without
changing the saved flag. What's New and automatic update checks wait until the
automatic tutorial is dismissed. No tests, Git commands or Graphify ran.

Owner checks: initial setup and setup-later, all lessons/Back/Skip, completion
relaunch, replay route, reset, offline startup, both themes, large text/TalkBack,
persistence failures and sequencing with What's New/update offers.


## Contextual tap tour (replaces tutorial screens)

The separate lesson screen and tutorial modal are removed. First-use guidance
now highlights actual controls and attaches contextual tap instructions directly
to them: Home profile, meeting type, week/calendar, import plus, timer agenda and
Settings profile. Next/Previous hint navigate existing tabs without performing
imports, changing programs or starting/resetting timers. Actual highlighted
controls remain usable. Return from a picker/profile/dialog to continue hints.
Compact header targets use bounded floating callouts; larger targets use inline
callouts. Disabled agenda controls explain that a saved program must be opened.

Setup-later users receive a targeted Set up now hint instead of instructions for
unavailable program controls. After configuration the full tour is replayable
from Settings > How to use JW Timer. Completion/Skip keep the existing local
tutorial_complete preference; persistence errors offer retry/session dismissal.
What's New and automatic update offers remain sequenced after completion.
No tutorial-only navigation route or dummy program remains. No tests, Git or
Graphify ran. Owner checks actual target taps, all hint routes, setup-later,
return navigation, rotation/large text, replay and completion persistence.


## Owner-specified fourteen-step tap tour (supersedes earlier lesson order)

Automatic teaching now waits for a saved congregation profile. Choosing setup
later does not start or complete the tour flag; after configuration the pending
completion state is read. What's New/update notices may proceed independently
while setup is deferred. Tutorial completion remains a local preference.

The ordered hints are: Home overview; Home Programs shortcut; Home Timer shortcut;
Meetings overview; Midweek/Weekend tabs; import plus; Meeting week; local-program
area; Timer overview/agenda; Start/Pause/Resume; Choose timer; edit duration;
fullscreen; Settings overview. Each is attached to the actual control/region.
No saved programs are fabricated to demonstrate unavailable Timer actions.

A persistent guidance panel sits below the real app viewport, so tapping a
shortcut or opening a destination does not strand the tour. Next/Previous route
to the next actual tab. The active target is outlined and revealed in its screen
scroll view; guidance scrolls separately for large text. Actual controls retain
their handlers, validation and locks. Imports, starting timers and edits are never
automatically executed. Picker/action dialogs retain native dismissal behavior.
The main app has no separate tutorial route or instructional full-screen page.

Owner checks remain pending: all fourteen hints in order, both Home shortcuts,
modal return, no-profile deferral then save, empty/local program states, disabled
Timer actions, choice/duration/fullscreen targets, replay, completion persistence,
rotation, large text and TalkBack. No tests, Git commands or Graphify ran.


### Local program tutorial skeleton

When the local-program lesson is active and no program exists, Meetings shows
a static skeleton illustrating the source/title/summary and part rows. It is
explicitly labeled Layout preview, with no saved record, timer or invented
program count. Decorative bars are noninteractive and hidden from screen
readers. The real Import program action remains available. Saved programs and
normal empty/loading/error states remain unchanged outside that lesson.
No tests, Git or Graphify ran. Owner checks the empty tutorial lesson, next/skip,
saved-program case, both themes and large text.


### Empty-selection preview visibility correction

The labeled local-program skeleton now appears whenever the selected type/week
has no saved program, including during online import. It no longer depends on
the active tutorial lesson. Empty-selection feedback remains explicit; programs
saved for other dates are not described as missing. Real saved programs replace
the preview automatically through the existing read model. No tests, Git or
Graphify ran. Owner should check empty weeks before/during/after import and a
week with a saved program.


### Home Quick Actions height correction

Owner screenshots showed Programs/Timer backgrounds collapsing while their
labels overflowed into Recent session. The new tutorial wrapper and its child
Pressable both used flex:1. Quick-action Pressables now use content-driven height;
only side-by-side tutorial wrappers share horizontal space. Stacked narrow/large
text layouts do not use flex growth. Tour highlights and route handlers remain.
No tests, Git or Graphify ran. Owner should check before/during/after completing
or skipping the tour, both themes, narrow/large text and landscape.


### Local meeting reminders (2026-11-30)

Settings > Meeting reminders is opt-in and initially disabled. Enabling requests
Android notification permission; opening the app alone never requests it. Missing
profiles or schedules show guidance; denied permission provides Android settings
and retry. Disabling cancels pending app-owned meeting reminders.

The congregation's weekly Midweek/Weekend schedules and IANA time zone determine
9:00 AM and one-hour-before slots. Morning is omitted for meetings at or before
9:00 AM, and a 10:00 AM meeting receives one combined preparation reminder.
Only future slots are queued, across an eight-week rolling window (at most 32).
Opening/foregrounding the app, profile updates and committed program saves/imports
refresh the queue. Saved programs matching the meeting type, publication week
and content language receive check wording; others receive import wording.

Notification taps validate the payload, wait until navigation/profile startup is
ready, and open Meetings at the requested week/type. They do not start timers or
change saved programs. Reset unmounts the app, waits for scheduler operations,
cancels pending meeting reminders, then performs the existing data reset.

Delivery is local and can work closed/offline within the queued window. The app
must reopen to renew reminders after that window. No server, push token, background
JavaScript task or exact-alarm permission is required. Text reflects the program
state at scheduling time. Android may delay or suppress notifications, especially
when force-stopped or restricted. Source implementation and authored tests are
pending owner typecheck, test and APK/device acceptance; none ran in this task.


### Meeting reminders hierarchy refinement

The owner selected the compact layout. The main reminder switch and truthful
status lead; permission/errors and retry stay beside that control. Two stacked
timing rows explain 9 AM and one-hour reminders. The congregation name, saved
Midweek/Weekend weekday/time and timezone show which schedule is used. Missing
schedules remain Not set. Queue renewal stays visible; delivery restrictions and
scheduling-time wording sit under How delivery works. Refresh is secondary.
Existing scheduler, permissions, persistence and tap routing are unchanged.
Source-only review; owner checks both themes, large text, permission/error states
and expanded details on a device. No tests, builds, Git or Graphify ran.
