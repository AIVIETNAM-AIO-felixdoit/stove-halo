---
status: approved
---

# Design brief: Stove Halo

## The one spatial moment
I'm making stir-fried noodles (mì xào) at the stove and I always forget to stir, so it burns. When it's time to stir, a red ring blinks right on the pan. I stir, pinch one big button, and the ring goes calm again until the next stir.

## Why it belongs on glasses
- Uses: draws in the world, leaves your body free
- Why it's better than the phone or laptop version: my hands are holding chopsticks and covered in oil, and my eyes are on the pan. A phone timer is somewhere else on the counter and I don't look at it; the ring is on the pan I'm already looking at, and one pinch confirms without touching anything.

## Product or overlay
- Type: overlay: it responds to something real (the pan on the stove)
- What the real version would sense: the pan on the stove and that the food is cooking
- Stand-in for the preview: the Lens places a virtual stove and pan in front of the user at start. No recognition is faked; the stir timer starts when the user pinches Start.

## Where things live
- Where the user is looking during the main task: down at the pan on the stove, a little below eye level.
- Virtual stove + pan: in front of the user at start, about 70 cm away (default), stovetop at about 90 cm high (default, counter height). Pan about 28 cm across (default).
- Stir ring: a flat ring lying just above the pan's rim, same diameter as the pan, ~2 cm above the food (default). Calm green when cooking is fine, blinking red when it's time to stir.
- Big button: one large button beside the pan, at the right of the stove, about 12 cm wide (default), label "Stirred". Before cooking it reads "Start".
- Small status text above the ring (default): seconds until next stir, e.g. "Stir in 25s", light text, readable from where you stand.

## Hands and input
- Start: pinch the big button ("Start") to begin cooking; the stir timer starts.
- Stirred: pinch the same big button ("Stirred") after stirring; the ring turns calm green and the timer restarts.
- Reset (default): a small "Reset" button under the big button to stop and go back to Start.
- Targets are big and highlight when aimed at.
- Voice: none.

## When things show
- Stir ring: calm, dim green while waiting; turns red and blinks when it's time to stir (every 30 s, default); stays red and blinks faster if not stirred within 10 s more (default), with the status text "Burning!".
- Chime (default): a short sound when the ring turns red, so I notice even if I'm looking away.
- Status text: small; only "Stir in Ns" while waiting, "Stir now!" when red.
- Before Start: only the stove, pan and the Start button show; no ring.
- If something needs attention out of view: the chime.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. At start, a virtual stove and pan sit in front of me below eye level, with a big "Start" button beside the pan.
2. Pinching Start shows a calm green ring on the pan and "Stir in 30s" text, and the button changes to "Stirred".
3. When the timer runs out, the ring turns red and blinks, the text says "Stir now!", and a chime plays.
4. Pinching "Stirred" while the ring is red turns it green again and restarts the countdown.
5. If I don't pinch "Stirred" within 10 more seconds, the ring blinks faster and the text says "Burning!".

## Out of scope
- Recognizing a real pan or real food.
- Multiple pans, recipes, step-by-step cooking instructions.
- Voice commands.

## Risks and open questions
- Concept is close to the "timer over the pot" example from the concept video; the difference is that it nudges the action (stir) on the pan rather than just counting down.
- Feel unproven: whether a blinking ring is noticeable enough on a real stove with real glasses.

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
