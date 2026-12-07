# Stove Halo

A Lens for SPECS that reminds you to stir, right on the pan.

When you stir-fry noodles, the food burns if you forget to stir. A phone timer sits somewhere on the counter, and your hands are full of chopsticks and oil. Stove Halo puts a ring on the pan itself. The ring stays calm green while the food cooks, then blinks red with a chime when it's time to stir. You stir, pinch one big button, and the countdown starts again. If you wait too long, the ring blinks faster and says "Burning!".

Built for Learn AR with SPECS (Round 2) on Devpost.

## How it works
- A virtual stove and pan sit in front of you, a little below eye level. They stand in for your real stove, because Lens Studio's preview can't recognize a real pan.
- Pinch **Start**. A green ring appears on the pan with "Stir in 30s".
- When time is up, the ring turns red and blinks, the text says "Stir now!", and a chime plays.
- Pinch **Stirred**. The ring goes green and the countdown restarts.
- If you don't stir within 10 more seconds, the ring blinks faster and the text says "Burning!".

## Why glasses
- **It draws in the world.** The reminder is on the pan you're already looking at, not on a screen somewhere else.
- **It leaves your body free.** Your hands keep cooking. One pinch on a big button is all it needs.

## Repo layout
- `devpost/design-brief.md`: the design brief, written with the Devpost Learn `plan-lens` skill.
- `StoveHalo/`: the Lens Studio project (open `StoveHalo/StoveHalo.esproj` in Lens Studio 5.25+).

## How it was built
- Planned with the Devpost Learn skill pack (`plan-lens`).
- Built by a coding agent through Snap's CLAD plugin and the Lens Studio MCP, using Interaction Kit and UI Kit.
- Runs in the Lens Studio preview. No SPECS device needed.

## Pre-existing code
The project starts from Lens Studio's SPECS Base Template and uses Snap's Interaction Kit and UI Kit packages. Everything else was made during the submission period.
