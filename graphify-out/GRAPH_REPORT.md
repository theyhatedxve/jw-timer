# Graph Report - JW-Timer  (2026-11-29)

> Audit: all 67 semantic files were covered; code extraction was structural. Semantic links are representative, not an exhaustive statement of every document fact. Historical/proposed specifications are labelled separately from current behavior.
> Token accounting: host/subagent usage counts are unavailable. Numeric zeros below are placeholders, not zero token usage or zero cost. No Gemini API was configured.
> Extraction limits: 13 code/config files yielded no symbols; 7 JSON metadata sources were skipped by the code extractor. Sensitive .npmrc was excluded. No app tests, typecheck, builds or device checks were run.

## Corpus Check
- 321 files · ~171,521 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: .toml 10, .xml 5, (none) 4)

## Summary
- 1352 nodes · 3746 edges · 92 communities (65 shown, 27 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 78 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Timer State and Recovery
- Congregation Schedule Persistence
- Fullscreen Preferences and Contrast
- Timer Presentation and Controls
- Workbook Parsing and Validation
- Meeting Week Navigation
- Shared Actions and Screens
- Architecture Decisions and History
- Backup Encoding and Diagnostics
- Local PDF Import Flow
- Profile Fields and Icons
- Product Contracts and Releases
- Legacy Schedule Compatibility
- Runtime and Theme Dependencies
- Legacy Record Compatibility
- WOL Website Import
- Legacy Sync Format Validation
- Meeting Editor Components
- Runtime Package Dependencies
- Meeting Editing Services
- Meeting Agenda Presentation
- Application Provider Composition
- Legacy Backup Restoration
- Screen Navigation and Routes
- SQLite Schema and Migrations
- Onboarding State Persistence
- Development Package Dependencies
- Release Lookup and Persistence
- Onboarding Screens and Artwork
- Settings Navigation and Rows
- Owner Diagnostics Screens
- Android Update Platform Imports
- Meeting Draft Editing
- Android PDF Extraction
- Native APK Verification
- Watchtower Study Parsing
- Weekend Program Validation
- Backup Screens and Actions
- Android Schedule Picker
- Native Backup Cryptography
- Appearance Preferences and Storage
- Navigation Route Contracts
- Update UI and State
- TypeScript Compiler Configuration
- Persona Walkthrough Methods
- App Reset Safety
- Reset and Download Cleanup
- Meeting Time Overlap
- Meeting Date Formatting
- Expo Build Configuration
- Home Dashboard Navigation
- Design Tokens and Accessibility
- SQLite Feasibility Diagnostics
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
- Native Backup Bridge
- Cryptographic Bridge Calls
- Native File Bridge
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
4. `AppButton()` - 42 edges
5. `AppIcon()` - 34 edges
6. `validateMeetingDraft()` - 33 edges
7. `useTimerSession()` - 32 edges
8. `react-native-safe-area-context` - 27 edges
9. `MeetingDraft` - 27 edges
10. `meetingWeek()` - 23 edges

## Surprising Connections (you probably didn't know these)
- `ThemedApplication()` --calls--> `useAppTheme()`  [EXTRACTED]
  App.tsx → src/frontend/context/AppearanceContext.tsx
- `ThemedApplication()` --calls--> `AppUpdateProvider()`  [EXTRACTED]
  App.tsx → src/frontend/context/AppUpdateContext.tsx
- `parse()` --calls--> `buildWorkbookCandidates()`  [EXTRACTED]
  tests/workbookParser.test.ts → src/backend/domain/imports/workbookParser.ts
- `document()` --calls--> `emptySyncDocument()`  [EXTRACTED]
  tests/legacySyncFormat.test.ts → src/backend/domain/legacy/syncCodec.ts
- `fixture()` --calls--> `createAppResetService()`  [EXTRACTED]
  tests/appReset.test.ts → src/backend/services/appResetService.ts

## Import Cycles
- None detected.

## Communities (92 total, 27 thin omitted)

### Community 0 - "Timer State and Recovery"
Cohesion: 0.06
Nodes (70): timerCheckpointRepository, checkpoint(), createTimer(), elapsed(), formatTime(), isCheckpoint(), MAX_TIMER_DURATION_MS, next() (+62 more)

### Community 1 - "Congregation Schedule Persistence"
Cohesion: 0.06
Nodes (50): AppDatabaseError, assignIds(), claim(), corrupt(), decodeHeader(), localMeetingRepository, MeetingRow, MeetingStorageError (+42 more)

### Community 2 - "Fullscreen Preferences and Contrast"
Cohesion: 0.08
Nodes (39): fullscreenTimerRepository, DEFAULT_FULLSCREEN_TIMER, FULLSCREEN_TIMER_DISPLAYS, FULLSCREEN_TIMER_SIZES, FullscreenTimerDisplay, FullscreenTimerPreferences, FullscreenTimerSize, isFullscreenTimerPreferences() (+31 more)

### Community 3 - "Timer Presentation and Controls"
Cohesion: 0.14
Nodes (34): timerEn, timerPresentationEn, countdownColors, fullscreenPresentation, timerColors, timerLayout, timerPresentation, FullscreenTimerFace() (+26 more)

### Community 4 - "Workbook Parsing and Validation"
Cohesion: 0.11
Nodes (35): blockingWarnings, planOnlineWorkbook(), prepareWorkbookCandidate(), withDuration(), WorkbookWeek, WorkbookWeekResult, PdfProgramPlan, planPdfPrograms() (+27 more)

### Community 5 - "Meeting Week Navigation"
Cohesion: 0.11
Nodes (27): @js-temporal/polyfill, MeetingType, isCalendarDate(), meetingWeek(), MeetingSummary, meetingProgramsEn, MeetingDateDialog(), MeetingWeekPicker() (+19 more)

### Community 6 - "Shared Actions and Screens"
Cohesion: 0.13
Nodes (27): isTimerColor(), hero, homeTheme, diagnosticsEn, AppButton(), Props, AppCard(), AppScreen() (+19 more)

### Community 7 - "Architecture Decisions and History"
Cohesion: 0.06
Nodes (25): ADR 0001: Accepted timer operation; hardware owner-reported, ADR 0002: Authorized local Phase 0 feasibility prototype, ADR 0003: React Navigation migration applied; runtime pending, ADR 0004: Historical read-only LAN copies, superseded by retirement, ADR 0005: Historical Phase 6 trusted publishing, superseded by retirement, ADR 0006: Retirement complete, owner verification reported 2026-11-26, Approved device-local System/Light/Dark appearance foundation, Design guidelines: proposed baseline with dated approved updates (+17 more)

### Community 8 - "Backup Encoding and Diagnostics"
Cohesion: 0.11
Nodes (22): checksum(), expectRejection(), requireCondition(), runBackupChecks(), createMeetingRepository(), BACKUP_TABLES, BackupArchive, BackupFailure (+14 more)

### Community 9 - "Local PDF Import Flow"
Cohesion: 0.12
Nodes (19): MAX_WORKBOOK_BYTES, WorkbookFile, WorkbookFileResult, WorkbookFileService, WorkbookTextResult, WorkbookTextService, workbookFileService, NativeExtractor (+11 more)

### Community 10 - "Profile Fields and Icons"
Cohesion: 0.17
Nodes (24): PROFILE_TEXT, AppIcon(), AppIconName, icons, AppInput(), MeetingScheduleFields(), scheduleLabel(), Model (+16 more)

### Community 11 - "Product Contracts and Releases"
Cohesion: 0.09
Nodes (31): App logo implementation context, App reset surface contract, Fullscreen Quiet Focus surface contract, Reference onboarding surface contract, Congregation profile surface contract, Quiet Focus design system, Quiet Focus reference-based visual identity, AI general communication reference (+23 more)

### Community 12 - "Legacy Schedule Compatibility"
Cohesion: 0.08
Nodes (25): MeetingDutyKey, exact(), parseSharedSchedule(), record(), SHARED_SCHEDULE_LIMITS, SharedDuty, SharedMeeting, SharedSchedule (+17 more)

### Community 13 - "Runtime and Theme Dependencies"
Cohesion: 0.20
Nodes (16): react, react-native, react-native-safe-area-context, appearancePalettes, startupEn, colors, dimensions, spacing (+8 more)

### Community 14 - "Legacy Record Compatibility"
Cohesion: 0.12
Nodes (24): corruptPublisher(), decodeDutyForBackup(), decodePublisherRecord(), DutyError, DutyRow, failDuty(), PublisherRow, PublisherStorageError (+16 more)

### Community 15 - "WOL Website Import"
Cohesion: 0.14
Nodes (20): ArticleBlock, articleBlocks(), currentWolWeek(), libraries, source(), wolArticleUrl(), WolProgramRequest, wolText() (+12 more)

### Community 16 - "Legacy Sync Format Validation"
Cohesion: 0.24
Nodes (23): isDeviceFingerprint(), canonicalSync(), emptySyncDocument(), exact(), integer(), isSyncId(), parseSyncDataset(), claim() (+15 more)

### Community 17 - "Meeting Editor Components"
Cohesion: 0.13
Nodes (14): MEETING_LIMITS, MEETING_PLANNING_EN, AppToggleRow(), Props, MeetingChoicesProps, MeetingField(), MeetingFieldProps, LANGUAGES (+6 more)

### Community 18 - "Runtime Package Dependencies"
Cohesion: 0.10
Nodes (21): dependencies, expo-dev-client@~58.0.21, expo-document-picker@~58.0.5, expo-keep-awake@~58.0.4, expo-sqlite@~58.0.18, expo-status-bar@~58.0.5, expo-system-ui@~58.0.7, @js-temporal/polyfill@0.5.1 (+13 more)

### Community 19 - "Meeting Editing Services"
Cohesion: 0.15
Nodes (15): WorkbookSource, MeetingDraft, MeetingPartKind, MeetingResult, createMeetingService(), MeetingRepository, MeetingTarget, SavedMeeting (+7 more)

### Community 20 - "Meeting Agenda Presentation"
Cohesion: 0.17
Nodes (15): AppearancePreference, AppPalette, names, palettes, SectionColors, sectionColors(), sectionTone(), Tone (+7 more)

### Community 21 - "Application Provider Composition"
Cohesion: 0.15
Nodes (9): App(), ThemedApplication(), AppearanceProvider(), AppResetProvider(), FullscreenTimerProvider(), OnboardingProvider(), ProfileProvider(), AppNavigator() (+1 more)

### Community 22 - "Legacy Backup Restoration"
Cohesion: 0.21
Nodes (17): backupRepository, checkMigrations(), createBackupRepository(), invalid(), migrationRows(), quote(), readTables(), replaceRows() (+9 more)

### Community 23 - "Screen Navigation and Routes"
Cohesion: 0.16
Nodes (11): @react-navigation/native-stack@^7.21.1, @react-navigation/native-stack, appearanceEn, backupChecksEn, MainSection, nativewindPreviewEn, SectionAction, Root (+3 more)

### Community 24 - "SQLite Schema and Migrations"
Cohesion: 0.15
Nodes (11): expo-sqlite, MEETING_SQL, MIGRATIONS, PROFILE_SQL, PUBLISHER_SQL, ASSIGNMENT_SQL, MEETING_DUTY_SQL, TECHNICAL_ASSIGNMENT_SQL (+3 more)

### Community 25 - "Onboarding State Persistence"
Cohesion: 0.13
Nodes (8): onboardingRepository, createOnboardingService(), OnboardingRepository, OnboardingService, onboardingService, OnboardingContext, State, Value

### Community 26 - "Development Package Dependencies"
Cohesion: 0.15
Nodes (17): devDependencies, babel-preset-expo@~58.0.0, tailwindcss@3.4.17, tsx@^4.23.15, @types/node@^26.6.6, @types/react@~19.3.0, typescript@~6.0.3, main (+9 more)

### Community 27 - "Release Lookup and Persistence"
Cohesion: 0.22
Nodes (10): getAppDatabase(), readLastUpdateAttempt(), writeLastUpdateAttempt(), fetchLatestAppRelease(), createAppUpdateService(), isNewerVersion(), releaseResult(), versionParts() (+2 more)

### Community 28 - "Onboarding Screens and Artwork"
Cohesion: 0.24
Nodes (12): onboardingTheme, onboardingEn, OnboardingMark(), OnboardingWaves(), ProgramPreview(), styles, TimerPreview(), useOnboarding() (+4 more)

### Community 29 - "Settings Navigation and Rows"
Cohesion: 0.19
Nodes (13): appResetEn, settingsEn, Action, groups, Props, rowIcons, SettingsGroup(), SettingsRow() (+5 more)

### Community 30 - "Owner Diagnostics Screens"
Cohesion: 0.26
Nodes (8): DiagnosticResult, RunBackupChecks, RunSqliteChecks, BackupChecksView(), useBackupChecks(), useSqliteChecks(), BackupChecksScreen(), DiagnosticsScreen()

### Community 32 - "Meeting Draft Editing"
Cohesion: 0.23
Nodes (15): moveItem(), toDraft(), useMeetingEditor(), addPart(), addSection(), edit(), movePart(), moveSection() (+7 more)

### Community 35 - "Watchtower Study Parsing"
Cohesion: 0.24
Nodes (10): buildWatchtowerCandidates(), clean(), compact(), dateHeaders(), readTitle(), singleSong(), songNumbers(), WatchtowerCandidate (+2 more)

### Community 36 - "Weekend Program Validation"
Cohesion: 0.41
Nodes (10): buildWeekendProgram(), readWorkbookSource(), failure(), isRecord(), validateDraftId(), validateMeetingDraft(), validatePart(), validateSection() (+2 more)

### Community 37 - "Backup Screens and Actions"
Cohesion: 0.24
Nodes (11): backupService, backupEn, BackupsView(), Props, useBackups(), exportBackup(), perform(), previewBackup() (+3 more)

### Community 40 - "Appearance Preferences and Storage"
Cohesion: 0.21
Nodes (7): appearanceRepository, APPEARANCE_OPTIONS, AppearanceRepository, AppearanceResult, AppearanceService, createAppearanceService(), appearanceService

### Community 41 - "Navigation Route Contracts"
Cohesion: 0.23
Nodes (10): @react-navigation/native, MeetingChoices(), MeetingEditorView(), ReactNavigation, RootParamList, RootStackParamList, TimerProgramRequest, ImportEditor() (+2 more)

### Community 42 - "Update UI and State"
Cohesion: 0.18
Nodes (7): AppUpdateService, UpdateResult, appUpdateEn, UpdateDownloadPhase, AppUpdateContext, AppUpdateProvider(), AvailableUpdate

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
Cohesion: 0.33
Nodes (7): checkMeetingOverlap(), interval(), MeetingSchedule, OverlapResult, isTimezone(), first, second

### Community 48 - "Meeting Date Formatting"
Cohesion: 0.50
Nodes (6): homeEn, formatCalendarDate(), formatCompactMeetingWeek(), formatMeetingWeek(), formatPickerMeetingWeek(), formatProgramDuration()

### Community 49 - "Expo Build Configuration"
Cohesion: 0.25
Nodes (5): config, expo@58.0.26, { withAppBuildGradle }, { withAppBuildGradle, withProjectBuildGradle }, expo

### Community 50 - "Home Dashboard Navigation"
Cohesion: 0.43
Nodes (4): en, useHomeDashboard(), TABS, HomeScreen()

### Community 51 - "Design Tokens and Accessibility"
Cohesion: 0.38
Nodes (7): Design token and component system, UI Designer skill definition, WCAG AA accessibility, UX Architect skill definition, ThemeManager example and light/dark/system theming, UI Designer Claude agent definition, UX Architect Claude agent definition

### Community 52 - "SQLite Feasibility Diagnostics"
Cohesion: 0.38
Nodes (3): expectFailure(), requireCondition(), runSqliteDiagnostics()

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

### Community 74 - "Meeting Hall Illustration"
Cohesion: 0.67
Nodes (3): Central double-door entrance, large windows and pitched roof, Teal illustration of a single-story gabled building, Pale teal architecture, rounded shrubs and soft glow against dark background

## Knowledge Gaps
- **43 isolated node(s):** `expo/tsconfig.base`, `Brand Guardian skill definition`, `Image Prompt Engineer skill definition`, `Inclusive Visuals Specialist skill definition`, `UX Researcher skill definition` (+38 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 340 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Exploration prompts, not recommendations to refactor from cohesion scores alone:_

- **Why does `useMeetingEditor()` connect `Meeting Draft Editing` to `Weekend Program Validation`, `Meeting Week Navigation`, `Navigation Route Contracts`, `Meeting Editor Components`, `Meeting Editing Services`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Timer State and Recovery` be split into smaller, more focused modules?**
  _Cohesion score 0.0595959595959596 - nodes in this community are weakly interconnected._
- **Should `Fullscreen Preferences and Contrast` be split into smaller, more focused modules?**
  _Cohesion score 0.07541478129713423 - nodes in this community are weakly interconnected._

## Graph Integrity Limits

GRAPH HEALTH WARNING: 33 dangling-endpoint edges; 2 self-loop edges; 111 collapsed undirected relationships. The graph may be incomplete; these are extraction diagnostics, not proof of app defects. Full diagnostic details are in .graphify_health.txt.


## Working Tree and Benchmark

Generated graphify-out/ artifacts were written into this repository working tree. Unless already ignored they appear in git status; choose which outputs to share or add graphify-out/ to .gitignore. No ignore rules were changed.

Graphify retrieval-size benchmark (estimate, not measured billing or answer-quality proof): baseline 67,600 words / approximately 90,133 tokens; average query approximately 1,256 tokens; 71.8x estimated reduction. Detection counted a broader 171,521-word corpus. Actual host/subagent token usage and cost are unavailable.
