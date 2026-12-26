# MVP completion record

Status, 2026-11-13: the local-first implementation is merged in PRs #54 and #55.
The signed Expo SDK 58 Android preview passes all nine offline flows and enlarged
text checks. Final iOS runtime verification and physical Android acceptance remain
open. The October SDK 57 artifacts and results below are historical evidence.

Scope comes from the user's MVP request, `CONTEXT.md`, accepted ADRs, the 18 frames
in `design/Truecount-claude.fig`, and platform issue
[#13](https://github.com/0xRowdy/true-count-claude/issues/13). Existing branding is
Tableside; the repository and bundle identifiers retain True Count.

ADR-0003 establishes a local-first MVP. Accounts, payment processing, community
publication and network multiplayer need a separate product decision. Their design
screens must identify previews, examples and simulations clearly. This does not
exclude working local strategy editing, all five games, training, history or backup.

## Design coverage

The design moved from Pencil (`.pen`) to OpenPencil (`.fig`) on 2026-12-26; frame IDs here are
the `.fig` node IDs.

| Frame                               | Implemented surface                 | Behavioral proof                        |
| ----------------------------------- | ----------------------------------- | --------------------------------------- |
| `1:3` Design System                 | `/design-system`                    | `design-system`                         |
| `1:336` Landing                     | `/`                                 | `landing`, `links`                      |
| `1:536` Onboarding                  | `/onboarding`                       | `onboarding`                            |
| `1:638` Lobby                       | `/lobby`                            | `lobby`                                 |
| `1:847` Blackjack betting           | `/play`                             | `play-round`                            |
| `1:896` Blackjack mistake           | `/play`                             | `blackjack-coach`                       |
| `1:934` Blackjack result            | `/play`                             | `play-round`, `no-hole-card`            |
| `1:996` Blackjack payout            | `/play`                             | `play-round`, `early-surrender`         |
| `1:1058` Roulette                   | `/games/roulette`                   | `game-roulette`                         |
| `1:1243` Craps                      | `/games/craps`                      | `game-craps`                            |
| `1:1332` Video Poker                | `/games/video-poker`                | `game-video-poker`                      |
| `1:1417` Baccarat                   | `/games/baccarat`                   | `game-baccarat`                         |
| `1:1604` Progress                   | `/progress`                         | `progress`                              |
| `1:1898` Blackjack strategy builder | `/strategies/blackjack`             | `strategies`, `strategy-handoff`        |
| `1:2483` Multiplayer presentation   | `/live/craps`, explicitly simulated | `live-craps`                            |
| `1:2753` Pricing                    | `/pricing`, explicitly a preview    | `pricing`                               |
| `1:2881` Craps strategy builder     | `/strategies/craps`                 | `strategy-craps`, `strategy-handoff`    |
| `1:3142` Roulette strategy builder  | `/strategies/roulette`              | `strategy-roulette`, `strategy-handoff` |

Flow names refer to `.agents/skills/verify-true-count/flows/<name>.mjs`.
Rendered screenshots and `result.json` files are under `.verify/evidence/`.
A route or passing unit test alone does not establish visual or behavioral completion.

## Product invariants

| Requirement                          | Implementation and authoritative checks                                                                                                                                                                                |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No second training paywall           | All drills, history and builders work locally. Landing and pricing flows must show free scope and preview disclosures.                                                                                                 |
| Explanation for every wrong verdict  | Drill/explanation tests and `drills`, `true-count-drill`, `blackjack-coach`; verify the reason and chart/EV where applicable.                                                                                          |
| Feedback while cards remain visible  | `blackjack-coach`, `drills`; screenshots show both the hand and feedback.                                                                                                                                              |
| Auditable strategy                   | Rule chart UI; independently captured chart fixtures with provenance in `src/engine/fixtures/README.md`; cell-by-cell comparisons across every generated family. Split context has separate legal-action and EV tests. |
| Verifiable shoe                      | Seeded composition/conservation and full-shoe balanced-count tests; `rules-integrity`; export/replay tests. Cut-card RC is not required to be zero.                                                                    |
| Recover from zero bankroll           | `recovery-report` depletes all five bankrolls, resets each through its visible button, preserves history and starts another round. Nonblackjack balances also survive reload.                                          |
| Buttons and every legal action       | Engine legality tests and actual table controls; insurance, early surrender, no-peek and split/double regressions.                                                                                                     |
| Offline-first, no login              | Production cache installation, offline grading/reload/routes, and safe update/failure behavior in `offline` and `offline-updates`. Native bundles must run without Metro.                                              |
| Zero ads                             | No advertising SDK or ad UI in source/dependencies.                                                                                                                                                                    |
| In-app bug reporting with hand state | `recovery-report` opens the report during a real blackjack hand, verifies exact cards, seed and actions with reconstruction/replay flags, and compares the downloaded report byte for byte.                            |

EV values are estimates based on remaining composition. The UI describes the
solver's replacement-draw and split-continuation approximations. Reference-chart
correctness is checked independently of this solver.

## Persistence and resilience

Session backup includes blackjack Play and Drill sessions. It does not promise to
back up settings, strategy drafts or other-game progress. `session-backup` covers
export, merge restore, reload, duplicate preservation, malformed input, nested
corruption and storage-read recovery. Repository tests cover partial storage failure
and retries. Persisted replay uses saved snapshots/outcomes for compatibility.

Custom roulette progressions have separate win/loss rules, persist with drafts,
appear in Compare, and drive seeded session simulation. Engine tests cover push
behavior, minimum stakes and table caps. `strategy-roulette` exercises editing,
reload and simulation through the UI.

## Competitor review

[CQ Nexus functionality](research/cqnexus-functionality.md) separates exercised
flows, visible controls, first-party advertised capabilities and roadmap items.
Evidence is in `.verify/competitor/`. The October review supersedes September
product-availability and pricing claims, while retaining the older review sample as
historical research. The report includes completed Roulette, Craps, Video Poker,
Baccarat and Pachinko rounds, Blackjack training controls, trackers and goals. Paid,
social and untested workflows are identified explicitly.

## Native follow-up, 2026-11-13

Current source uses Expo 58.0.17 and React Native 0.88.0. Its first local Android
build failed because the automatically resolved Reanimated 4.6.0 supports React
Native only through 0.87. Direct pins to the installed Expo SDK's recommended
Reanimated 4.7.1 and Worklets 0.13.0 corrected that failure. No other package
versions changed. The fresh x86_64 standalone release then built successfully.
All 3,087 unit tests, typecheck and lint pass with these dependencies.

At Android system `font_scale=2.0`, native screenshots reproduced truncated Craps
action labels and a Baccarat road legend extending beyond the screen. The fix
allows labels and their containers to wrap and grow while retaining the design's
existing scaling caps. The complete Baccarat commission rule now wraps too.
The focused native flow opens the bet editor and switches between both road views.
OCR of the rendered screenshots fails on the original labels and passes on the
corrected labels; accessible names alone would not detect these defects.

![Craps action labels before and after at Android text scale 2.0](evidence/native-large-text-craps.png)

![Baccarat rules and road legend before and after at Android text scale 2.0](evidence/native-large-text-baccarat.png)

The previous native suite also failed its `Play free` startup assertion on the
current app. The updated suite starts through onboarding, and its dedicated
onboarding flow checks a returning cold launch into the named Lobby without
forcing a route through a deep link. Footer notices remain covered by the web
landing flow; the native notices flow verifies the hypothetical pricing copy.

The first SDK 58 iOS run exposed an onboarding scroll offset retained between
questions. It placed the name field behind the fixed header, so the test never
entered a name. Remounting the ScrollView for each step resets that offset while
preserving the profile and form state. A stronger Android check then showed the
keyboard hiding the focused field despite successful input and persistence.
Android now resizes around the keyboard and scrolls the field above it. Native
screenshots must show the typed name while the keyboard remains open; an
accessibility-tree assertion alone can pass while the keyboard covers the field.
The corrected Android screenshot shows the full typed name above the keyboard;
the same flow verifies it in the Lobby immediately and after a cold relaunch.
The subsequent iOS run passed eight of nine flows. Its onboarding log showed the
name field visible at y=606 before Maestro's centering gesture scrolled it to
y=101, behind the header. The flow now leaves an already visible name field in
place and captures it before tapping. This was a test-scroll failure after the
step-reset correction, not evidence of profile data loss.

Large-text follow-up also corrects fixed-height actions across all five games,
wrapping Video Poker paytable names and keeping card glyphs within the card's
fixed geometry. HOLD/HELD uses the existing control scale cap. At enlarged text
sizes the blackjack bankroll tip uses a full-width row below the felt. These are
targeted checks, not a claim that every screen supports every maximum text size.
For example, the redundant Video Poker coin captions still ellipsize while their
numeric counts remain visible.

Evidence is under `.verify/native/accessibility-20261113/`: the initial build
failure, compatible baseline build, stale-start failure, baseline and corrected
screenshots, and source hashes. All nine Android flows passed offline in 5 minutes
9 seconds on the first corrected bundle, including cold-start destinations and
Android back navigation. All 29 browser flows passed with zero console errors;
five focused flows passed again after the card glyph and keyboard-wrapper changes.
That earlier local Android APK passes six focused default-size flows in 4 minutes 26 seconds,
the enlarged-text flow in 1 minute 22 seconds, and revised onboarding in 31 seconds,
all offline. Default and enlarged screenshots pass all ten OCR checks. Visual
inspection confirms contained card glyphs, the full bankroll tip and the typed name
above the keyboard. `final-source.json` records that local APK's hash and source provenance;
`final-combined-default`, `final-combined-large` and `final-combined-onboarding`
contain that run's evidence. The other two flows, backup and cold links, passed
on its preceding bundle; this is not a claim that all nine ran on that local APK.

The fresh iOS SDK 58 base build is `5ae33010-8d46-4c0f-a5a3-469097e684cb`.
The [inset verification run](https://expo.dev/accounts/mmgjlegacy/projects/true-count/workflows/01a1d580-966c-7a8d-baf9-7a2ec1da6e50)
passed all nine default-size flows in 11 minutes 15 seconds on source `0400005`.
Its backup screenshot confirms the full footer above the floating tab bar after
enabling automatic content insets on pushed pages.

![Statistics backup footer before and after the iOS inset fix](evidence/native-ios-backup-insets.png)

The same run failed the largest Dynamic Type pass while trying to center Video
Poker's Speed button. The screenshot and hierarchy show the entire control visible
at the bottom of the page. That scroll now stops when the control is visible.
Visual inspection also found a separate product defect: the two-column paytable
left too little width for hand names, breaking Royal Flush into individual letters.
The paytable now uses one full-width column above the control text-scale threshold.
Roulette's fixed felt cells and history controls now apply the existing text-scale
caps; their formerly uncapped labels overflowed at the largest iOS setting.

Source `a639034` passes all 29 browser flows without console errors, 3,087 unit
tests and static checks. Its [iOS run](https://expo.dev/accounts/mmgjlegacy/projects/true-count/workflows/01a1d59a-1dbb-766d-a7e8-f7295bd73ae2)
passed all nine default-size flows in 9 minutes 56 seconds and the largest Dynamic
Type flow in 2 minutes 9 seconds. Visual inspection confirms readable paytable
names, contained card glyphs, HOLD/HELD, Speed and the full bankroll tip.

![Video Poker paytable before and after at the largest iOS text size](evidence/native-ios-paytable.png)

The same visual review found two remaining control-area overflows: Roulette's bet
summary occupied most of the viewport, and Blackjack's history strip extended
beyond its fixed row. Source `0b7c57c` applies the existing control text-scale cap
to these labels. Its affected browser flows and static checks pass. The [focused iOS run](https://expo.dev/accounts/mmgjlegacy/projects/true-count/workflows/01a1d5ac-2284-7c3e-9e94-3087511e6d6a)
repacked build `8f0d1033-6b02-4f2c-9bad-0555354f421a` successfully, but its simulator
job could not start because the Expo account reached its free 60-minute allowance.
That allowance resets December 1, 2026. A GitHub macOS fallback is prepared locally
but remains unpublished because the GitHub login lacks the `workflow` scope.
The full nine-flow result above belongs to `a639034`; the later label changes
remain unverified on iOS.

A fresh signed Android base build `8035789e-9848-40d2-ab43-a2e9de0fe23c` is complete.
Its signed repack `4d41d665-85bb-4312-a606-252224b3ac56`, from source `0b7c57c`,
passed all nine default-size flows offline in 6 minutes 1 second and the enlarged
text flow in 1 minute 12 seconds. The installed APK matches the downloaded artifact
with SHA256 `79707da6b2cd77ac0eb070731114f5a54b1bdab185a76c73f2484e3f010a0c13`.
Its signer matches the base, all four Android ABIs are present, and the app is not
debuggable. Screenshots show the name above the keyboard and contained summaries.

Visual review found a further Roulette defect despite the passing flows: `BLACK`
wrapped its final letter and the rotated dozen labels were ellipsized. Commit
`9935c78` fits outside labels to one line and measures each dozen label along the
cell's long edge before rotation. A local debug-signed emulator build passes the
focused flow at default and enlarged text sizes. Screenshot OCR confirms complete
`BLACK`, `2nd 12` and `3rd 12` labels. The new dozen-label check fails on the earlier
signed screenshot and passes on the corrected screenshot. The Roulette browser
flow and static checks pass too.

Full CI on `3f4de88`, whose runtime source matches `24790aa`, passes all 3,087 unit
tests in 90 files, typecheck, lint, formatting, the web build and all 29 browser
flows. Downloaded browser results contain zero console errors; the retained report
is `browser-ci-roulette-label-results.json`.

![Roulette outside labels before and after at Android text scale 2.0](evidence/native-large-text-roulette.png)

Fresh Android and iOS repacks use immutable source `24790aa`, which includes the
label fix and an option to skip the quota-blocked iOS simulator job. The
[iOS build-only workflow](https://expo.dev/accounts/mmgjlegacy/projects/true-count/workflows/01a1d5df-9613-7619-b552-1c2596249e8b)
produced app `aac89f30-9d59-4532-8079-372a6abec401` successfully. The downloaded
archive has SHA256 `ad52a7ca58cecd6aab2666e871ebee96ef8bd353497015ba319e3a5f1615632c`,
contains both x86_64 and arm64 simulator code, and requires iOS 16.4 or later.
The prepared GitHub fallback now pins that artifact and source, but remains
unpublished and unrun.

The [Android workflow](https://expo.dev/accounts/mmgjlegacy/projects/true-count/workflows/01a1d5df-d015-7272-86f5-3f7785824e27)
produced signed APK `e7c5871b-8391-4a13-834f-6979fe3b383f` from the same `24790aa`
source. All nine default-size flows passed offline in 5 minutes 57 seconds; the
enlarged-text flow passed in 1 minute 12 seconds. All 12 screenshot OCR checks pass
at both sizes. Separate pixel assertions reject the preceding APK's broken `BLACK`
and dozen labels and pass on this APK. Visual review confirms complete Roulette
labels and summaries, readable paytable names, contained card glyphs, HOLD/HELD,
Speed and the blackjack history and bankroll tip. The before/after Roulette image
above now uses these two signed builds at the same Android text scale.

The downloaded and installed APKs have SHA256
`ef03088747a14c180a01312d05abdbe975c11b872d2938e51d1751c77c46b0ed`.
APK v2/v3 signatures verify with the existing signing certificate, all four Android
ABIs are included, and the app is not debuggable. The emulator ran in airplane mode
with Wi-Fi and mobile data disabled. All 391 recorded source, configuration and
flow hashes match the immutable build commit and current runtime sources.

Source snapshots and results are under
`ios-large-text-*`, `ios-summary-*`, `ios-roulette-*`,
`eas-android-preview/`, `roulette-outside-labels/` and `eas-android-roulette-labels/`
in the evidence directory above. These Android results do not verify the final iOS
runtime, which still requires the pending GitHub workflow permission or restored
Expo simulator capacity.
Physical Android acceptance remains open; simulator evidence does not replace it.

## Platform gates recorded on 2026-10-22

These results describe the PR #54 source and SDK 57 binaries. They predate the
SDK 58 dependency versions and PR #55's native startup/navigation changes. The
remote artifacts expired on November 5; retained local copies remain historical
evidence. Fresh native builds must use the current dependency graph.

| Gate                                             | Current evidence                                                                                                                                                                                                        |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typecheck, lint, formatting, all unit tests      | Review fixes pass all 3,087 tests in 90 files, typecheck, lint and formatting. `git diff --check` is clean.                                                                                                             |
| Fresh web export and complete browser suite      | All 29 flows pass in CI on review-fix commit `1cf316d`, including the footer, pricing and accessible Roulette rule regressions.                                                                                         |
| iOS and Android JS exports                       | Earlier exports passed; these do not prove native build/runtime behavior.                                                                                                                                               |
| EAS account and project                          | Authenticated as `mmgjlegacy`, linked project `15b42160-932f-4c21-bfd0-b6a539d7cf94`.                                                                                                                                   |
| Installable Android APK                          | Review-corrected build `f9c771f5-7ecb-4e85-8dd9-7671094a561c` passes all seven native flows offline in 293 seconds. Valid APK v2/v3 signature with the existing signer.                                                 |
| iOS simulator binary and automated runtime check | Review-corrected build `a44d17be-353e-4846-a25e-286726306488` passes all seven native flows in 510 seconds. Successful runtime workflow: `01a163e5-da63-7750-9761-95dc7cd8c77a`. Screenshots inspected.                 |
| Physical iOS                                     | User confirmed Expo Go launch, backup creation, drill persistence after reopening, and the corrected Statistics layout.                                                                                                 |
| Android emulator                                 | Latest signed APK passes with Wi-Fi and mobile data disabled: drill/backup/restart, blackjack settlement, onboarding, other games, eight trainer headers, Lobby/Progress cards, footer notices and pricing disclosures. |
| Physical Android                                 | User has no Android device. Emulator evidence does not satisfy physical acceptance in #13.                                                                                                                              |

During the 2026-10-22 physical iPhone check, the LAN QR timed out; the user reached
the app using the Tailscale address and confirmed that Create backup displayed
“Backup ready”. After reopening Expo Go, the user explicitly confirmed that History
still showed the completed drill. This passes the focused launch, drill, backup,
and restart-persistence smoke test on a physical iPhone. The phone's chart values
have not been compared with its saved records. Statistics is reached through
Drills → Your record → Statistics; the backup controls are at the bottom of that
screen. Physical Android acceptance remains open.

The native workflows are `.eas/workflows/native-smoke.yml` and
`.eas/workflows/native-repack.yml`. The October suite contained seven
`.maestro/native-*.yml` files. The game flow covers Roulette and Baccarat results, a seeded Video Poker
deal/hint/draw/collection, and a Craps come-out roll establishing the point. The
broader browser suite covers additional behavior. Release instructions live in
[releasing.md](releasing.md).

Native runtime testing found platform-specific defects that browser tests cannot
catch. Rendering text before bundled fonts loaded clipped labels and paragraphs;
native startup now waits for readiness, with an error fallback. Baccarat and Video
Poker treated React Native's `window` as a browser and called missing event methods;
those listeners now require the web platform. Video Poker receives its replay seed
from Expo Router on both native and web, instead of reading a browser URL.
Native safe areas protect content from system bars. Nine SVG background components
now use unpadded absolute wrappers, fixing truncated gradients inside padded native
parents. Before/after screenshots confirm the corrected landing, Baccarat and Video
Poker backgrounds.
Standalone iOS testing also exposed an Expo Handoff configuration alert caused by
rendering browser page metadata through native `Head`. The root now renders `Head`
only on web. This was invisible in Expo Go, which does not enable the native module.

The October 22 EAS artifacts listed above superseded the October 21 builds, base builds and the local
debug-signed x86_64 APK for that source revision. They must not be used to verify
or distribute the current SDK 58 source. Physical iPhone distribution outside
Expo Go requires a separately signed build; the verified iOS artifact targets the simulator.
(Since 2026-11-15 an ad hoc `preview` build covers physical iPhones; see `releasing.md`.)
The original source manifest records the 395 file hashes used for the local APK
and first repacks. `release-source-manifest.json` preserves a separate 395-file
snapshot for the final Head correction and iOS confirmation handling; all of those
hashes matched the worktree before the corrected repacks were submitted.

## Layout follow-up, 2026-10-22

A physical iPhone screenshot exposed text compressed into a narrow column on
Statistics. Android Expo Go reproduced it at the default text size: the title
occupied 178 of 1,080 screen pixels. The mobile browser did not reproduce it.
Trainer headers now stack their actions below the title on narrow screens. The
corrected native title occupies 996 pixels, and the user confirmed the iPhone fix.

Visual inspection also found five Lobby game cards and four Progress statistic
cards squeezed into single rows. Minimum card widths now enforce wrapping. Stat
notes wrap inside their cards. Weekly chart labels retain readable widths in a
horizontal scroller that initially shows the latest week.

The iOS simulator captures show Statistics, Lobby cards, Progress cards and chart labels:

![Corrected native layouts on the iPhone simulator](evidence/ios-layout-complete.png)

The previous smoke checks scrolled past broken headers. New native checks require
header actions in the initial viewport and require cards on separate rows. Both
checks failed on the old Android artifact and pass on the corrected builds. Native
screenshots cover all eight shared headers, the Lobby cards, Progress cards and
week labels. The drill smoke script now centers the keypad digit before tapping
and verifies the entered value; centering Clear could leave the digit under the
fixed navigation header after the layout changed.

- Full browser sweep: `.verify/layout-browser-results.json`, 29 passes, no console
  errors; `/tmp/truecount-layout-final-browser.log`.
- Final chart checks: `/tmp/truecount-layout-chart-web.log`; Progress, trainer
  layout at four widths, and hydration all pass with no console errors.
- Android: `.verify/native/android-layout-complete.xml`, six passes offline;
  screenshots in `.verify/native/android-layout-complete/`.
- iOS: `.verify/native/ios-layout-complete-evidence/`, six passes on iPhone 17 Pro,
  iOS 26.5. `.verify/native/ios-layout-complete-contact.png` collects the corrected
  Statistics, Lobby, Progress, and chart captures.
- Source snapshot: `.verify/native/layout-complete-source-manifest.json`, all 397
  file hashes checked against the worktree. Artifact URLs, expiry, SHA-256 hashes,
  and Android signing certificate: `.verify/native/layout-artifacts.json`.
- Local binaries: `.verify/native/truecount-android-layout.apk` and
  `.verify/native/truecount-ios-layout.tar.gz`. The review artifacts below supersede these builds.

## PR review fixes, 2026-10-22

The review of PR #54 identified seven defects. The follow-up fixes each one:

| Finding                                                            | Corrected behavior and regression evidence                                                                                                                                                                                                    |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maestro installation continued after a checksum mismatch           | Both workflows stop before extracting. Executing their shell blocks with a failed checksum changed the exit code from 0 to 1 and prevented extraction.                                                                                        |
| Documentation implied every Running Count returns to zero          | The glossary and route description restrict that claim to a full Shoe with a balanced Counting System.                                                                                                                                        |
| A cut card at index zero caused repeated pre-round shuffles        | An untouched Shoe receives its first round. Three regressions cover the engine, repeated table preparation, and recorded replay. The previous three-round replay produced 15 errors.                                                          |
| A recovered drill write left backup permanently blocked            | Successful writes clear failures only for the same Session. Five integration tests cover save recovery, unrelated unsaved data, failed undo, history reads and recovery from an initial read failure. Backup still rejects unresolved writes. |
| Footer notices appeared below the phone viewport                   | Privacy, Terms and Accessibility scroll their complete notice into view when tapped. The 390 × 844 browser check and the Android baseline reproduced the defect.                                                                              |
| The pricing timeline promised a real trial and reminders           | Every timeline entry identifies a hypothetical example and says no trial, reminder, purchase or subscription occurs. The pricing flow checks the rendered copy.                                                                               |
| The custom Roulette status hid its rules from assistive technology | The status exposes the rule description instead of replacing it with a fixed accessible label. The strategy flow checks the text and absence of that override.                                                                                |

The footer screenshots show the state immediately after tapping Privacy:

| Before                                                                        | After                                                                     |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Privacy notice below the phone viewport](evidence/footer-notice-before.png) | ![Privacy notice visible after tapping](evidence/footer-notice-after.png) |

- Full unit suite: `/tmp/truecount-review-final-tests.log`, 3,087 tests in 90 files.
  Typecheck, lint, formatting and `git diff --check` pass.
- Browser regressions: landing, pricing and strategy-roulette failed before the
  fixes and passed afterward, with zero console errors. Evidence directories are
  `.verify/evidence/20261022-072407-landing`,
  `.verify/evidence/20261022-072410-pricing` and
  `.verify/evidence/20261022-072411-strategy-roulette`.
- [Source CI](https://github.com/0xRowdy/true-count-claude/actions/runs/39791430869)
  passes unit/static checks, the web build and all 29 browser flows on `1cf316d`.
- Native source snapshot: `.verify/native/review-source-manifest.json`. All 399
  source and verification files match `1cf316d`;
  `.verify/native/review-commit-source-check.json` records that comparison.
- Final local browser sweep: `.verify/review-final-browser-results.json`, all 29
  flows pass with zero console errors on export `fde542431a8d`.
- Workflow checksum regression: `.verify/review-checksum-check.json`.
- Native baseline: `.verify/native/review-baseline-results.xml` and
  `.verify/native/review-baseline-evidence-2/`. The new seventh flow reached the
  Privacy button on the previous signed APK, tapped it, and failed its immediate
  notice visibility assertion. `.maestro/native-notices.yml` now also checks
  Terms, Accessibility and the hypothetical pricing timeline.
- iOS review artifact: build `a44d17be-353e-4846-a25e-286726306488`, seven passing
  flows on iPhone 17 Pro, iOS 26.5. JUnit and screenshots are under
  `.verify/native/review-ios-evidence/Users/expo/workingdir/build/native-evidence/`.
  Each footer capture shows the complete notice and Dismiss control. The pricing
  capture shows all three hypothetical timeline statements.
- Android review artifact: signed build `f9c771f5-7ecb-4e85-8dd9-7671094a561c`,
  all seven flows pass offline in 293 seconds.
  `.verify/native/review-android-results.xml` records zero failures; screenshots
  are in `.verify/native/review-android-evidence/`. APK v2/v3 signatures verify
  with the existing EAS signer.
- Artifact URLs, SHA-256 hashes and runtime evidence are in
  `.verify/native/review-artifacts.json`. The retained binaries are
  `.verify/native/truecount-android-review.apk` and
  `.verify/native/truecount-ios-review.tar.gz`. These supersede the six-flow
  layout artifacts listed in the earlier section.

## Earlier evidence, 2026-10-21

- Unit run: `/tmp/truecount-tests-release.log`, 89 files and 3,079 tests.
- Lint and formatting: `/tmp/truecount-lint-release.log` and
  `/tmp/truecount-format-release.log`.
- Browser sweep: `/tmp/truecount-browser-complete.log` and
  `.verify/final-browser-results.json`, all 28 flows pass with empty console-error
  arrays. Evidence directories run from `20261021-130820-blackjack-coach` through
  `20261021-131121-true-count-drill` under `.verify/evidence/`.
- Recovery and actual hand report: `.verify/evidence/20261021-131053-recovery-report/`.
- After the Head correction: `/tmp/truecount-web-head-check.log` records passing
  hydration, drill and link flows; `.verify/web-head-titles.json` records browser
  titles on load and client navigation. `.verify/web-head-export-equivalence.json`
  confirms all 63 production web files are unchanged from the full browser sweep.
- Local Android release: `.verify/native/truecount-native-complete.apk`,
  SHA256 `a533b53fd4deb1501487ac09360bcba81c5fc509090f6a254e312391009fc7ae`.
  Bundle/source-map and signing evidence are in the matching `-provenance.json`
  and `-signature.txt` files.
- Local offline Android suite: `.verify/native/android-complete-offline-results.xml`,
  four tests, zero failures, 164 seconds. Log and screenshots are in
  `.verify/native/android-complete-offline-test.log` and
  `.verify/native/android-complete-offline-evidence/`.
- Original native source: `.verify/native/final-source-manifest.json`, source-manifest
  SHA256 `574ac4a571af446f432f8208b8bc7d0632f01e08dc3c475dca978ef7d7bf3027`.
- Corrected release source: `.verify/native/release-source-manifest.json`,
  source-manifest SHA256
  `1852ff0bc55fc6ed5fd4f0d987ad36946a21ceb07dd9ce2bfc776f663d1cf714`.
- Final iOS suite: `.verify/native/ios-verification-evidence/Users/expo/workingdir/build/native-evidence/results.xml`,
  four tests, zero failures, 344 seconds. Screenshots are under the sibling
  `2026-10-21_125754/` directory. This is a standalone simulator build, not Expo Go.
- Final signed Android APK: `.verify/native/truecount-android-release.apk`,
  SHA256 `c336d84afacd8bc16db977dc44d981ce8ce3b61e035022e99d631af5b6163217`.
  `.verify/native/android-release-offline-results.xml` records four passing tests
  in 222 seconds; the matching `-test.log` and `-evidence/` hold logs and screenshots.
- Final iOS archive: `.verify/native/truecount-ios-release.tar.gz`, SHA256
  `79db4419e1487110336625877f645c2e1f810f80c6ab84f0605eeb7f9cfd0979`.
- Artifact URLs, sizes and signing certificate: `.verify/native/release-artifacts.json`.
  Final harness hashes: `.verify/native/verification-harness-manifest.json`.
- Android Expo Go: `.verify/native/expo-go-results.xml` and
  `.verify/native/expo-go-play-results.xml`.
- Expo Doctor: `.verify/native/expo-doctor.log`, 21 of 21 checks pass.

Generated artifacts are ignored by Git. App changes, screenshots and runnable
verification flows are committed in PR #54. Internal builds do not imply deployment
or store submission.
