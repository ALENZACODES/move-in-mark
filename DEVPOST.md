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
* On the two alarms, **Help & source** opens a page titled **CO alarm: What to do next** or **Smoke alarm: What to do next**. The left aligned body tells tenants to notify the landlord, and to call Toronto 311 for a referral to Toronto Fire Services if required working alarms are not provided. The CO page also says to leave the building and call 911 from outside if a carbon monoxide emergency is suspected, and both pages name their City of Toronto source. A single **Back to problem choices** button returns to the reason list.
* **Couldn't test** records a distinct not-tested state and advances, so an unreachable fixture is not marked as a pass or as a guessed problem.
* Pinching a finished pin opens **Edit result** and **Keep result**, so a recorded choice can be corrected in place.
* At the end a report card shows how many issues were found, names each one, lists all eight checks, and repeats the Toronto guidance with its source. **Review issue** takes you back to the problem fixture. **Start over** clears the run.

## How I built it

I began with the Devpost Learn skill pack, which produced a design brief and testable acceptance criteria in `devpost/design-brief.md`.

I then used CLAD and the Lens Studio MCP to build and iterate on the Spectacles Lens in Lens Studio 5.25. The resulting TypeScript component, `Assets/Scripts/MoveInMark.ts`, creates the fixture stand-ins, interactive cards, spatial markers and final report.

To validate the result, I used LEAF to run seven scenarios in Lens Studio Preview. They cover the normal walkthrough, problem recording, report consistency, restarting, rapid double selection, Back, Couldn't test, editing and returning to recorded issues.

The repository includes the scenarios, their recorded results in `devpost/leaf-results-r4.txt`, and a development evidence file connecting the design brief, CLAD/MCP activity and resulting Lens implementation.

**Build and test evidence**

I planned Move-In Mark with the Devpost Learn skill pack, then built and refined the Lens in Lens Studio 5.25 using CLAD and the Lens Studio MCP. The development records include the original prompts, stored session summaries, scene and asset operations, and the resulting TypeScript implementation.

The repository includes seven registered LEAF scenarios. In the 29 November 2026, 4:54 PM America/Toronto Lens Studio panel run, all seven passed, covering the main walkthrough, problem selection, report, restart and recovery paths. The latest log is in `devpost/leaf-results-r4.txt`.

The project runs in Spectacles Interactive Preview with simulated fixtures. It does not use real-object recognition.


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
2. **02-spatial-marks.png:** After No sound is recorded, a red issue pin stays on the CO alarm on the wall by the door. This is a Preview capture of that mark in the room. A mid-room frame that shows the smoke and CO fixtures together was not captured for this round.
3. **03-works-problem.png:** At the smoke-alarm check, one question and three answers: Works, Problem, or Couldn't test.
4. **04-help-source.png:** The help page is titled CO alarm: What to do next. The left aligned body covers the landlord, Toronto 311, 911, and the City of Toronto source, with a clear line of space above Back to problem choices.
5. **05-report.png:** The move-in report. One issue found (CO alarm, No sound), 7 of 8 checks marked OK, all eight checks labelled, Review issue, and what to do next with its source.
6. **06-smoke-housing.png:** The smoke-alarm stand-in, a ceiling puck with a ceiling plate, a nameplate and the physical test instruction, not over a framed print.
7. **07-reasons.png:** The What went wrong? card for the CO alarm, with No sound, Missing, Weak or chirping, Back, and Help and source.
8. **08-co-housing.png:** The CO-alarm stand-in, a wall unit with a wall plate and a CO alarm nameplate, on the solid wall by the door, off the chair and off the curtain.
