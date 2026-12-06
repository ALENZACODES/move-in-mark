# Move-In Mark

Move-In Mark is a Spectacles Lens prototype for first-time renters. It guides eight move-in checks, records a result beside each fixture, and ends with a summary of recorded issues and Toronto alarm guidance. The current Lens Studio preview demonstrates the interaction using fixture stand-ins placed around the user.

Author: John Khan, Toronto, Ontario.

* Demo video (2:38): https://youtu.be/7Njh2xkWdis
* Devpost entry: https://devpost.com/software/move-in-mark

## For judges: what to look at

| If you have | Look at |
|---|---|
| 1 minute | The video from 0:30 to 1:25: the CO alarm check, Problem, Help and source, Back, No sound, and the red pin that stays on the alarm. All of it is normal clicks in Interactive Preview. |
| 5 minutes | [Assets/Scripts/MoveInMark.ts](Assets/Scripts/MoveInMark.ts), the single component that builds the fixtures, cards, pins and report, then the seven LEAF scenarios in [Assets/Scripts/scenarios/](Assets/Scripts/scenarios/). |
| 10 minutes | [devpost/design-brief.md](devpost/design-brief.md), the plan written with the Devpost Learn skill pack, then [devpost/build-evidence.md](devpost/build-evidence.md), which holds the CLAD and Lens Studio MCP session records, and the latest LEAF log in [devpost/leaf-results-r4.txt](devpost/leaf-results-r4.txt). |

What makes it a glasses Lens and not a phone checklist: each result is pinned to the fixture it belongs to. A failed CO alarm stays marked red on the wall where you found it, the report can send you back to it, and you can change the result in place. Your hands stay free for the actual test.

![One check, start to finish](devpost/gallery/01-flow.png)

### What the video shows live, and what it states

To be clear about the evidence:

* **Live in the video, normal input:** Start checks, the smoke alarm check and its three answers, the CO alarm Problem route through Help and source, Back and No sound, the red pin staying on the CO alarm, a Review issue click on the finished report, and a Start over click.
* **Shown as a caption card, covered by LEAF:** the other six checks, and Couldn't test followed by Edit result. These behaviours are checked by `C6_EdgeCases` and `C7_BackUntestedEditReview`, which passed in the latest run, but a live take of them is not in this cut.
* **Not in the prototype:** real object recognition and testing on physical Spectacles. The fixtures are stand-ins placed at real heights around you.

### Demo timeline

| Time | What you see |
|---|---|
| 0:08 | Start checks, live |
| 0:12 | Check 1 of 8, smoke alarm on the ceiling, and its test instruction |
| 0:21 | Works, Problem or Couldn't test |
| 0:30 | Check 2 of 8, CO alarm on the wall by the door |
| 0:53 | Help and source page for the CO alarm, then Back |
| 1:02 | No sound is chosen and a red mark stays on the fixture |
| 1:25 | Caption cards for the other six checks and for Couldn't test then Edit result |
| 1:40 | The finished report, then a live Review issue click |
| 1:53 | Start over |
| 1:59 | How it was built with the skill pack, CLAD and the Lens Studio MCP |
| 2:09 | LEAF panel recording and the seven passing results |

![Start card](devpost/screens/final-r4/01-start.png)

## Why glasses

On move-in day your hands are busy. You are pressing a smoke alarm test button, running taps, trying locks and opening windows. A phone checklist keeps going back in your pocket and you lose your place. With Move-In Mark the room itself is the checklist. The next thing to check glows, the question appears next to it, and both hands stay free.

## The 8 checks

| # | Check | Where it sits | Question | Problem choices |
|---|---|---|---|---|
| 1 | Smoke alarm | Ceiling, about 2.5 m up | Did the alarm sound? | No sound, Missing, Weak or chirping |
| 2 | CO alarm | Wall by the door, about 1.7 m up | Did the alarm sound? | No sound, Missing, Weak or chirping |
| 3 | Entry door lock | Door, about 1 m up | Does the door latch, lock and unlock? | Doesn't latch, Key sticks, Deadbolt broken |
| 4 | Window | Wall, about 1.2 m up | Does the window open, close and lock without visible damage? | Won't open, Won't lock, Cracked |
| 5 | Kitchen tap | Counter, about 0.9 m up | Do hot and cold water run with good pressure and no leaks? | No hot water, Leaks, Low pressure |
| 6 | Bathroom tap | Counter, about 0.9 m up | Do hot and cold water run with good pressure and no leaks? | No hot water, Leaks, Low pressure |
| 7 | Electrical outlet | Wall, about 0.3 m up | Is the outlet intact and supplying power? | No power, Loose, Scorched |
| 8 | Walls and floors | Low on a wall, about 0.4 m up | Are the walls and floors free of visible damage? | Hole or dent, Stain, Water damage |

![Eight checks at their heights](devpost/gallery/02-heights.png)

## How it works

1. Press **Start checks** on the start card.
2. The current fixture glows with a white ring and a label that says what to test, for example "Smoke alarm · Check 1 of 8" and "Press the test button". Under that, a second line says "Then pinch the marker to record the result."
3. Pinch the glowing fixture once you have tested it. A card asks the question for that fixture, with three answers: **Works**, **Problem**, and **Couldn't test**.
4. **Works** drops a green pin on the fixture and moves you straight to the next check. A small chevron on the floor points to the next fixture when it is out of view. **Problem** shows three choices for that fixture, plus a **Back** button if you opened it by mistake. The two alarms also have a **Help & source** button. That opens a page titled **CO alarm: What to do next** or **Smoke alarm: What to do next**, with a single **Back to problem choices** button. The left aligned body tells tenants to notify the landlord, and to call Toronto 311 for a referral to Toronto Fire Services if required working alarms are not provided. The CO page also says to leave the building and call 911 from outside if a carbon monoxide emergency is suspected, and both pages name their City of Toronto source. Picking a reason drops a red pin and moves on.
5. **Couldn't test** records a separate "not tested" state, drops a distinct pin, and advances. It does not count as a pass or as an invented problem.
6. You can pinch a finished pin to open the recorded result, then **Edit result** or **Keep result**. An edit updates the same pin and the report counts. It does not add a duplicate.
7. After the eighth check the report card shows how many issues were found, how many were marked OK, and how many could not be tested. It names each problem and lists all eight checks. **Review issue** closes the report and takes you back to that fixture, labelled with the recorded problem, so you can pinch it and edit it. **Start over** clears everything.

In the real version the eight fixtures would be the ones in your apartment. In the Lens Studio preview they are stand-ins built from simple primitives, placed in a ring around you at real heights. The smoke alarm is a ceiling puck with a bezel, vent rings, a test button and a small ceiling plate. The CO alarm is a taller wall unit with a dark CO display, a test button and a wall plate, placed on a clear vertical wall by the door. Each has an always-visible nameplate.

## Run it in Lens Studio

1. Install [Lens Studio](https://ar.snap.com/download) 5.25.0 or later on Windows or macOS. No Spectacles are needed.
2. Clone this repository and open `BaseTemplate.esproj` in Lens Studio.
3. In the Preview panel choose the Spectacles device and an indoor preview scene such as Sunlit Room.
4. Use Interactive Preview. Clicking acts as a pinch. Move with W, A, S and D, go down and up with Q and E, and right drag to look around.
5. Leave the **Capture Mode** input on the `MoveInMark` script empty for normal use. The other values (`firstGlow`, `worksCard`, `reasons`, `report`, `demo`) jump to a fixed state for screenshots.

The demo video was recorded with Capture Mode empty, using normal clicks and drags in Interactive Preview.

## How it was built

The Lens was planned with the Devpost Learn skill pack, which produced a design brief with testable done criteria. It was then built in Lens Studio 5.25 through the CLAD plugin and the Lens Studio MCP, on the Spectacles Base Template with the Spectacles Interaction Kit.

CLAD (Closed Loop Agentic Development) supplies Lens Studio-specific agents and skills to the coding assistant. The Lens Studio MCP server provides tools for working with the open project's scene, assets, scripts, Preview and Logger. The repository includes the planning brief, project instructions and seven registered LEAF scenarios that map the brief's acceptance criteria to checks in the preview.

How CLAD and the MCP were used in practice: the build ran as 27 recorded CLAD sessions, about 2,000 agent turns and a little over 6 hours of session time in total, from the first build pass through polish, Round 2 to Round 4 fixes and the demo pass. Each session started from a saved prompt file and ended with a stored summary. The full list, with turns and duration per session, is in section 2 of [devpost/build-evidence.md](devpost/build-evidence.md). A complete per-call MCP log was not stored, so none is claimed here.

## Tests

The project uses LEAF, the Lens Studio test framework, to validate seven registered scenarios covering the main walkthrough, report consistency, restart, Back, Couldn't test, result editing, issue review, and edge cases.

All seven scenarios passed in the latest LEAF panel run on 29 November 2026 at 4:54 PM America/Toronto, using Lens Studio 5.25.0, Spectacles Interactive Preview, and Sunlit Room.

The complete output is saved in [devpost/leaf-results-r4.txt](devpost/leaf-results-r4.txt). The registered scenarios are in Assets/Scripts/scenarios/, with registration in Assets/Scripts/LeafIndex.ts. A short evidence file at [devpost/build-evidence.md](devpost/build-evidence.md) connects the design brief, CLAD and MCP work, and the Lens implementation.

The scenarios validate the implementation in Preview; they do not establish real-world object recognition or performance on physical Spectacles.

| Scenario | What it checks |
|---|---|
| `C1_StartGlowsFirstFixture` | Start hides the start card, shows all eight fixtures at their heights and only the smoke alarm glows with its label. |
| `C2_WorksProblemCardPlacement` | Pinching the smoke alarm shows the Works, Problem and Couldn't test card close to it at a comfortable height. |
| `C3_WorksAdvancesWithin2s` | Works marks the check OK and the CO alarm starts glowing within 2 seconds. |
| `C4_ProblemReasonsAndToronto` | Problem on the CO alarm shows three choices, Back, and the Toronto 311 guidance, and a choice advances to the door lock. |
| `C5_ReportAndStartOver` | After seven Works and one Problem the report reads 7 of 8 OK and names the issue, and Start over returns to the start card. |
| `C6_EdgeCases` | All eight Problem results show a count of 8 with every issue reachable, a restart clears the previous run, a rapid double selection records one result, and opening then closing Help records nothing. |
| `C7_BackUntestedEditReview` | Back returns to Works and Problem with no result recorded, Couldn't test stores a distinct not-tested state, Edit result updates the existing record without a duplicate, and Review issue returns to the problem fixture. |

The scenarios live in `Assets/Scripts/scenarios/` and are registered in `Assets/Scripts/LeafIndex.ts`. Run them from the LEAF panel in Lens Studio. The `ZCapture_*` files are screenshot helpers and are not registered as tests.

## Toronto sources

The help pages on the two alarm checks are fixture-specific. Both tell tenants to notify the landlord promptly and to call Toronto 311 for a referral to Toronto Fire Services if required working alarms are not provided. The CO page also says to leave the building and call 911 from outside if a carbon monoxide emergency is suspected. Each page names its City of Toronto source. The report footer keeps a shorter Toronto line. These pages are based on:

* City of Toronto, [Smoke Alarms](https://www.toronto.ca/community-people/public-safety-alerts/safety-tips-prevention/safety-equipment-devices/smoke-alarms/): landlords must keep smoke alarms in operating condition, and a tenant whose landlord does not provide working alarms can call 311 for a referral to Toronto Fire Services.
* City of Toronto, [Carbon Monoxide Alarms](https://www.toronto.ca/community-people/public-safety-alerts/safety-tips-prevention/safety-equipment-devices/carbon-monoxide-alarms/): the same duties and the same 311 referral apply to carbon monoxide alarms.
* Government of Ontario, [Rental home fire safety](https://www.ontario.ca/document/fire-safety-guidebook/rental-home-fire-safety): background on the Ontario Fire Code duties of landlords and tenants.

Move-In Mark is a checklist, not legal advice.

## Screenshots

| Start | Results stay in place | One question | Help and source | Report |
|---|---|---|---|---|
| ![Start](devpost/screens/final-r4/01-start.png) | ![Spatial marks](devpost/screens/final-r4/02-spatial-marks.png) | ![Works, Problem, Couldn't test](devpost/screens/final-r4/03-works-problem.png) | ![Help](devpost/screens/final-r4/04-help-source.png) | ![Report](devpost/screens/final-r4/05-report.png) |
| Smoke housing | Reasons | CO housing |
|---|---|---|
| ![Smoke housing](devpost/screens/final-r4/06-smoke-housing.png) | ![Reasons](devpost/screens/final-r4/07-reasons.png) | ![CO housing](devpost/screens/final-r4/08-co-housing.png) |

## Project layout

* `Assets/Scripts/MoveInMark.ts` builds the fixtures, cards, buttons and report, and runs the flow.
* `Assets/Scripts/scenarios/` holds the LEAF scenarios.
* `Assets/Fonts/` holds Atkinson Hyperlegible, the only typeface used.
* `devpost/` holds the design brief, the build evidence, the LEAF logs, the screenshots, the gallery images and the video plan. `devpost/screens/final-r4/` is the current set. The other folders under `devpost/screens/` are earlier rounds, kept as history.
* `licenses/` holds third party licences.

The visual system uses navy #011F5B for cards and text, with red #990000 only for problems, on a bright foreground so the type stays readable on an additive display.

## Font licence

All text uses [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible) by the Braille Institute of America, used under the SIL Open Font License 1.1. The full licence is in [licenses/AtkinsonHyperlegible-OFL.txt](licenses/AtkinsonHyperlegible-OFL.txt). The font files are not covered by the MIT licence below.

## Licence

The code and design in this repository are released under the [MIT License](LICENSE). Copyright 2026 John Khan.

Lens Studio packages in `Packages/` and plugins in `Plugins/` belong to Snap Inc. and stay under their own terms.
