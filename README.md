<p align="center"><img src="docs/banner.jpg" alt="Stove Halo banner" width="100%"></p>

# Stove Halo

**A Lens for SPECS glasses that reminds home cooks to stir, with a ring right on the pan.**

![Lens Studio 5.25](https://img.shields.io/badge/Lens%20Studio-5.25-FFFC00?logo=snapchat&logoColor=black)
![Platform SPECS](https://img.shields.io/badge/platform-SPECS-2a211b)
![Built with CLAD](https://img.shields.io/badge/built%20with-CLAD%20%2B%20Lens%20Studio%20MCP-e4472f)
![TypeScript](https://img.shields.io/badge/TypeScript-Interaction%20Kit%20%2B%20UI%20Kit-3178C6?logo=typescript&logoColor=white)
[![Devpost](https://img.shields.io/badge/Devpost-Learn%20AR%20with%20SPECS-003E54?logo=devpost&logoColor=white)](https://learn-specs.devpost.com)

- 🎬 **[Demo video](https://youtu.be/JiItR4bxaug)**: the Lens running in the Lens Studio preview, under 3 minutes
- 📝 **[Design brief](devpost/design-brief.md)**: the plan written with the Devpost Learn `plan-lens` skill
- 🏆 Built during **[Learn AR with SPECS, Round 2](https://learn-specs.devpost.com)** (Devpost, December 2026). New project, started during the submission period.

## The problem

I cook stir-fried noodles a lot and I forget to stir, so they burn. A phone timer doesn't help. It sits on the counter, my hands are covered in oil, and my eyes are on the pan. The reminder needs to be where I'm already looking, and I need to answer it without touching anything.

## What it does

| | |
|---|---|
| ![Green ring counting down](docs/shot-01.jpg) | **Start.** Pinch the big Start button. A calm green ring sits on the pan and shows "Stir in Ns". |
| ![Red ring, Stir now](docs/shot-02.jpg) | **Stir now.** When time is up, the ring turns red, blinks and plays a chime. |
| ![Burning warning](docs/shot-03.jpg) | **Burning.** Ignore it for 10 more seconds and it blinks faster and says "Burning!". |
| ![Back to green after Stirred](docs/shot-04.jpg) | **Stirred.** One pinch on the same big button turns the ring green and restarts the countdown. |

Why glasses and not a phone:
- It draws in the world. The ring is on the pan, at the pan's real size, a little below eye level.
- It leaves your body free. Hands keep cooking. One large pinch target is all it needs.

## How it works

```mermaid
flowchart LR
  A[Idle: stove, pan, Start button] -->|pinch Start| B[Waiting: green ring, countdown]
  B -->|interval ends| C[Stir now: red blink + chime]
  C -->|pinch Stirred| B
  C -->|10 s more| D[Burning: fast blink]
  D -->|pinch Stirred| B
  B & C & D -->|Reset| A
```

| File | Role |
|---|---|
| [StoveHaloMain.ts](StoveHalo/Assets/Scripts/StoveHaloMain.ts) | State machine (Idle, Waiting, StirNow, Burning), ring color and blink, chime |
| [StoveHaloControlsUI.ts](StoveHalo/Assets/Scripts/StoveHaloControlsUI.ts) | Big Start/Stirred button and small Reset button (UI Kit) |
| [StoveHaloStatusUI.ts](StoveHalo/Assets/Scripts/StoveHaloStatusUI.ts) | "Stir in Ns", "Stir now!", "Burning!" text above the ring |
| [StoveHaloMeshes.ts](StoveHalo/Assets/Scripts/StoveHaloMeshes.ts) | Code-built stove, pan, noodles and ring at real scale (cm) |

Settings are in the Inspector on the `StoveHalo` object: stir interval (default 30 s), burn grace (10 s), blink speeds, ring colors, pan size, chime volume.

## What is real and what is a stand-in

| Part | In this version |
|---|---|
| Ring on the pan, colors, blink, chime | Real, runs in the preview |
| Start / Stirred / Reset with pinch | Real, Interaction Kit + UI Kit |
| Stir and burn timing | Real |
| The pan and stove | Stand-in: virtual stove and pan placed in front of you, because the preview can't recognize a real pan |
| Knowing the food needs stirring | Stand-in: a fixed timer, not real sensing |

## Run it

1. Install [Lens Studio 5.25](https://ar.snap.com/download) or later.
2. Clone this repo and open `StoveHalo/StoveHalo.esproj`.
3. In the Preview panel choose the SPECS device and **Interactive** input.
4. Click **Start** (a click is a pinch). For a quick look, lower **Stir interval** on the `StoveHalo` object to 5 s.

## Testing

| Done criterion (from the brief) | How it was checked |
|---|---|
| Stove, pan and Start button appear in front of you | Preview screenshot after the build |
| Start shows the green ring and countdown | Recorded in the preview |
| Ring turns red with "Stir now!" | Recorded in the preview |
| Stirred turns it green and restarts | Recorded in the preview |
| "Burning!" after 10 s more | Recorded in the preview |

No LEAF tests yet. The preview interaction tools timed out during the build, so the flow was checked by clicking in the preview and recording it.

## Limitations

- It doesn't see the real pan or the food. The timer is fixed, not based on what is cooking.
- One pan at a time.
- Comfort and visibility on a real stove with real glasses are untested. This was built and tested only in the Lens Studio preview.

## How it was built

- Planned with the Devpost Learn skill pack (`plan-lens`), which wrote [devpost/design-brief.md](devpost/design-brief.md).
- Built by Snap's CLAD agents in Lens Studio through the Lens Studio MCP.

## Third-party code and assets

- Lens Studio SPECS Base Template.
- Snap packages: Interaction Kit, UI Kit, Icons, Motion.
- The chime sound was generated during the build. Everything else in `StoveHalo/Assets/Scripts` was written during the submission period.
