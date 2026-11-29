# Move-In Mark

Move-In Mark is a Lens for Snap Spectacles that walks a new tenant through eight move-in checks in their own apartment. You look at a fixture, test it with your hands, and pin the result right where it is. At the end you get a short report that shows what works, what failed and what to do next.

Author: John Khan, Toronto, Ontario.

![Start card](devpost/screens/final/final-1-start.png)

## Why glasses

On move-in day your hands are busy. You are pressing a smoke alarm test button, running taps, trying locks and opening windows. A phone checklist keeps going back in your pocket and you lose your place. With Move-In Mark the room itself is the checklist. The next thing to check glows, the question appears next to it, and both hands stay free.

## The 8 checks

| # | Check | Where it sits | Problem choices |
|---|---|---|---|
| 1 | Smoke alarm | Ceiling, about 2.4 m up | No sound, Missing, Weak or chirping |
| 2 | CO alarm | Wall, about 1.5 m up | No sound, Missing, Weak or chirping |
| 3 | Entry door lock | Door, about 1 m up | Doesn't latch, Key sticks, Deadbolt broken |
| 4 | Window | Wall, about 1.2 m up | Won't open, Won't lock, Cracked |
| 5 | Kitchen tap | Counter, about 0.9 m up | No hot water, Leaks, Low pressure |
| 6 | Bathroom tap | Counter, about 0.9 m up | No hot water, Leaks, Low pressure |
| 7 | Electrical outlet | Wall, about 0.3 m up | No power, Loose, Scorched |
| 8 | Walls and floors | Low on a wall | Hole or dent, Stain, Water damage |

## How it works

1. Press **Start checks** on the start card.
2. The current fixture glows with a white ring and a label that says what to test, for example "Smoke alarm · Check 1 of 8" and "Press the test button".
3. Pinch the glowing fixture once you have tested it. A card asks a single question, "Did the alarm sound?" for the alarms and "Did it pass?" for the rest, with two equal buttons: **Works** and **Problem**.
4. **Works** drops a green pin on the fixture and moves you straight to the next check. A small chevron on the floor points to the next fixture when it is out of view. **Problem** shows three choices for that fixture, plus a **Help & source** button for the two alarms. Picking a choice drops a red pin and moves on.
5. After the eighth check the report card shows how many issues were found, names each problem and lists all eight checks with an OK mark or an issue mark. **Start over** clears everything.

In the real version the eight fixtures would be the ones in your apartment. In the Lens Studio preview they are stand-ins built from simple primitives, placed in a ring around you at real heights.

## Run it in Lens Studio

1. Install [Lens Studio](https://ar.snap.com/download) 5.25.0 or later on Windows or macOS. No Spectacles are needed.
2. Clone this repository and open `BaseTemplate.esproj` in Lens Studio.
3. In the Preview panel choose the Spectacles device and an indoor preview scene such as Sunlit Room.
4. Use Interactive Preview. Clicking acts as a pinch. Move with W, A, S and D, go down and up with Q and E, and right drag to look around.
5. Leave the **Capture Mode** input on the `MoveInMark` script empty for normal use. The other values (`firstGlow`, `worksCard`, `reasons`, `report`, `demo`) jump to a fixed state for screenshots or play the demo used in the video.

## How it was built

The Lens was planned with the Devpost Learn skill pack, which produced a design brief with five testable done criteria. It was then built in Lens Studio 5.25 through the CLAD plugin and the Lens Studio MCP, on the Spectacles Base Template with the Spectacles Interaction Kit.

CLAD is Snap's coding assistant for Lens Studio. The Lens Studio MCP is the link that lets that assistant work on the open project: it can read and change the scene and scripts, run the preview, and run the LEAF tests. This repository keeps the CLAD setup files (AGENTS.md and CLAUDE.md) and Lens Studio's built-in preview package, so a reviewer can see how the project is set up.

## Tests

The project uses LEAF, the Lens Studio test framework that ships with the project plugins. Five scenarios cover the five done criteria in the [design brief](devpost/design-brief.md), and all five pass in the preview.

| Scenario | What it checks |
|---|---|
| `C1_StartGlowsFirstFixture` | Start hides the start card, shows all eight fixtures at their heights and only the smoke alarm glows with its label. |
| `C2_WorksProblemCardPlacement` | Pinching the smoke alarm shows the Works and Problem card close to it at a comfortable height. |
| `C3_WorksAdvancesWithin2s` | Works marks the check OK and the CO alarm starts glowing within 2 seconds. |
| `C4_ProblemReasonsAndToronto` | Problem on the CO alarm shows three choices and the Toronto 311 guidance, and a choice advances to the door lock. |
| `C5_ReportAndStartOver` | After seven Works and one Problem the report reads 7 of 8 OK and names the issue, and Start over returns to the start card. |

The scenarios live in `Assets/Scripts/scenarios/` and are registered in `Assets/Scripts/LeafIndex.ts`. Run them from the LEAF panel in Lens Studio. The `ZCapture_*` files are screenshot helpers and are not registered as tests.

## Toronto sources

The help line on the two alarm checks and the footer of the report say: "Toronto: landlords must keep smoke and CO alarms working. Call 311. Source: toronto.ca". It is based on these pages:

* City of Toronto, [Smoke Alarms](https://www.toronto.ca/community-people/public-safety-alerts/safety-tips-prevention/safety-equipment-devices/smoke-alarms/): landlords must keep smoke alarms in operating condition, and a tenant whose landlord does not provide working alarms can call 311 for a referral to Toronto Fire Services.
* City of Toronto, [Carbon Monoxide Alarms](https://www.toronto.ca/community-people/public-safety-alerts/safety-tips-prevention/safety-equipment-devices/carbon-monoxide-alarms/): the same duties and the same 311 referral apply to carbon monoxide alarms.
* Government of Ontario, [Rental home fire safety](https://www.ontario.ca/document/fire-safety-guidebook/rental-home-fire-safety): background on the Ontario Fire Code duties of landlords and tenants.

Move-In Mark is a checklist, not legal advice.

## Screenshots

| Start | Test instruction | Works or Problem | Problem choices | Report |
|---|---|---|---|---|
| ![Start](devpost/screens/final/final-1-start.png) | ![Smoke alarm](devpost/screens/final/final-2-first-glow.png) | ![Works or Problem](devpost/screens/final/final-3-works-card.png) | ![Problem choices](devpost/screens/final/final-4-problem-reasons.png) | ![Report](devpost/screens/final/final-5-report.png) |

## Project layout

* `Assets/Scripts/MoveInMark.ts` builds the fixtures, cards, buttons and report, and runs the flow.
* `Assets/Scripts/scenarios/` holds the LEAF scenarios.
* `Assets/Fonts/` holds Atkinson Hyperlegible, the only typeface used.
* `devpost/` holds the design brief and the screenshots.
* `licenses/` holds third party licences.

## Font licence

All text uses [Atkinson Hyperlegible](https://fonts.google.com/specimen/Atkinson+Hyperlegible) by the Braille Institute of America, used under the SIL Open Font License 1.1. The full licence is in [licenses/AtkinsonHyperlegible-OFL.txt](licenses/AtkinsonHyperlegible-OFL.txt). The font files are not covered by the MIT licence below.

## Licence

The code and design in this repository are released under the [MIT License](LICENSE). Copyright 2026 John Khan.

Lens Studio packages in `Packages/` and plugins in `Plugins/` belong to Snap Inc. and stay under their own terms.
