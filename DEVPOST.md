# Move-In Mark

Eight move-in checks for your first rental, pinned where they happen.

## Inspiration

Move-in day in a first rental is when the boring checks get skipped. Nobody tells you to press the smoke alarm test button, or to see if the CO alarm even exists, or to run the bathroom tap until the water gets hot. You are holding boxes, the landlord is waiting, and a checklist on your phone keeps going back in your pocket. Later, when something turns out to be broken, it is hard to show that it was broken on day one.

I wanted a checklist that lives in the room instead of on a screen, so your hands stay free for the actual testing.

## What it does

Move-In Mark guides you through eight checks: smoke alarm, CO alarm, entry door lock, window, kitchen tap, bathroom tap, electrical outlet, and walls and floors.

* The current fixture glows with a white ring and a short label, for example "Smoke alarm · Check 1 of 8" and "Press the test button".
* After you test it, you pinch it. A card asks one question with two equal buttons, **Works** and **Problem**.
* **Works** pins it OK and the next fixture lights up on its own. **Problem** offers three specific choices for that fixture, such as "No sound", "Missing" or "Weak or chirping".
* On the two alarms, **Help & source** explains that Toronto landlords must keep smoke and CO alarms working and that tenants can call 311.
* At the end a report card shows how many issues were found, names each one, lists all eight checks with an OK or issue mark, and repeats the Toronto guidance with its source.

## How I built it

I planned the Lens with the Devpost Learn skill pack, which turned the idea into a design brief with five testable done criteria. The Lens was then built in Lens Studio 5.25 through the CLAD plugin and the Lens Studio MCP, for the Spectacles Base Template with the Spectacles Interaction Kit. CLAD is Snap's coding assistant for Lens Studio. The Lens Studio MCP is the link that lets it work on the open project, including the scene, the scripts, the preview and the LEAF tests. AGENTS.md and CLAUDE.md stay in the repo so a reviewer can see how that setup is wired.

* One TypeScript component, `MoveInMark.ts`, builds every fixture, card, button and the report from primitives and generated rounded meshes. There are no imported 3D models or images.
* All interaction goes through the Spectacles Interaction Kit, so it works with a mouse in the preview and with hands on the glasses.
* Five LEAF scenarios, one per done criterion, drive the whole flow in the preview and all five pass.
* The visual system uses one card width, one inset, two corner radii, four text sizes and three spacing steps, in navy #011F5B with red #990000 only for problems.
* All text is set in Atkinson Hyperlegible, a free typeface designed for readability.

## Challenges I ran into

* **The additive display.** Spectacles add light to the world, so dark colours turn see through. Navy text on white looked great in the editor and faded on the simulated display. I moved every essential label to white text on solid navy bands and panels and checked it with display simulation turned on.
* **Field of view.** Cards that fit the editor viewport were clipped at the edges of the glasses' view. I measured the visible area and kept every card inside it.
* **Left aligned text in 3D.** World space text in Lens Studio centres by default. I measured each line and placed it by its left edge so every screen shares the same text inset.
* **Polish.** I went through many rounds of screenshot reviews, fixing details like corner smoothness, button padding and the spacing under the last button.

## Accomplishments that I'm proud of

* The full flow works end to end in the preview, and all five done criteria are covered by passing tests.
* The report is useful on its own: one clear outcome, the specific problem, and a source you can act on.
* The design holds up on the simulated glasses display, not just in the editor.

## What I learned

* Designing for glasses is designing for light. Anything that has to be read needs a bright foreground.
* A question per card ("Did the alarm sound?") is easier to answer than a status choice.
* Writing done criteria before building made testing simple and kept the scope tight.

## What's next for Move-In Mark

* Recognise the real fixtures in an apartment instead of stand-ins.
* Let tenants add a photo or a note to a problem and export the report to send to the landlord.
* Add local guidance for other cities and checks for heat, pests and appliances.
* Try it on Spectacles in a real move-in to test comfort when looking up at a ceiling alarm.

## Built with

Lens Studio 5.25, Snap Spectacles, TypeScript, Spectacles Interaction Kit, UI Kit, LEAF, CLAD, Lens Studio MCP, Devpost Learn skill pack, Atkinson Hyperlegible.

## Image captions

1. **final-1-start.png:** The start card. One tap on Start checks begins eight move-in checks for alarms, locks, taps and more.
2. **final-2-first-glow.png:** Check 1 of 8. The smoke alarm on the ceiling glows with a white ring and the label says exactly what to do.
3. **final-3-works-card.png:** After testing, one question and two equal answers: Works or Problem.
4. **final-4-problem-reasons.png:** Problem gives three specific choices for this fixture, plus Help & source for the Toronto rule.
5. **final-5-report.png:** The move-in report. One issue found, all eight checks labelled, and what to do next with its source.
