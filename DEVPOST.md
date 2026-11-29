# Move-In Mark

Eight move-in checks for your first rental, pinned where they happen.

## Inspiration

Move-in day in a first rental is when the boring checks get skipped. Nobody tells you to press the smoke alarm test button, or to see if the CO alarm even exists, or to run the bathroom tap until the water gets hot. You are holding boxes, the landlord is waiting, and a checklist on your phone keeps going back in your pocket. By the end of the walkthrough, it is easy to lose track of what you tested and which problems still need attention.

I wanted a checklist that lives in the room instead of on a screen, so your hands stay free for the actual testing.

## What it does

Move-In Mark is a Spectacles prototype for first-time renters. In Lens Studio Preview, it guides eight move-in checks using fixture stand-ins: smoke alarm, CO alarm, entry door lock, window, kitchen tap, bathroom tap, electrical outlet, and walls and floors. Each recorded result leaves a mark beside its fixture and contributes to the final report.

* The current fixture glows with a white ring and a short label, for example "Smoke alarm · Check 1 of 8" and "Press the test button". A second line tells you to pinch the marker once you have tested it.
* After you test it, you pinch it. A card asks a fixture-specific question with three answers: **Works**, **Problem**, and **Couldn't test**.
* **Works** pins it OK and the next fixture lights up on its own. **Problem** offers three specific choices for that fixture, such as "No sound", "Missing" or "Weak or chirping", plus **Back** if you need to return without recording a result.
* On the two alarms, **Help & source** explains, in left aligned text, that Toronto tenants should notify the landlord about alarm problems and can call 311 for Toronto Fire Services if required working alarms are not provided.
* **Couldn't test** records a distinct not-tested state and advances, so an unreachable fixture is not marked as a pass or as a guessed problem.
* Pinching a finished pin opens **Edit result** and **Keep result**, so a recorded choice can be corrected in place.
* At the end a report card shows how many issues were found, names each one, lists all eight checks, and repeats the Toronto guidance with its source. **Review issue** takes you back to the problem fixture. **Start over** clears the run.

## How I built it

I planned the Lens with the Devpost Learn skill pack, which turned the idea into a design brief with testable done criteria. The Lens was then built in Lens Studio 5.25 through the CLAD plugin and the Lens Studio MCP, for the Spectacles Base Template with the Spectacles Interaction Kit. CLAD (Closed Loop Agentic Development) supplies Lens Studio-specific agents and skills to the coding assistant. The Lens Studio MCP server provides tools for working with the open project's scene, assets, scripts, Preview and Logger. The repository includes the planning brief, project instructions and seven registered LEAF scenarios that map the brief's acceptance criteria to checks in the preview.

* One TypeScript component, `MoveInMark.ts`, builds every fixture, card, button and the report from primitives and generated rounded meshes. There are no imported 3D models or images.
* Interactions use the Spectacles Interaction Kit, with mouse input standing in for pinch selection in Lens Studio's Interactive Preview. Testing the interaction on Spectacles is a next step.
* Seven LEAF scenarios drive the flow in the preview, including Back, Couldn't test, edit, review and the edge cases, and all seven pass.
* The visual system uses one card width, one inset, two corner radii, four text sizes and three spacing steps, in navy #011F5B with red #990000 only for problems.
* All text is set in Atkinson Hyperlegible, a free typeface designed for readability. Help text and other body copy are left aligned.

## Challenges I ran into

* **The additive display.** Dark colours become faint because Spectacles add light to the real-world view. I reduced the large white card surfaces, moved essential copy to bright foreground text, and made button outlines and status symbols visible. I checked the start, instruction, problem and report states with device-display simulation enabled.
* **Field of view.** Cards that fit the editor viewport were clipped at the edges of the glasses' view. I measured the visible area and kept every card inside it.
* **Left aligned text in 3D.** World space text in Lens Studio centres by default. I measured each line and placed it by its left edge so every screen, including Help & source, shares the same text inset.
* **Recovery paths.** The first version could record a result you did not mean to keep. Adding Back, Couldn't test, Edit result and Review issue meant the report had to stay consistent when a result was changed or skipped.

## Accomplishments that I'm proud of

* The full flow works end to end in the preview, and all seven LEAF scenarios pass, including the recovery and edge cases.
* A recorded result stays beside its fixture, and Review issue takes you back to that exact place after the walkthrough is done.
* The report is useful on its own: one clear outcome, the specific problem, a not-tested count when it applies, and a source you can act on.
* The design holds up on the simulated glasses display, not just in the editor.

## What I learned

* Designing for glasses is designing for light. Anything that has to be read needs a bright foreground.
* A question per card ("Did the alarm sound?") is easier to answer than a status choice, and a third answer, Couldn't test, keeps the record honest.
* Writing done criteria before building made testing simple and kept the scope tight.

## What's next for Move-In Mark

* Recognise the real fixtures in an apartment instead of stand-ins.
* Let tenants add a photo or a note to a problem and export the report to send to the landlord.
* Add local guidance for other cities and checks for heat, pests and appliances.
* Try it on Spectacles in a real move-in to test comfort when looking up at a ceiling alarm.

## Built with

Lens Studio 5.25, Snap Spectacles, TypeScript, Spectacles Interaction Kit, UI Kit, LEAF, CLAD, Lens Studio MCP, Devpost Learn skill pack, Atkinson Hyperlegible.

## Image captions

1. **01-start.png:** The start card. One tap on Start checks begins eight move-in checks for alarms, locks, taps and more.
2. **02-spatial-marks.png:** The previous result stays beside its fixture while the next check becomes active. The smoke alarm is marked OK and the CO alarm is glowing.
3. **03-works-problem.png:** At the CO-alarm check, one question and three answers: Works, Problem, or Couldn't test.
4. **04-help-source.png:** Help & source is left aligned. It explains the Toronto rule and how to call 311, with Back and Close help underneath.
5. **05-report.png:** The move-in report. One issue found (CO alarm, No sound), all eight checks labelled, Review issue, and what to do next with its source.
