# Graph Report - JW-Timer  (2026-11-29)

## Corpus Check
- 326 files · ~180,881 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: .toml 10, .xml 5, (none) 4)

## Summary
- 1398 nodes · 3874 edges · 79 communities (59 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 79 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0b3f0a11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useAppTheme
- profile.ts
- OnboardingContext.tsx
- FullscreenTimerSettingsScreen.tsx
- meeting.types.ts
- Meeting Week Navigation
- AppButton
- Architecture Decisions and History
- backupRepository.ts
- timerProgram.ts
- AppearanceContextValue
- Product Contracts and Releases
- homeService.ts
- Runtime and Theme Dependencies
- expo-sqlite
- WOL Website Import
- syncCodec.ts
- react-native
- Runtime Package Dependencies
- meetingValidation.ts
- MeetingEditorView.tsx
- App.tsx
- SQLite Schema and Migrations
- Development Package Dependencies
- Release Lookup and Persistence
- Onboarding Screens and Artwork
- AppNavigator.tsx
- Owner Diagnostics Screens
- Android Update Platform Imports
- useMeetingEditor
- Android PDF Extraction
- Native APK Verification
- Android Schedule Picker
- Native Backup Cryptography
- Appearance Preferences and Storage
- Calm Console / Dark Console Implementation Plan
- TypeScript Compiler Configuration
- Persona Walkthrough Methods
- App Reset Safety
- expo-system-ui@~58.0.7
- Meeting Time Overlap
- Expo Build Configuration
- Design Tokens and Accessibility
- getAppDatabase
- appResetDependencies.ts
- Inclusive Image Prompting
- Project Command Scripts
- Updater Module Metadata
- Crypto Module Metadata
- Schedule Module Metadata
- PDF Module Metadata
- Current-Month WOL Import Implementation Plan
- Bilingual Midweek Fixtures
- Bilingual Weekend Fixtures
- Brand Identity Guidelines
- Empirical UX Research
- Visual Narrative Guidelines
- Accessible Interaction Delight
- Design System Handoff
- Graph Query Guidance
- Workbook Stopwatch App Icon
- 2026-11-29-complete-workbook-import.md
- useWorkbookFile.ts
- Meeting Hall Illustration
- Claude Skill Routing
- watchtowerParser.ts
- expo-constants
- External Link Dependency
- react-native-svg
- metro.config.js
- @react-navigation/bottom-tabs
- CSS Module Declarations

## God Nodes (most connected - your core abstractions)
1. `react-native` - 66 edges
2. `useAppTheme()` - 59 edges
3. `react` - 52 edges
4. `AppButton()` - 38 edges
5. `validateMeetingDraft()` - 33 edges
6. `useTimerSession()` - 32 edges
7. `AppIcon()` - 30 edges
8. `MeetingDraft` - 27 edges
9. `react-native-safe-area-context` - 27 edges
10. `meetingWeek()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `ThemedApplication()` --calls--> `useAppTheme()`  [EXTRACTED]
  App.tsx → src/frontend/context/AppearanceContext.tsx
- `document()` --calls--> `emptySyncDocument()`  [EXTRACTED]
  tests/legacySyncFormat.test.ts → src/backend/domain/legacy/syncCodec.ts
- `ThemedApplication()` --calls--> `AppNavigator()`  [EXTRACTED]
  App.tsx → src/frontend/navigation/AppNavigator.tsx
- `parse()` --calls--> `buildWorkbookCandidates()`  [EXTRACTED]
  tests/workbookParser.test.ts → src/backend/domain/imports/workbookParser.ts
- `fixture()` --calls--> `createAppResetService()`  [EXTRACTED]
  tests/appReset.test.ts → src/backend/services/appResetService.ts

## Import Cycles
- None detected.

## Communities (79 total, 20 thin omitted)

### Community 0 - "useAppTheme"
Cohesion: 0.17
Nodes (19): WeeklyMeetingSchedule, TimedPart, AppInput(), MeetingScheduleFields(), NativeSchedulePicker, scheduleLabel(), Model, ProfileAction() (+11 more)

### Community 1 - "profile.ts"
Cohesion: 0.06
Nodes (48): AppDatabaseError, assignIds(), claim(), corrupt(), decodeHeader(), MeetingRow, MeetingStorageError, newId() (+40 more)

### Community 2 - "OnboardingContext.tsx"
Cohesion: 0.13
Nodes (8): onboardingRepository, createOnboardingService(), OnboardingRepository, OnboardingService, onboardingService, OnboardingContext, State, Value

### Community 3 - "FullscreenTimerSettingsScreen.tsx"
Cohesion: 0.07
Nodes (42): fullscreenTimerRepository, FULLSCREEN_TIMER_DISPLAYS, FULLSCREEN_TIMER_SIZES, FullscreenTimerDisplay, FullscreenTimerPreferences, FullscreenTimerSize, isFullscreenTimerPreferences(), isTimerColor() (+34 more)

### Community 4 - "meeting.types.ts"
Cohesion: 0.12
Nodes (32): blockingWarnings, planOnlineWorkbook(), prepareWorkbookCandidate(), withDuration(), WorkbookWeek, WorkbookWeekResult, PdfProgramPlan, planPdfPrograms() (+24 more)

### Community 5 - "Meeting Week Navigation"
Cohesion: 0.17
Nodes (18): MeetingType, isCalendarDate(), meetingWeek(), MeetingSummary, Selection, State, useMeetings(), addTimer() (+10 more)

### Community 6 - "AppButton"
Cohesion: 0.25
Nodes (15): diagnosticsEn, AppButton(), AppCard(), AppScreen(), ProfileBoundary(), StartupLoadingScreen(), DiagnosticsView(), HomeView() (+7 more)

### Community 7 - "Architecture Decisions and History"
Cohesion: 0.06
Nodes (25): ADR 0001: Accepted timer operation; hardware owner-reported, ADR 0002: Authorized local Phase 0 feasibility prototype, ADR 0003: React Navigation migration applied; runtime pending, ADR 0004: Historical read-only LAN copies, superseded by retirement, ADR 0005: Historical Phase 6 trusted publishing, superseded by retirement, ADR 0006: Retirement complete, owner verification reported 2026-11-26, Approved device-local System/Light/Dark appearance foundation, Design guidelines: proposed baseline with dated approved updates (+17 more)

### Community 8 - "backupRepository.ts"
Cohesion: 0.06
Nodes (46): checksum(), expectRejection(), requireCondition(), runBackupChecks(), backupRepository, checkMigrations(), createBackupRepository(), invalid() (+38 more)

### Community 9 - "timerProgram.ts"
Cohesion: 0.05
Nodes (98): DEFAULT_FULLSCREEN_TIMER, checkpoint(), createTimer(), elapsed(), formatTime(), isCheckpoint(), MAX_TIMER_DURATION_MS, next() (+90 more)

### Community 10 - "AppearanceContextValue"
Cohesion: 0.50
Nodes (3): AppearancePreference, AppearanceContextValue, AppearanceState

### Community 11 - "Product Contracts and Releases"
Cohesion: 0.09
Nodes (31): App logo implementation context, App reset surface contract, Fullscreen Quiet Focus surface contract, Reference onboarding surface contract, Congregation profile surface contract, Quiet Focus design system, Quiet Focus reference-based visual identity, AI general communication reference (+23 more)

### Community 12 - "homeService.ts"
Cohesion: 0.11
Nodes (18): localMeetingRepository, timerCheckpointRepository, createHomeService(), HomeMeeting, HomeResult, HomeService, HomeSnapshot, SavedMeeting (+10 more)

### Community 13 - "Runtime and Theme Dependencies"
Cohesion: 0.16
Nodes (18): react-native-safe-area-context, appearancePalettes, AppPalette, startupEn, colors, dimensions, spacing, typography (+10 more)

### Community 14 - "expo-sqlite"
Cohesion: 0.28
Nodes (5): expo-sqlite@~58.0.18, expo-sqlite, expectFailure(), requireCondition(), runSqliteDiagnostics()

### Community 15 - "WOL Website Import"
Cohesion: 0.10
Nodes (36): WatchtowerCandidate, buildAutomaticWeekendProgram(), ArticleBlock, articleBlocks(), currentWolMonthWeeks(), currentWolWeek(), libraries, readWolProgram() (+28 more)

### Community 16 - "syncCodec.ts"
Cohesion: 0.05
Nodes (76): corruptPublisher(), decodeDutyForBackup(), decodePublisherRecord(), DutyError, DutyRow, failDuty(), PublisherRow, PublisherStorageError (+68 more)

### Community 17 - "react-native"
Cohesion: 0.12
Nodes (22): react, react-native, homeTheme, names, palettes, SectionColors, sectionColors(), sectionTone() (+14 more)

### Community 18 - "Runtime Package Dependencies"
Cohesion: 0.09
Nodes (23): dependencies, expo-dev-client@~58.0.21, expo-document-picker@~58.0.5, expo-file-system@~58.0.14, expo-keep-awake@~58.0.4, expo-navigation-bar@~58.0.4, expo-status-bar@~58.0.5, @js-temporal/polyfill@0.5.1 (+15 more)

### Community 19 - "meetingValidation.ts"
Cohesion: 0.16
Nodes (21): buildWeekendProgram(), readWorkbookSource(), WorkbookSource, SharedMeeting, SyncMeeting, MeetingDraft, MeetingResult, failure() (+13 more)

### Community 20 - "MeetingEditorView.tsx"
Cohesion: 0.15
Nodes (15): MEETING_LIMITS, MEETING_PLANNING_EN, AppToggleRow(), Props, MeetingChoices(), MeetingChoicesProps, MeetingField(), MeetingFieldProps (+7 more)

### Community 21 - "App.tsx"
Cohesion: 0.13
Nodes (9): App(), ThemedApplication(), AppUpdateDialog(), AppearanceProvider(), AppResetProvider(), AppUpdateProvider(), FullscreenTimerProvider(), OnboardingProvider() (+1 more)

### Community 24 - "SQLite Schema and Migrations"
Cohesion: 0.16
Nodes (10): MEETING_SQL, MIGRATIONS, PROFILE_SQL, PUBLISHER_SQL, ASSIGNMENT_SQL, MEETING_DUTY_SQL, TECHNICAL_ASSIGNMENT_SQL, MEETING_END_TIME_SQL (+2 more)

### Community 26 - "Development Package Dependencies"
Cohesion: 0.15
Nodes (17): devDependencies, babel-preset-expo@~58.0.0, tailwindcss@3.4.17, tsx@^4.23.15, @types/node@^26.6.6, @types/react@~19.3.0, typescript@~6.0.3, main (+9 more)

### Community 27 - "Release Lookup and Persistence"
Cohesion: 0.22
Nodes (10): AppUpdateFailure, UpdateFailureReason, fetchLatestAppRelease(), AppUpdateService, createAppUpdateService(), isNewerVersion(), releaseResult(), UpdateResult (+2 more)

### Community 28 - "Onboarding Screens and Artwork"
Cohesion: 0.22
Nodes (14): onboardingTheme, onboardingEn, AppIcon(), icons, OnboardingMark(), OnboardingWaves(), ProgramPreview(), styles (+6 more)

### Community 29 - "AppNavigator.tsx"
Cohesion: 0.08
Nodes (33): appearanceEn, appResetEn, appUpdateEn, backupEn, en, MainSection, homeEn, nativewindPreviewEn (+25 more)

### Community 30 - "Owner Diagnostics Screens"
Cohesion: 0.22
Nodes (10): DiagnosticResult, RunBackupChecks, RunSqliteChecks, backupChecksEn, BackupChecksView(), useBackupChecks(), useSqliteChecks(), BackupChecksScreen() (+2 more)

### Community 32 - "useMeetingEditor"
Cohesion: 0.07
Nodes (39): @react-navigation/native@^7.5.2, @react-navigation/native-stack@^7.21.1, @react-navigation/native, @react-navigation/native-stack, MeetingPartKind, MeetingValidationError, MeetingTarget, EditorPart (+31 more)

### Community 40 - "Appearance Preferences and Storage"
Cohesion: 0.21
Nodes (7): appearanceRepository, APPEARANCE_OPTIONS, AppearanceRepository, AppearanceResult, AppearanceService, createAppearanceService(), appearanceService

### Community 42 - "Calm Console / Dark Console Implementation Plan"
Cohesion: 0.29
Nodes (6): Calm Console / Dark Console Implementation Plan, Foundation file ownership, Home batch execution, Owner acceptance for foundation, Preservation contract, Sequence and exclusive ownership

### Community 43 - "TypeScript Compiler Configuration"
Cohesion: 0.18
Nodes (10): expo/tsconfig.base, compilerOptions, moduleResolution, noFallthroughCasesInSwitch, noUncheckedIndexedAccess, strict, types, exclude (+2 more)

### Community 44 - "Persona Walkthrough Methods"
Cohesion: 0.29
Nodes (10): Cialdini's seven persuasion principles, Persona Walkthrough Specialist skill definition, Five-Second Test, Fogg Behavior Model, LIFT model (Chris Goward), Product-specific design contract and PASS/HOLD finish gate, UI Finish-Gate Reviewer skill definition, Persona Walkthrough Specialist Claude agent definition (+2 more)

### Community 45 - "App Reset Safety"
Cohesion: 0.27
Nodes (4): AppResetService, AppResetStorage, createAppResetService(), fixture()

### Community 47 - "Meeting Time Overlap"
Cohesion: 0.19
Nodes (8): @js-temporal/polyfill, checkMeetingOverlap(), interval(), MeetingSchedule, OverlapResult, first, second, profile

### Community 49 - "Expo Build Configuration"
Cohesion: 0.25
Nodes (5): config, expo@58.0.26, { withAppBuildGradle }, { withAppBuildGradle, withProjectBuildGradle }, expo

### Community 51 - "Design Tokens and Accessibility"
Cohesion: 0.38
Nodes (7): Design token and component system, UI Designer skill definition, WCAG AA accessibility, UX Architect skill definition, ThemeManager example and light/dark/system theming, UI Designer Claude agent definition, UX Architect Claude agent definition

### Community 52 - "getAppDatabase"
Cohesion: 0.60
Nodes (4): getAppDatabase(), readLastUpdateAttempt(), writeLastUpdateAttempt(), appUpdateService

### Community 53 - "appResetDependencies.ts"
Cohesion: 0.14
Nodes (7): deleteAppDatabase(), deleteTimerDatabase(), appUpdateDownloader, NativeAppUpdater, UpdateAsset, appResetService, marker()

### Community 54 - "Inclusive Image Prompting"
Cohesion: 0.33
Nodes (5): Image Prompt Engineer skill definition, Photography prompt structure framework, Inclusive Visuals Specialist skill definition, Image Prompt Engineer Claude agent definition, Inclusive Visuals Specialist Claude agent definition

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

### Community 61 - "Current-Month WOL Import Implementation Plan"
Cohesion: 0.50
Nodes (3): Current-Month WOL Import Implementation Plan, Design and constraints, Tasks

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
Cohesion: 0.10
Nodes (24): MAX_WORKBOOK_BYTES, WorkbookFile, WorkbookFileResult, WorkbookFileService, WorkbookTextResult, WorkbookTextService, workbookFileService, NativeExtractor (+16 more)

### Community 74 - "Meeting Hall Illustration"
Cohesion: 0.67
Nodes (3): Central double-door entrance, large windows and pitched roof, Teal illustration of a single-story gabled building, Pale teal architecture, rounded shrubs and soft glow against dark background

### Community 78 - "watchtowerParser.ts"
Cohesion: 0.27
Nodes (9): buildWatchtowerCandidates(), clean(), compact(), dateHeaders(), readTitle(), singleSong(), songNumbers(), englishStudies (+1 more)

### Community 81 - "react-native-svg"
Cohesion: 0.20
Nodes (6): lucide-react-native@1.82.0, react-native-screens@~4.30.1, react-native-svg@15.16.0, lucide-react-native, react-native-screens, react-native-svg

### Community 82 - "metro.config.js"
Cohesion: 0.33
Nodes (5): config, { getDefaultConfig }, { withNativeWind }, nativewind@4.2.7, nativewind

## Knowledge Gaps
- **43 isolated node(s):** `expo/tsconfig.base`, `Permanent Android release identity and EAS APK builds`, `Assignment and device-sharing retirement`, `Historical proposed 29-table relational catalog`, `App logo implementation context` (+38 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 362 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-native` connect `react-native` to `useAppTheme`, `useMeetingEditor`, `profile.ts`, `FullscreenTimerSettingsScreen.tsx`, `Meeting Week Navigation`, `AppButton`, `backupRepository.ts`, `useWorkbookFile.ts`, `timerProgram.ts`, `homeService.ts`, `Runtime and Theme Dependencies`, `WOL Website Import`, `Runtime Package Dependencies`, `MeetingEditorView.tsx`, `Development Package Dependencies`, `Onboarding Screens and Artwork`, `AppNavigator.tsx`, `Owner Diagnostics Screens`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `Permanent Android release identity and EAS APK builds`, `Assignment and device-sharing retirement` to the rest of the system?**
  _43 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `profile.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06468797564687975 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react-native` to `useAppTheme`, `profile.ts`, `OnboardingContext.tsx`, `FullscreenTimerSettingsScreen.tsx`, `Meeting Week Navigation`, `AppButton`, `backupRepository.ts`, `timerProgram.ts`, `homeService.ts`, `Runtime and Theme Dependencies`, `WOL Website Import`, `Runtime Package Dependencies`, `MeetingEditorView.tsx`, `Development Package Dependencies`, `Onboarding Screens and Artwork`, `AppNavigator.tsx`, `Owner Diagnostics Screens`, `useMeetingEditor`, `useWorkbookFile.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `OnboardingContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1286549707602339 - nodes in this community are weakly interconnected._
- **Why does `expo-sqlite` connect `expo-sqlite` to `profile.ts`, `backupRepository.ts`, `timerProgram.ts`, `syncCodec.ts`, `SQLite Schema and Migrations`, `Development Package Dependencies`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `FullscreenTimerSettingsScreen.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07207792207792207 - nodes in this community are weakly interconnected._