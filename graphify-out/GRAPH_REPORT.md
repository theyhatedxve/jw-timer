# Graph Report - JW-Timer  (2026-11-29)

## Corpus Check
- 320 files · ~175,130 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: .toml 10, .xml 5, (none) 4)

## Summary
- 1369 nodes · 3810 edges · 84 communities (61 shown, 23 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 78 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `47c3ea1b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- expo-navigation-bar
- profile.ts
- react-native-reanimated@4.7.1
- TimerSessionView.tsx
- meeting.types.ts
- Meeting Week Navigation
- useAppTheme
- Architecture Decisions and History
- backupFormat.ts
- meetingProgramsEn.ts
- MeetingEditorView.tsx
- Product Contracts and Releases
- Legacy Schedule Compatibility
- Runtime and Theme Dependencies
- legacyStoredRecords.ts
- WOL Website Import
- syncCodec.ts
- TimezonePicker.tsx
- Runtime Package Dependencies
- meetingValidation.ts
- AppearanceContext.tsx
- App.tsx
- backupRepository.ts
- react-native-worklets@0.13.0
- SQLite Schema and Migrations
- Development Package Dependencies
- Release Lookup and Persistence
- Onboarding Screens and Artwork
- SettingsScreen.tsx
- Owner Diagnostics Screens
- Android Update Platform Imports
- useMeetingEditor.ts
- Android PDF Extraction
- Native APK Verification
- backupService.ts
- AppNavigator.tsx
- Android Schedule Picker
- Native Backup Cryptography
- Appearance Preferences and Storage
- meeting.types.ts
- TypeScript Compiler Configuration
- Persona Walkthrough Methods
- App Reset Safety
- Reset and Download Cleanup
- Meeting Time Overlap
- Expo Build Configuration
- onboardingService.ts
- Design Tokens and Accessibility
- getAppDatabase
- Native Updater Bridge
- Inclusive Image Prompting
- timerProgram.ts
- Project Command Scripts
- Updater Module Metadata
- Crypto Module Metadata
- Schedule Module Metadata
- PDF Module Metadata
- Bilingual Midweek Fixtures
- Bilingual Weekend Fixtures
- Brand Identity Guidelines
- Empirical UX Research
- Visual Narrative Guidelines
- Accessible Interaction Delight
- Design System Handoff
- Graph Query Guidance
- Workbook Stopwatch App Icon
- useWorkbookFile.ts
- Meeting Hall Illustration
- Claude Skill Routing
- watchtowerParser.ts
- Expo File Storage
- External Link Dependency
- metro.config.js
- SVG Rendering Dependency
- CSS Module Declarations
- expo-constants
- @react-navigation/bottom-tabs

## God Nodes (most connected - your core abstractions)
1. `react-native` - 65 edges
2. `useAppTheme()` - 59 edges
3. `react` - 51 edges
4. `AppButton()` - 39 edges
5. `validateMeetingDraft()` - 33 edges
6. `useTimerSession()` - 32 edges
7. `AppIcon()` - 31 edges
8. `MeetingDraft` - 27 edges
9. `react-native-safe-area-context` - 27 edges
10. `meetingWeek()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `ThemedApplication()` --calls--> `AppUpdateProvider()`  [EXTRACTED]
  App.tsx → src/frontend/context/AppUpdateContext.tsx
- `document()` --calls--> `emptySyncDocument()`  [EXTRACTED]
  tests/legacySyncFormat.test.ts → src/backend/domain/legacy/syncCodec.ts
- `App()` --calls--> `AppResetProvider()`  [EXTRACTED]
  App.tsx → src/frontend/context/AppResetContext.tsx
- `ThemedApplication()` --calls--> `OnboardingProvider()`  [EXTRACTED]
  App.tsx → src/frontend/context/OnboardingContext.tsx
- `ThemedApplication()` --calls--> `ProfileProvider()`  [EXTRACTED]
  App.tsx → src/frontend/context/ProfileContext.tsx

## Import Cycles
- None detected.

## Communities (84 total, 23 thin omitted)

### Community 1 - "profile.ts"
Cohesion: 0.05
Nodes (62): AppDatabaseError, assignIds(), claim(), corrupt(), decodeHeader(), MeetingRow, MeetingStorageError, newId() (+54 more)

### Community 3 - "TimerSessionView.tsx"
Cohesion: 0.06
Nodes (75): fullscreenTimerRepository, DEFAULT_FULLSCREEN_TIMER, FULLSCREEN_TIMER_DISPLAYS, FULLSCREEN_TIMER_SIZES, FullscreenTimerDisplay, FullscreenTimerPreferences, FullscreenTimerSize, isFullscreenTimerPreferences() (+67 more)

### Community 4 - "meeting.types.ts"
Cohesion: 0.12
Nodes (34): blockingWarnings, planOnlineWorkbook(), prepareWorkbookCandidate(), withDuration(), WorkbookWeek, WorkbookWeekResult, PdfProgramPlan, planPdfPrograms() (+26 more)

### Community 5 - "Meeting Week Navigation"
Cohesion: 0.13
Nodes (22): MeetingType, isCalendarDate(), meetingWeek(), MeetingSummary, meetingProgramsEn, MeetingDateDialog(), MeetingWeekPicker(), Props (+14 more)

### Community 6 - "useAppTheme"
Cohesion: 0.14
Nodes (29): ThemedApplication(), react, isTimerColor(), hero, homeTheme, diagnosticsEn, AppButton(), Props (+21 more)

### Community 7 - "Architecture Decisions and History"
Cohesion: 0.06
Nodes (25): ADR 0001: Accepted timer operation; hardware owner-reported, ADR 0002: Authorized local Phase 0 feasibility prototype, ADR 0003: React Navigation migration applied; runtime pending, ADR 0004: Historical read-only LAN copies, superseded by retirement, ADR 0005: Historical Phase 6 trusted publishing, superseded by retirement, ADR 0006: Retirement complete, owner verification reported 2026-11-26, Approved device-local System/Light/Dark appearance foundation, Design guidelines: proposed baseline with dated approved updates (+17 more)

### Community 8 - "backupFormat.ts"
Cohesion: 0.11
Nodes (21): checksum(), MIGRATIONS, expectRejection(), requireCondition(), runBackupChecks(), backupRepository, createBackupRepository(), createMeetingRepository() (+13 more)

### Community 9 - "meetingProgramsEn.ts"
Cohesion: 0.50
Nodes (6): homeEn, formatCalendarDate(), formatCompactMeetingWeek(), formatMeetingWeek(), formatPickerMeetingWeek(), formatProgramDuration()

### Community 10 - "MeetingEditorView.tsx"
Cohesion: 0.11
Nodes (19): MEETING_LIMITS, MEETING_PLANNING_EN, AppToggleRow(), Props, MeetingChoices(), MeetingChoicesProps, MeetingField(), MeetingFieldProps (+11 more)

### Community 11 - "Product Contracts and Releases"
Cohesion: 0.09
Nodes (31): App logo implementation context, App reset surface contract, Fullscreen Quiet Focus surface contract, Reference onboarding surface contract, Congregation profile surface contract, Quiet Focus design system, Quiet Focus reference-based visual identity, AI general communication reference (+23 more)

### Community 12 - "Legacy Schedule Compatibility"
Cohesion: 0.11
Nodes (17): SharedSchedule, SYNC_ROLES, SyncBinding, SyncBody, SyncContext, SyncDocument, SyncEvent, SyncJob (+9 more)

### Community 13 - "Runtime and Theme Dependencies"
Cohesion: 0.21
Nodes (15): react-native, appearancePalettes, startupEn, colors, dimensions, spacing, typography, StartupLoadingScreen() (+7 more)

### Community 14 - "legacyStoredRecords.ts"
Cohesion: 0.09
Nodes (31): corruptPublisher(), decodeDutyForBackup(), decodePublisherRecord(), DutyError, DutyRow, failDuty(), PublisherRow, PublisherStorageError (+23 more)

### Community 15 - "WOL Website Import"
Cohesion: 0.12
Nodes (22): WatchtowerCandidate, ArticleBlock, articleBlocks(), currentWolWeek(), libraries, source(), wolArticleUrl(), WolProgramRequest (+14 more)

### Community 16 - "syncCodec.ts"
Cohesion: 0.22
Nodes (24): isDeviceFingerprint(), canonicalSync(), emptySyncDocument(), exact(), integer(), isSyncId(), parseSyncDataset(), claim() (+16 more)

### Community 17 - "TimezonePicker.tsx"
Cohesion: 0.31
Nodes (6): TimedPart, AppInput(), availableTimezones(), FALLBACK_TIMEZONES, TimezonePicker(), SessionTimerEditor()

### Community 18 - "Runtime Package Dependencies"
Cohesion: 0.10
Nodes (21): dependencies, expo-dev-client@~58.0.21, expo-document-picker@~58.0.5, expo-keep-awake@~58.0.4, expo-sqlite@~58.0.18, expo-status-bar@~58.0.5, expo-system-ui@~58.0.7, @js-temporal/polyfill@0.5.1 (+13 more)

### Community 19 - "meetingValidation.ts"
Cohesion: 0.35
Nodes (11): buildWeekendProgram(), readWorkbookSource(), failure(), isRecord(), validateDraftId(), validateMeetingDraft(), validatePart(), validateSection() (+3 more)

### Community 20 - "AppearanceContext.tsx"
Cohesion: 0.17
Nodes (14): AppearancePreference, AppPalette, names, palettes, SectionColors, sectionColors(), sectionTone(), Tone (+6 more)

### Community 21 - "App.tsx"
Cohesion: 0.17
Nodes (6): App(), @react-navigation/native, AppearanceProvider(), FullscreenTimerProvider(), ProfileProvider(), linking

### Community 22 - "backupRepository.ts"
Cohesion: 0.27
Nodes (15): expo-sqlite, checkMigrations(), invalid(), migrationRows(), quote(), readTables(), replaceRows(), restoreToken() (+7 more)

### Community 24 - "SQLite Schema and Migrations"
Cohesion: 0.17
Nodes (9): MEETING_SQL, PROFILE_SQL, PUBLISHER_SQL, ASSIGNMENT_SQL, MEETING_DUTY_SQL, TECHNICAL_ASSIGNMENT_SQL, MEETING_END_TIME_SQL, WORKBOOK_SOURCE_SQL (+1 more)

### Community 26 - "Development Package Dependencies"
Cohesion: 0.15
Nodes (17): devDependencies, babel-preset-expo@~58.0.0, tailwindcss@3.4.17, tsx@^4.23.15, @types/node@^26.6.6, @types/react@~19.3.0, typescript@~6.0.3, main (+9 more)

### Community 27 - "Release Lookup and Persistence"
Cohesion: 0.24
Nodes (9): AppUpdateFailure, UpdateFailureReason, fetchLatestAppRelease(), createAppUpdateService(), isNewerVersion(), releaseResult(), UpdateResult, versionParts() (+1 more)

### Community 28 - "Onboarding Screens and Artwork"
Cohesion: 0.22
Nodes (12): onboardingTheme, onboardingEn, OnboardingMark(), OnboardingWaves(), ProgramPreview(), styles, TimerPreview(), useOnboarding() (+4 more)

### Community 29 - "SettingsScreen.tsx"
Cohesion: 0.07
Nodes (35): localMeetingRepository, AppUpdateService, homeService, meetingService, timerSessionService, appResetEn, appUpdateEn, en (+27 more)

### Community 30 - "Owner Diagnostics Screens"
Cohesion: 0.16
Nodes (11): expectFailure(), requireCondition(), runSqliteDiagnostics(), DiagnosticResult, RunBackupChecks, RunSqliteChecks, backupChecksEn, BackupChecksView() (+3 more)

### Community 32 - "useMeetingEditor.ts"
Cohesion: 0.23
Nodes (15): moveItem(), toDraft(), useMeetingEditor(), addPart(), addSection(), edit(), movePart(), moveSection() (+7 more)

### Community 35 - "backupService.ts"
Cohesion: 0.15
Nodes (8): BackupArchive, BackupSummary, SyncDataset, BackupService, createBackupService(), Crypto, Files, Repository

### Community 37 - "AppNavigator.tsx"
Cohesion: 0.12
Nodes (19): @react-navigation/native-stack@^7.21.1, react-native-safe-area-context, @react-navigation/native-stack, appearanceEn, nativewindPreviewEn, useTabLayout(), Root, Tab (+11 more)

### Community 40 - "Appearance Preferences and Storage"
Cohesion: 0.20
Nodes (7): appearanceRepository, APPEARANCE_OPTIONS, AppearanceRepository, AppearanceResult, AppearanceService, createAppearanceService(), appearanceService

### Community 41 - "meeting.types.ts"
Cohesion: 0.15
Nodes (16): WorkbookSource, SharedMeeting, MeetingDraft, MeetingPartKind, MeetingResult, MeetingValidationError, SavedProgramInput, MeetingRepository (+8 more)

### Community 43 - "TypeScript Compiler Configuration"
Cohesion: 0.18
Nodes (10): expo/tsconfig.base, compilerOptions, moduleResolution, noFallthroughCasesInSwitch, noUncheckedIndexedAccess, strict, types, exclude (+2 more)

### Community 44 - "Persona Walkthrough Methods"
Cohesion: 0.29
Nodes (10): Cialdini's seven persuasion principles, Persona Walkthrough Specialist skill definition, Five-Second Test, Fogg Behavior Model, LIFT model (Chris Goward), Product-specific design contract and PASS/HOLD finish gate, UI Finish-Gate Reviewer skill definition, Persona Walkthrough Specialist Claude agent definition (+2 more)

### Community 45 - "App Reset Safety"
Cohesion: 0.27
Nodes (4): AppResetService, AppResetStorage, createAppResetService(), fixture()

### Community 46 - "Reset and Download Cleanup"
Cohesion: 0.21
Nodes (7): deleteAppDatabase(), deleteTimerDatabase(), timerCheckpointRepository, appUpdateDownloader, UpdateAsset, appResetService, marker()

### Community 47 - "Meeting Time Overlap"
Cohesion: 0.29
Nodes (8): @js-temporal/polyfill, checkMeetingOverlap(), interval(), MeetingSchedule, OverlapResult, isTimezone(), first, second

### Community 49 - "Expo Build Configuration"
Cohesion: 0.25
Nodes (5): config, expo@58.0.26, { withAppBuildGradle }, { withAppBuildGradle, withProjectBuildGradle }, expo

### Community 50 - "onboardingService.ts"
Cohesion: 0.11
Nodes (9): onboardingRepository, createOnboardingService(), OnboardingRepository, OnboardingService, onboardingService, OnboardingContext, OnboardingProvider(), State (+1 more)

### Community 51 - "Design Tokens and Accessibility"
Cohesion: 0.38
Nodes (7): Design token and component system, UI Designer skill definition, WCAG AA accessibility, UX Architect skill definition, ThemeManager example and light/dark/system theming, UI Designer Claude agent definition, UX Architect Claude agent definition

### Community 52 - "getAppDatabase"
Cohesion: 0.60
Nodes (4): getAppDatabase(), readLastUpdateAttempt(), writeLastUpdateAttempt(), appUpdateService

### Community 54 - "Inclusive Image Prompting"
Cohesion: 0.33
Nodes (5): Image Prompt Engineer skill definition, Photography prompt structure framework, Inclusive Visuals Specialist skill definition, Image Prompt Engineer Claude agent definition, Inclusive Visuals Specialist Claude agent definition

### Community 55 - "timerProgram.ts"
Cohesion: 0.06
Nodes (71): checkpoint(), createTimer(), elapsed(), formatTime(), isCheckpoint(), MAX_TIMER_DURATION_MS, next(), PART_TITLES (+63 more)

### Community 56 - "Project Command Scripts"
Cohesion: 0.40
Nodes (5): scripts, android, start, test, typecheck

### Community 57 - "Updater Module Metadata"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 58 - "Crypto Module Metadata"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 59 - "Schedule Module Metadata"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 60 - "PDF Module Metadata"
Cohesion: 0.50
Nodes (3): name, private, version

### Community 62 - "Bilingual Midweek Fixtures"
Cohesion: 0.50
Nodes (4): English WOL Midweek HTML fixture, November 23-29, English Midweek program structure and durations fixture, Waray WOL Midweek HTML fixture, Nobyembre 23-29, Waray Midweek program structure and durations fixture

### Community 63 - "Bilingual Weekend Fixtures"
Cohesion: 0.50
Nodes (4): English WOL Weekend HTML fixture, November 23-29 2026, How the Priesthood Reveals Jehovah’s Love; Songs 107 and 16, Waray WOL Weekend HTML fixture, Nobyembre 23-29 2026, An Kahikayan han Pagkasaserdote Nagpapakita han Gugma ni Jehova; Karantahon 107 and 16

### Community 64 - "Brand Identity Guidelines"
Cohesion: 0.67
Nodes (3): Brand identity system, Brand Guardian skill definition, Brand Guardian Claude agent definition

### Community 65 - "Empirical UX Research"
Cohesion: 0.67
Nodes (3): UX Researcher skill definition, Empirical mixed-methods UX research, UX Researcher Claude agent definition

### Community 66 - "Visual Narrative Guidelines"
Cohesion: 0.67
Nodes (3): Visual Storyteller skill definition, Accessible cross-platform visual narrative, Visual Storyteller Claude agent definition

### Community 68 - "Design System Handoff"
Cohesion: 0.67
Nodes (3): Accessible design systems and component handoff, UI Designer skill template, GitHub UI Designer agent template

### Community 69 - "Graph Query Guidance"
Cohesion: 0.67
Nodes (3): Graphify repository agent guidance, Graphify query-first repository workflow, Graphify Claude repository guidance

### Community 70 - "Workbook Stopwatch App Icon"
Cohesion: 0.67
Nodes (3): Teal rounded-square icon with an open book and stopwatch, Open book with checklist-like rows, Analog stopwatch with highlighted sector

### Community 73 - "useWorkbookFile.ts"
Cohesion: 0.08
Nodes (30): MAX_WORKBOOK_BYTES, WorkbookFile, WorkbookFileResult, WorkbookFileService, WorkbookTextResult, WorkbookTextService, workbookFileService, NativeExtractor (+22 more)

### Community 74 - "Meeting Hall Illustration"
Cohesion: 0.67
Nodes (3): Central double-door entrance, large windows and pitched roof, Teal illustration of a single-story gabled building, Pale teal architecture, rounded shrubs and soft glow against dark background

### Community 78 - "watchtowerParser.ts"
Cohesion: 0.27
Nodes (9): buildWatchtowerCandidates(), clean(), compact(), dateHeaders(), readTitle(), singleSong(), songNumbers(), englishStudies (+1 more)

### Community 82 - "metro.config.js"
Cohesion: 0.33
Nodes (5): config, { getDefaultConfig }, { withNativeWind }, nativewind@4.2.7, nativewind

### Community 94 - "@react-navigation/bottom-tabs"
Cohesion: 0.33
Nodes (4): react-dom@19.3.0, @react-navigation/bottom-tabs@^7.22.0, react-dom, @react-navigation/bottom-tabs

## Knowledge Gaps
- **43 isolated node(s):** `expo/tsconfig.base`, `Permanent Android release identity and EAS APK builds`, `Assignment and device-sharing retirement`, `Historical proposed 29-table relational catalog`, `App logo implementation context` (+38 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 345 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-native` connect `Runtime and Theme Dependencies` to `profile.ts`, `TimerSessionView.tsx`, `Meeting Week Navigation`, `useAppTheme`, `AppNavigator.tsx`, `useWorkbookFile.ts`, `MeetingEditorView.tsx`, `meeting.types.ts`, `TimezonePicker.tsx`, `Runtime Package Dependencies`, `AppearanceContext.tsx`, `timerProgram.ts`, `Development Package Dependencies`, `Onboarding Screens and Artwork`, `SettingsScreen.tsx`, `Owner Diagnostics Screens`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `Permanent Android release identity and EAS APK builds`, `Assignment and device-sharing retirement` to the rest of the system?**
  _43 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `profile.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05136168179646441 - nodes in this community are weakly interconnected._
- **Why does `react` connect `useAppTheme` to `profile.ts`, `TimerSessionView.tsx`, `Meeting Week Navigation`, `AppNavigator.tsx`, `useWorkbookFile.ts`, `MeetingEditorView.tsx`, `meeting.types.ts`, `Runtime and Theme Dependencies`, `WOL Website Import`, `TimezonePicker.tsx`, `Runtime Package Dependencies`, `onboardingService.ts`, `AppearanceContext.tsx`, `timerProgram.ts`, `Development Package Dependencies`, `Onboarding Screens and Artwork`, `SettingsScreen.tsx`, `Owner Diagnostics Screens`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `TimerSessionView.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05806205977536646 - nodes in this community are weakly interconnected._
- **Why does `validateMeetingDraft()` connect `meetingValidation.ts` to `useMeetingEditor.ts`, `profile.ts`, `meeting.types.ts`, `Meeting Week Navigation`, `backupFormat.ts`, `meeting.types.ts`, `legacyStoredRecords.ts`, `WOL Website Import`, `syncCodec.ts`, `Meeting Time Overlap`, `timerProgram.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `meeting.types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11517165005537099 - nodes in this community are weakly interconnected._