# How Kiro built The Hollow Eve

This file is the Kiro usage write-up for the Kiroween 2026 submission. Each section links to the files that show the work, so you can check every claim in the repository.

| Kiro surface | Where to look | What it did |
| --- | --- | --- |
| Specs | [`.kiro/specs/horror-village-adventure/`](.kiro/specs/horror-village-adventure/) | Feasibility, EARS requirements, design with correctness properties, task plan, story and implementation log |
| Steering | [`.kiro/steering/`](.kiro/steering/) | Rules Kiro follows on every change: story boundary, pure core, blood-paper UI, performance, comfort |
| Hooks | [`.kiro/hooks/`](.kiro/hooks/) | Runs the test suite on save, guards the story boundary, keeps the asset ledger honest |
| Property-based testing | [`tests/`](tests/) | 47 fast-check properties inside a 566-test suite that runs in about 8 seconds |
| Browser verification | [`docs/screenshots/`](docs/screenshots/) | Headless Chrome runs drove the real build through every stage and captured screenshots |
| Powers | `kironomics.json` hook | The Kironomics power counts prompts, tool calls and credits per session |

## 1. Specs: plan first, then build in slices

The spec folder holds five documents, each with its own job.

- **`feasibility.md`** came first. It read the Kiroween 2026 rules and turned each one into a build constraint: a LICENSE, `/.kiro` never ignored, no copyrighted music, a public URL. It assessed the stack (React 19 with R3F 9 and drei 10, Rapier deferred) and listed 14 risks with mitigations. It also set performance budgets: at most 150 draw calls, 300k triangles and 4 dynamic lights.
- **`requirements.md`** has 16 requirements written in EARS form ("WHEN ... THE Game SHALL ..."). It also sets a **content boundary**: the spec defines systems only, and all story comes from the owner.
- **`design.md`** fixes the architecture. Content feeds Core (pure TypeScript), and Presentation (R3F scene, DOM HUD, audio) reads Core. The design also lists **15 correctness properties** (P1 to P15) for the property-based tests.
- **`tasks.md`** started as a nine-phase plan (Phase 0 to 8) with a cut list.
- **`story.md`** (about 1,800 lines) holds the owner's story. Section B21 is the implementation log: for every slice it records what was built, every deviation from the story, every piece of DRAFT filler text and every new ID, for the owner to approve.

**Spec versus vibe coding.** The phased plan did not survive contact with the game. Once the owner wanted to play something, work switched to vertical slices: Stages 1 to 4 first, then one stage or system per slice (B21 lists 10 slices). The specs stayed useful, but in a different role:

- `requirements.md` and `design.md` became the contract each slice had to meet: a pure core, a DOM HUD, reduce-motion, save versioning.
- `story.md` became the single source of truth. When the agent needed a line of text the owner had not written, it wrote a placeholder, marked it `// DRAFT`, and listed it in B21 instead of inventing story silently.
- The slice log caught decisions that vibe coding would have buried. For example: "a soft fail restarts the Lamplighter from her start; lamps never relight" was flagged as a deviation and then approved by the owner.

## 2. Steering: rules that apply on every change

| File | Inclusion | Purpose |
| --- | --- | --- |
| [`project.md`](.kiro/steering/project.md) | always | Story only from `story.md`; `src/core/` has no React, three, Howler or DOM imports; every task completion causes a world reaction; all UI is blood on torn paper; per-frame values in refs; respect reduce-motion; generated or logged audio only; never ignore `.kiro`; use `npm.cmd` on Windows; run `npm.cmd run check` before finishing |
| [`product.md`](.kiro/steering/product.md) | always | Who the game is for and five design pillars used to settle trade-offs |
| [`scene-and-hud.md`](.kiro/steering/scene-and-hud.md) | when editing `src/scene`, `src/hud`, `src/styles` or `src/audio` | Frame budgets, no allocation in `useFrame`, contrast, keyboard focus, reduce-flicker limits, captions |

The `fileMatch` file keeps rendering rules out of the context while Kiro works on pure game logic, and brings them in as soon as it touches a scene or a panel.

The "pure core" rule is also enforced by a test, [`tests/purity.test.ts`](tests/purity.test.ts). It fails if any file in `src/core/` imports anything other than a sibling core module. That makes the rule mechanical instead of a matter of trust.

## 3. Hooks: automation the owner approved

| Hook | Trigger | Action |
| --- | --- | --- |
| [Check game rules on save](.kiro/hooks/core-check-on-save.json) | A `.ts` file in `src/core/` or `tests/` is saved | Runs `npm.cmd run check`: type check, all tests (including the property tests and the purity test) and the asset budget |
| [Keep story text owner-supplied](.kiro/hooks/story-boundary-guard.json) | A content file with player-facing text is saved (`content.ts`, `dialogue.ts`, `documents.ts`, ...) | Reminds the agent that new text must come from `story.md` or be marked DRAFT and logged, and that new tasks need a world reaction |
| [Log new assets in ASSETS.md](.kiro/hooks/asset-ledger-reminder.json) | A model, texture, font or sound is created under `public/` or `src/assets/` | Reminds the agent to add the asset's author, source and license to `ASSETS.md`, and never to guess a license |
| [Kironomics](.kiro/hooks/kironomics.json) | Each prompt, each tool call, end of session | Counts usage for the Kironomics power. It sends counts only, no file names or text |

The hooks back up the steering rules that matter most for this entry: the story boundary, the license ledger and passing tests.

## 4. Property-based testing

The game rules live in `src/core/` as pure TypeScript, so they run in Vitest without a browser. The suite has 30 files and 566 tests, and 47 of them are fast-check properties. These are the main ones:

- **P4**: a completed task never goes back to active or hidden, whatever the order of commands.
- **P6**: every stage can be played from its start to its end. Where the story allows a choice of order, every order is checked: the three houses of Stage 7 in any order, the Stage 6 telephone answered or left ringing, and each of the three endings of Stage 9 (`core.test.ts`, `slice1.test.ts` to `slice5.test.ts`).
- **P7**: for any position and movement, the hero never ends up inside a collider (sliding collision with substeps).
- **P12**: flag-only conditions are monotonic. Once true, they stay true.
- **Save round trip**: saving and then loading gives an equal state, and damaged or wrong-version saves fall back to a new game (`tests/save.test.ts`).
- **Stealth geometry** (`slice4.test.ts` for the Gallery, `slice5.test.ts` for the Hollow): random walks use the same collision code as the player. They check that every listening figure stays out of creeping range wherever the hero goes, that creeping or a hooded lamp is never heard anywhere on the lane, and that a figure that hears steps at most 0.6 m. This tests the real geometry, not only the authored coordinates.

## 5. Checking the game in a real browser

Unit tests cannot show whether a scene is readable at night. During development the agent wrote throwaway scripts that started headless Chrome over the DevTools protocol, drove the development build through each stage with the dev-only stage keys, and saved screenshots. Four of them are in [`docs/screenshots/`](docs/screenshots/). These runs also checked saving and resuming mid-journey and mid-night.

## 6. Where Kiro surprised us

These moments are taken from the implementation log in `story.md` (B21):

- **It refused to invent the story.** When a stage needed a line the owner had not written, Kiro wrote a short placeholder, marked it DRAFT, and listed it for approval. The owner has the full list of filler text in one place.
- **It corrected its own records.** Slice 10 opens with "Corrections to earlier notes": features that earlier slices had marked as deferred had been built later, and Kiro fixed the record instead of leaving the log stale.
- **It turned an owner decision into a test.** When the owner approved moving the end of the game past the torn page, Kiro added a test that only the last built task can end the game, exactly once (`slice2.test.ts`). The test has followed the ending through every later stage.

- **It built the audio.** The owner did not know Kiro could do this. Kiro generated every sound in code (`src/audio/synth.ts`) and placed sounds in 3D space, so the phone, the well hum and the knocks pan and fade with distance (`src/audio/audio.ts`). Its output overall went well past what the owner had pictured.

## 7. What we would do differently

- Write the slice plan into `tasks.md` from the start instead of a phase plan that was then bypassed. The phase checkboxes in `tasks.md` are still unchecked for this reason, even though the features exist.
- Add the hooks earlier. The test-on-save hook would have replaced many manual `npm run check` runs.
