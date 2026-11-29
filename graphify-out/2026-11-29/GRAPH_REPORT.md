# Graph Report - JW-Timer  (2026-11-29)

## Corpus Check
- 317 files · ~172,213 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: .toml 10, .xml 5, (none) 4)

## Summary
- 1358 nodes · 3779 edges · 90 communities (66 shown, 24 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 78 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f7f3164c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- timerProgram.ts
- profile.ts
- Fullscreen Preferences and Contrast
- Timer Presentation and Controls
- Workbook Parsing and Validation
- Meeting Week Navigation
- react-native
- Architecture Decisions and History
- Backup Encoding and Diagnostics
- useLocalProfile
- Profile Fields and Icons
- Product Contracts and Releases
- Legacy Schedule Compatibility
- Runtime and Theme Dependencies
- legacyStoredRecords.ts
- WOL Website Import
- Legacy Sync Format Validation
- Meeting Editor Components
- Runtime Package Dependencies
- meetingValidation.ts
- MeetingAgenda.tsx
- App.tsx
- Legacy Backup Restoration
- useTimerSession.ts
- SQLite Schema and Migrations
- ref_node_assert
- Development Package Dependencies
- Release Lookup and Persistence
- Onboarding Screens and Artwork
- AppNavigator.tsx
- Owner Diagnostics Screens
- Android Update Platform Imports
- Meeting Draft Editing
- Android PDF Extraction
- Native APK Verification
- Watchtower Study Parsing
- meetingRepository.ts
- useTimerSession
- Android Schedule Picker
- Native Backup Cryptography
- Appearance Preferences and Storage
- sharedSchedule.ts
- timerPresentation.test.ts
- TypeScript Compiler Configuration
- Persona Walkthrough Methods
- App Reset Safety
- Reset and Download Cleanup
- Meeting Time Overlap
- publisher.ts
- Expo Build Configuration
- useTimerAgenda.ts
- Design Tokens and Accessibility
- getAppDatabase
- Native Updater Bridge
- Inclusive Image Prompting
- NativeWind Build Integration
- Project Command Scripts
- Updater Module Metadata
- Crypto Module Metadata
- Schedule Module Metadata
- PDF Module Metadata
- Navigation and Web Dependencies
- Bilingual Midweek Fixtures
- Bilingual Weekend Fixtures
- Brand Identity Guidelines
- Empirical UX Research
- Visual Narrative Guidelines
- Accessible Interaction Delight
- Design System Handoff
- Graph Query Guidance
- Workbook Stopwatch App Icon
- AppearanceContextValue
- Meeting Hall Illustration
- Native Schedule Bridge
- Claude Skill Routing
- Expo Constants Dependency
- Expo File Storage
- External Link Dependency
- Android Navigation Bars
- Reanimated Dependency
- SVG Rendering Dependency
- Worklets Runtime Dependency
- CSS Module Declarations

## God Nodes (most connected - your core abstractions)
1. `react-native` - 65 edges
2. `useAppTheme()` - 59 edges
3. `react` - 51 edges
4. `AppButton()` - 41 edges
5. `AppIcon()` - 34 edges
6. `validateMeetingDraft()` - 33 edges
7. `useTimerSession()` - 32 edges
8. `MeetingDraft` - 27 edges
9. `react-native-safe-area-context` - 27 edges
10. `elapsed()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `fixture()` --calls--> `createHomeService()`  [EXTRACTED]
  tests/home.test.ts → src/backend/services/homeService.ts
- `home()` --calls--> `createHomeService()`  [EXTRACTED]
  tests/homeService.test.ts → src/backend/services/homeService.ts
- `ThemedApplication()` --calls--> `useAppTheme()`  [EXTRACTED]
  App.tsx → src/frontend/context/AppearanceContext.tsx
- `document()` --calls--> `emptySyncDocument()`  [EXTRACTED]
  tests/legacySyncFormat.test.ts → src/backend/domain/legacy/syncCodec.ts
- `ThemedApplication()` --calls--> `AppNavigator()`  [EXTRACTED]
  App.tsx → src/frontend/navigation/AppNavigator.tsx

## Import Cycles
- None detected.

## Communities (90 total, 24 thin omitted)

### Community 0 - "timerProgram.ts"
Cohesion: 0.15
Nodes (20): isCheckpoint(), MAX_TIMER_DURATION_MS, PART_TITLES, TimerStatus, createProgramTimer(), isRecord(), isSessionCheckpoint(), isTimerProgram() (+12 more)

### Community 1 - "profile.ts"
Cohesion: 0.13
Nodes (20): localProfileRepository, newCongregationId(), ProfileRepositoryError, readProfile(), isWeeklyMeetingSchedule(), LocalProfile, MeetingSchedule, ProfileDraft (+12 more)

### Community 2 - "Fullscreen Preferences and Contrast"
Cohesion: 0.10
Nodes (31): fullscreenTimerRepository, DEFAULT_FULLSCREEN_TIMER, FULLSCREEN_TIMER_DISPLAYS, FULLSCREEN_TIMER_SIZES, FullscreenTimerDisplay, FullscreenTimerPreferences, FullscreenTimerSize, isFullscreenTimerPreferences() (+23 more)

### Community 3 - "Timer Presentation and Controls"
Cohesion: 0.17
Nodes (29): timerEn, timerPresentationEn, countdownColors, fullscreenPresentation, timerColors, timerLayout, timerPresentation, FullscreenTimerFace() (+21 more)

### Community 4 - "Workbook Parsing and Validation"
Cohesion: 0.12
Nodes (33): blockingWarnings, planOnlineWorkbook(), prepareWorkbookCandidate(), withDuration(), WorkbookWeek, WorkbookWeekResult, PdfProgramPlan, planPdfPrograms() (+25 more)

### Community 5 - "Meeting Week Navigation"
Cohesion: 0.13
Nodes (24): isCalendarDate(), meetingWeek(), findSavedProgram(), MeetingService, MeetingSummary, createOnlineWorkbookImporter(), hasSavedWeek(), OnlineWorkbookImporter (+16 more)

### Community 6 - "react-native"
Cohesion: 0.12
Nodes (30): react, react-native, react-native-safe-area-context, hero, homeTheme, appUpdateEn, meetingProgramsEn, workbookImportEn (+22 more)

### Community 7 - "Architecture Decisions and History"
Cohesion: 0.06
Nodes (25): ADR 0001: Accepted timer operation; hardware owner-reported, ADR 0002: Authorized local Phase 0 feasibility prototype, ADR 0003: React Navigation migration applied; runtime pending, ADR 0004: Historical read-only LAN copies, superseded by retirement, ADR 0005: Historical Phase 6 trusted publishing, superseded by retirement, ADR 0006: Retirement complete, owner verification reported 2026-11-26, Approved device-local System/Light/Dark appearance foundation, Design guidelines: proposed baseline with dated approved updates (+17 more)

### Community 8 - "Backup Encoding and Diagnostics"
Cohesion: 0.06
Nodes (36): checksum(), expectRejection(), requireCondition(), runBackupChecks(), backupRepository, BACKUP_TABLES, BackupArchive, BackupFailure (+28 more)

### Community 9 - "useLocalProfile"
Cohesion: 0.07
Nodes (32): localMeetingRepository, timerCheckpointRepository, MAX_WORKBOOK_BYTES, WorkbookFile, WorkbookFileResult, WorkbookFileService, WorkbookTextResult, WorkbookTextService (+24 more)

### Community 10 - "Profile Fields and Icons"
Cohesion: 0.16
Nodes (24): PROFILE_LIMITS, PROFILE_TEXT, AppIcon(), AppIconName, icons, AppInput(), ProfileSetupPrompt(), MeetingScheduleFields() (+16 more)

### Community 11 - "Product Contracts and Releases"
Cohesion: 0.09
Nodes (31): App logo implementation context, App reset surface contract, Fullscreen Quiet Focus surface contract, Reference onboarding surface contract, Congregation profile surface contract, Quiet Focus design system, Quiet Focus reference-based visual identity, AI general communication reference (+23 more)

### Community 12 - "Legacy Schedule Compatibility"
Cohesion: 0.08
Nodes (26): SharedSchedule, emptySyncDocument(), syncHead(), EMPTY_SYNC_HASH, SYNC_LIMITS, SYNC_ROLES, SyncBinding, SyncBody (+18 more)

### Community 13 - "Runtime and Theme Dependencies"
Cohesion: 0.16
Nodes (19): appearancePalettes, AppPalette, startupEn, colors, dimensions, spacing, typography, StartupLoadingScreen() (+11 more)

### Community 14 - "legacyStoredRecords.ts"
Cohesion: 0.23
Nodes (12): validateData(), corruptPublisher(), decodeDutyForBackup(), decodePublisherRecord(), DutyError, DutyRow, failDuty(), PublisherRow (+4 more)

### Community 15 - "WOL Website Import"
Cohesion: 0.17
Nodes (17): ArticleBlock, articleBlocks(), currentWolWeek(), libraries, readWolProgram(), source(), wolArticleUrl(), WolProgramRequest (+9 more)

### Community 16 - "Legacy Sync Format Validation"
Cohesion: 0.46
Nodes (14): isDeviceFingerprint(), canonicalSync(), exact(), integer(), isSyncId(), parseSyncDataset(), claim(), parseSyncDocument() (+6 more)

### Community 17 - "Meeting Editor Components"
Cohesion: 0.16
Nodes (13): MEETING_PLANNING_EN, AppToggleRow(), Props, MeetingChoices(), MeetingChoicesProps, MeetingFieldProps, LANGUAGES, MEETING_TYPES (+5 more)

### Community 18 - "Runtime Package Dependencies"
Cohesion: 0.10
Nodes (21): dependencies, expo-dev-client@~58.0.21, expo-document-picker@~58.0.5, expo-keep-awake@~58.0.4, expo-sqlite@~58.0.18, expo-status-bar@~58.0.5, expo-system-ui@~58.0.7, @js-temporal/polyfill@0.5.1 (+13 more)

### Community 19 - "meetingValidation.ts"
Cohesion: 0.14
Nodes (24): buildWeekendProgram(), readWorkbookSource(), WorkbookSource, MeetingDraft, MeetingPartKind, MeetingResult, MeetingValidationError, failure() (+16 more)

### Community 20 - "MeetingAgenda.tsx"
Cohesion: 0.24
Nodes (9): names, palettes, SectionColors, sectionColors(), sectionTone(), Tone, tones, MeetingAgenda() (+1 more)

### Community 21 - "App.tsx"
Cohesion: 0.05
Nodes (30): App(), ThemedApplication(), @react-navigation/native-stack@^7.21.1, @react-navigation/native, @react-navigation/native-stack, onboardingRepository, createOnboardingService(), OnboardingRepository (+22 more)

### Community 22 - "Legacy Backup Restoration"
Cohesion: 0.25
Nodes (15): expo-sqlite, checkMigrations(), createBackupRepository(), invalid(), migrationRows(), quote(), readTables(), replaceRows() (+7 more)

### Community 23 - "useTimerSession.ts"
Cohesion: 0.22
Nodes (21): checkpoint(), createTimer(), elapsed(), formatTime(), next(), pause(), recover(), restart() (+13 more)

### Community 24 - "SQLite Schema and Migrations"
Cohesion: 0.16
Nodes (10): MEETING_SQL, MIGRATIONS, PROFILE_SQL, PUBLISHER_SQL, ASSIGNMENT_SQL, MEETING_DUTY_SQL, TECHNICAL_ASSIGNMENT_SQL, MEETING_END_TIME_SQL (+2 more)

### Community 25 - "ref_node_assert"
Cohesion: 0.11
Nodes (15): createHomeService(), HomeMeeting, HomeResult, HomeService, HomeSnapshot, SavedMeeting, TimerSessionService, Props (+7 more)

### Community 26 - "Development Package Dependencies"
Cohesion: 0.15
Nodes (17): devDependencies, babel-preset-expo@~58.0.0, tailwindcss@3.4.17, tsx@^4.23.15, @types/node@^26.6.6, @types/react@~19.3.0, typescript@~6.0.3, main (+9 more)

### Community 27 - "Release Lookup and Persistence"
Cohesion: 0.23
Nodes (9): fetchLatestAppRelease(), AppUpdateService, createAppUpdateService(), isNewerVersion(), releaseResult(), UpdateResult, versionParts(), appUpdateService (+1 more)

### Community 28 - "Onboarding Screens and Artwork"
Cohesion: 0.22
Nodes (12): onboardingTheme, onboardingEn, OnboardingMark(), OnboardingWaves(), ProgramPreview(), styles, TimerPreview(), useOnboarding() (+4 more)

### Community 29 - "AppNavigator.tsx"
Cohesion: 0.10
Nodes (26): appearanceEn, appResetEn, backupChecksEn, diagnosticsEn, nativewindPreviewEn, settingsEn, AppScreen(), ProfileBoundary() (+18 more)

### Community 30 - "Owner Diagnostics Screens"
Cohesion: 0.16
Nodes (11): expectFailure(), requireCondition(), runSqliteDiagnostics(), DiagnosticResult, RunBackupChecks, RunSqliteChecks, BackupChecksView(), useBackupChecks() (+3 more)

### Community 32 - "Meeting Draft Editing"
Cohesion: 0.19
Nodes (17): localDate(), moveItem(), toDraft(), toForm(), useMeetingEditor(), addPart(), addSection(), edit() (+9 more)

### Community 35 - "Watchtower Study Parsing"
Cohesion: 0.24
Nodes (10): buildWatchtowerCandidates(), clean(), compact(), dateHeaders(), readTitle(), singleSong(), songNumbers(), WatchtowerCandidate (+2 more)

### Community 36 - "meetingRepository.ts"
Cohesion: 0.13
Nodes (21): assignIds(), claim(), corrupt(), createMeetingRepository(), decodeHeader(), MeetingRow, MeetingStorageError, newId() (+13 more)

### Community 37 - "useTimerSession"
Cohesion: 0.16
Nodes (20): restoreSession(), recentSession(), useTimerSession(), advancePart(), canControl(), confirmReset(), confirmResetAll(), finish() (+12 more)

### Community 40 - "Appearance Preferences and Storage"
Cohesion: 0.21
Nodes (7): appearanceRepository, APPEARANCE_OPTIONS, AppearanceRepository, AppearanceResult, AppearanceService, createAppearanceService(), appearanceService

### Community 41 - "sharedSchedule.ts"
Cohesion: 0.18
Nodes (13): isMeetingDutyKey(), MEETING_DUTY_SLOTS, MeetingDuty, MeetingDutyKey, PublisherRole, exact(), parseSharedSchedule(), record() (+5 more)

### Community 42 - "timerPresentation.test.ts"
Cohesion: 0.26
Nodes (14): AnalogTimerFace(), DialText(), Props, adjustedColor(), channels(), compositeColor(), contrastRatio(), dialSectorOpacity() (+6 more)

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
Cohesion: 0.28
Nodes (6): deleteAppDatabase(), deleteTimerDatabase(), appUpdateDownloader, UpdateAsset, appResetService, marker()

### Community 47 - "Meeting Time Overlap"
Cohesion: 0.29
Nodes (8): @js-temporal/polyfill, checkMeetingOverlap(), interval(), MeetingSchedule, OverlapResult, isTimezone(), first, second

### Community 48 - "publisher.ts"
Cohesion: 0.24
Nodes (10): failure(), isPublisherRole(), isRecord(), PUBLISHER_NAME_LIMIT, PUBLISHER_ROLE_CODES, PublisherDraft, PublisherIssue, PublisherResult (+2 more)

### Community 49 - "Expo Build Configuration"
Cohesion: 0.25
Nodes (5): config, expo@58.0.26, { withAppBuildGradle }, { withAppBuildGradle, withProjectBuildGradle }, expo

### Community 50 - "useTimerAgenda.ts"
Cohesion: 0.43
Nodes (6): estimatedProgramFinishMs(), formatWeek(), SessionModel, TimerAgendaRow, useTimerAgenda(), formatTimerDuration()

### Community 51 - "Design Tokens and Accessibility"
Cohesion: 0.38
Nodes (7): Design token and component system, UI Designer skill definition, WCAG AA accessibility, UX Architect skill definition, ThemeManager example and light/dark/system theming, UI Designer Claude agent definition, UX Architect Claude agent definition

### Community 52 - "getAppDatabase"
Cohesion: 0.47
Nodes (4): AppDatabaseError, getAppDatabase(), readLastUpdateAttempt(), writeLastUpdateAttempt()

### Community 54 - "Inclusive Image Prompting"
Cohesion: 0.33
Nodes (5): Image Prompt Engineer skill definition, Photography prompt structure framework, Inclusive Visuals Specialist skill definition, Image Prompt Engineer Claude agent definition, Inclusive Visuals Specialist Claude agent definition

### Community 55 - "NativeWind Build Integration"
Cohesion: 0.33
Nodes (5): config, { getDefaultConfig }, { withNativeWind }, nativewind@4.2.7, nativewind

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

### Community 61 - "Navigation and Web Dependencies"
Cohesion: 0.33
Nodes (4): react-dom@19.3.0, @react-navigation/bottom-tabs@^7.22.0, react-dom, @react-navigation/bottom-tabs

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

### Community 71 - "AppearanceContextValue"
Cohesion: 0.50
Nodes (3): AppearancePreference, AppearanceContextValue, AppearanceState

### Community 74 - "Meeting Hall Illustration"
Cohesion: 0.67
Nodes (3): Central double-door entrance, large windows and pitched roof, Teal illustration of a single-story gabled building, Pale teal architecture, rounded shrubs and soft glow against dark background

## Knowledge Gaps
- **43 isolated node(s):** `expo/tsconfig.base`, `Permanent Android release identity and EAS APK builds`, `Assignment and device-sharing retirement`, `Historical proposed 29-table relational catalog`, `App logo implementation context` (+38 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 341 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-native` connect `react-native` to `Fullscreen Preferences and Contrast`, `Timer Presentation and Controls`, `Meeting Week Navigation`, `Backup Encoding and Diagnostics`, `Profile Fields and Icons`, `timerPresentation.test.ts`, `Runtime and Theme Dependencies`, `Meeting Editor Components`, `Runtime Package Dependencies`, `meetingValidation.ts`, `MeetingAgenda.tsx`, `useTimerAgenda.ts`, `useTimerSession.ts`, `ref_node_assert`, `Development Package Dependencies`, `Onboarding Screens and Artwork`, `AppNavigator.tsx`, `Owner Diagnostics Screens`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `Permanent Android release identity and EAS APK builds`, `Assignment and device-sharing retirement` to the rest of the system?**
  _43 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `timerProgram.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1452991452991453 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react-native` to `profile.ts`, `Fullscreen Preferences and Contrast`, `Timer Presentation and Controls`, `Meeting Week Navigation`, `Backup Encoding and Diagnostics`, `useLocalProfile`, `Profile Fields and Icons`, `Runtime and Theme Dependencies`, `Meeting Editor Components`, `Runtime Package Dependencies`, `meetingValidation.ts`, `MeetingAgenda.tsx`, `App.tsx`, `useTimerSession.ts`, `ref_node_assert`, `Development Package Dependencies`, `Onboarding Screens and Artwork`, `AppNavigator.tsx`, `Owner Diagnostics Screens`, `timerPresentation.test.ts`, `useTimerAgenda.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `profile.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13306451612903225 - nodes in this community are weakly interconnected._
- **Why does `useAppTheme()` connect `Profile Fields and Icons` to `Timer Presentation and Controls`, `react-native`, `Runtime and Theme Dependencies`, `Meeting Editor Components`, `MeetingAgenda.tsx`, `App.tsx`, `Onboarding Screens and Artwork`, `AppNavigator.tsx`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `Fullscreen Preferences and Contrast` be split into smaller, more focused modules?**
  _Cohesion score 0.09856035437430787 - nodes in this community are weakly interconnected._