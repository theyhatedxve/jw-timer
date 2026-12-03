# JW Timer Schedule File Format

Version: 1
Extension: `.jwtschedule`
Encoding: UTF-8 JSON
Android share MIME: `application/json`
Maximum size: 16,384 bytes
Status: Export and view-only import implementations prepared; owner verification pending.

## Contents

```json
{
  "format": "jw-timer-schedule",
  "version": 1,
  "scheduleId": "0123456789abcdef0123456789abcdef",
  "revision": 1,
  "congregationName": "Example Congregation",
  "meetingType": "midweek",
  "meetingDate": "2026-12-09",
  "assignments": {
    "mic-server-1": "Example Publisher",
    "mic-server-2": null,
    "timer": null,
    "microphone-adjuster": null,
    "laptop-operator": null,
    "sound-operator": null
  }
}
```

The top-level fields and six task keys are exact. Unknown fields, missing slots,
unsupported versions, invalid identities/dates/revisions and malformed names
are rejected by the codec. Names are trimmed, nonempty Unicode strings of at
most 100 UTF-16 code units, without control characters or isolated surrogates.
Null means an unassigned slot. Shared names are display data, never local publisher
identities; two different publishers may have identical display names.

`meetingType` is `midweek` or `weekend`. `meetingDate` is a valid calendar date
formatted as `YYYY-MM-DD`. Revision is a positive JavaScript safe integer.

## Identity and Revision

`scheduleId` retains the existing randomly generated 128-bit local schedule
identity, encoded as 32 lowercase hexadecimal characters. Independently created
schedules have different identities even with matching dates and meeting types.
A restored backup continues the original schedule lineage.

Every explicit share attempt saves the selected meeting first, including unchanged
assignments, allocating a newer revision. This gives renamed publisher or congregation
labels a newer export revision. Failed or cancelled transport may leave gaps.
Re-sharing the same received file does not change that file's identity or revision.

## Scope and Transport

Only the selected meeting and its assigned display names are exported. No publisher
directory, local publisher IDs, timer state, profile settings or backup data is included.
The file is a plain snapshot, not a signed proof of sender identity.

Android Share receives read access to a private cached copy. Existing retained-share
expiry and explicit app-reset cleanup also apply to these files. Opening the chooser
does not prove delivery; callers must not display a sent confirmation.

Recipients import through Settings > Received schedules > Import schedule file.
The app reads a bounded copied file, strictly decodes UTF-8, and validates this
format before review. Received copies stay separate from local assignment history.

New imports require review and confirmation. Exact duplicate revisions make no
change. Older revisions and equal-revision content conflicts are rejected. Newer
revisions require a complete current/incoming review and explicit replacement
confirmation. A receipt token is checked in the persistence transaction to reject
stale confirmations and deletion requests, including deletion/reimport races.

The received detail view exposes no assignment editing. Deleting a received copy
requires confirmation and does not remove the sender's schedule or external file.
Backup v4 includes received copies; restoring v1/v2/v3 clears received storage.
See [implementation and owner checks](superpowers/plans/2026-12-04-received-schedules.md).
