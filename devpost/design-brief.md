---
status: approved
---

# Design brief: Move-In Mark

## The one spatial moment
On move-in day in a first rental, your hands are busy pressing the smoke alarm test button, running taps, opening windows, and trying locks. You stand in the middle of the apartment, look up at the smoke alarm on the ceiling, pinch, and a green or red pin sticks right there. Eight checkpoints in a ring around you turn into a living report card that only makes sense in AR.

## Why it belongs on glasses
- Uses: shares your view, draws in the world, leaves your body free.
- Why it's better than the phone or laptop version: on a phone you keep putting it down to use both hands and lose your place in a checklist. Here the room itself is the checklist, the pins stick where you placed them, and a top-down mini of the room at the end matches the real ring around you.

## Product or overlay
- Type: overlay. The real version responds to real fixtures (smoke alarm, CO alarm, door lock, window, two taps, outlet, damage patch) in a real apartment.
- What the real version would sense: the position of each of the eight fixtures in the user's apartment.
- Stand-in for the preview: a ring of eight simple primitive fixtures around the user at real heights and sizes, built from plain primitives. Only the current checkpoint glows with a soft navy ring and a short label; pinching the glowing fixture is the fake moment of recognition and means "I found it and tested it". Fixtures:
  - Smoke alarm: white disc on the ceiling, about 2.4 m up, 12 cm wide.
  - CO alarm: small white box on a wall at about 1.5 m.
  - Entry door lock: dark box at about 1 m on a "door" panel.
  - Window: thin frame at about 1.2 m.
  - Kitchen tap: small cylinder at about 0.9 m.
  - Bathroom tap: small cylinder at about 0.9 m.
  - Electrical outlet: tiny plate at about 0.3 m.
  - Walls and floors damage: flat grey patch low on a wall.
  - All eight sit in a rough ring 1.5 to 3 m around the start position. Non-current fixtures stay plain grey.

## Where things live
- Where the user is looking during the main task: at whichever fixture is currently glowing, so the head tilts up for the ceiling alarm, down for the outlet, around for the rest.
- Start card: about 1 m in front of the user, a little below eye level. "Move-In Mark. 8 checks." with one big navy Start button.
- Fixture label ("Smoke alarm: press its test button"): on or just beside the currently glowing fixture.
- Works/Problem card: small white card beside the fixture you just pinched, slightly toward you. Always sits at a comfortable height between 1.2 and 1.6 m, directly under or beside the fixture, never on your face. Two big buttons side by side: Works (navy #011F5B) and Problem (red #990000).
- Reasons card (same position after pressing Problem): three big preset reason buttons for that checkpoint.
- Pin: a small coloured disc (green or red), about 8 cm wide (default), sitting exactly where the fixture is. Stays visible for the rest of the session.
- Floor chevron: on the floor near the user's feet, pointing toward the next glowing fixture. Fades once the user is facing it.
- Report table (end): a simple low virtual table, white top on grey base, about 75 cm high and 80 by 50 cm, sliding up from the floor about 1 m in front of where the user is standing.
- Mini room: a 3D top-down model on the table top, built from the same primitives. A thin floor plate about 30 cm wide with eight small coloured dots sitting where the real fixtures are.
- Report panel: a white panel standing up at the back edge of the table, angled toward the user. "Move-In Report" in navy at the top, a "6 of 8 OK" style count, then one line per red item with its reason. "All 8 checks passed" if nothing failed.
- Start over button: one big navy button on the report panel.

## Hands and input
- Pinch the glowing fixture: drops the stand-in into "found and tested", and the Works/Problem card appears.
- Pinch Works: turns the pin green in place, plays a short soft chime, and within about a second the next fixture starts glowing on its own. No extra Next step. For the chime, use a built-in or Asset Library sound if one is available offline; otherwise skip the sound. Never generate audio.
- Pinch Problem: card swaps to three big preset reasons for that checkpoint. Pinching a reason turns the pin red, stores the reason, and advances the same way.
- Pinch Start: hides the start card and starts the flow.
- Pinch Start over on the report panel: clears all pins and returns to the start card.
- Targets are big and highlight when aimed at.
- Voice: none.

### Preset reasons per checkpoint
- Smoke alarm: "No sound", "Missing", "Weak or chirping".
- CO alarm: "No sound", "Missing", "Weak or chirping" (default).
- Entry door lock: "Doesn't latch", "Key sticks", "Deadbolt broken" (default).
- Window: "Won't open", "Won't lock", "Cracked" (default).
- Kitchen tap: "No hot water", "Leaks", "Low pressure".
- Bathroom tap: "No hot water", "Leaks", "Low pressure".
- Electrical outlet: "No power", "Loose", "Scorched" (default).
- Walls and floors: "Hole or dent", "Stain", "Water damage" (default).

## When things show
- Start card: shows at start, hides after Start is pinched.
- Fixtures: all eight appear after Start. Only the current one glows with a soft navy ring and a short label; the others stay plain grey.
- Fixture label: shows while that checkpoint is current, hides when the pin is placed.
- Works/Problem card: shows right after the glowing fixture is pinched, hides when either button is pressed.
- Reasons card: shows only after Problem is pressed, hides when a reason is picked.
- Pins: appear when placed, stay visible for the rest of the session.
- Floor chevron: visible whenever the user isn't already facing the next glowing fixture, fades once they are.
- City of Toronto line: only on the reasons card of the two alarm checkpoints, as the "what to do next" line at the bottom: "Toronto: landlords must keep smoke and CO alarms working. Tell your landlord, or call 311. Source: toronto.ca". Stays off the happy path.
- Report table and panel: appear after the 8th pin is placed.
- If something needs attention out of view: a floor chevron points toward the next glowing fixture. No sound cue by default.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Pressing Start on the start card hides the card, shows all eight stand-in fixtures at their set heights, and only the smoke alarm glows with the navy ring and its label.
2. Pinching the glowing smoke alarm shows the Works/Problem card within 1 m of it, between 1.2 and 1.6 m high.
3. Pressing Works turns that pin green, and within 2 seconds the next fixture (CO alarm) glows and the previous one stops glowing.
4. Pressing Problem on the CO alarm shows three reasons plus the Toronto 311 line; picking one turns that pin red and advances to the door lock.
5. After all eight checks (one Problem, seven Works), the table rises in front of you with the mini room showing seven green dots and one red dot, and the report panel reads "7 of 8 OK" and lists the red item with its reason. Pressing Start over removes all pins and shows the start card again.

## Out of scope
- No real-object recognition. The eight stand-in fixtures are the recognition.
- No AI, no voice input, no cloud calls, no network.
- No generated 3D models; plain primitives only.
- No export, copy, email, or sharing of the report. Nothing leaves the Lens.
- No persistence across sessions. Start over clears to a fresh run.
- No multi-user or Connected Lenses.
- No face recognition, people tracking, or capture of surroundings.
- No statistics beyond the single sourced City of Toronto line on the two alarm checkpoints.

## Risks and open questions
- Feel unproven: comfort of looking up at the ceiling smoke alarm, and of turning through a full ring of eight fixtures in one session. Only real glasses will tell.
- Feel unproven: whether a plain grey patch low on a wall reads as "damage checkpoint" in the preview without a real-world cue.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
