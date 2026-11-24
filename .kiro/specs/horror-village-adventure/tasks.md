# Implementation Plan

## Slice 1 progress (Stages 1-4, built on owner request)

- [x] Story flow recorded in `story.md` (owner outline, DRAFT additions listed)
- [x] Scaffold: Vite + React 19 + R3F 9 + drei 10 + Zustand + Howler + Vitest + fast-check
- [x] Core logic: flags/composites, tasks, interactions, collision with sliding and substeps (pure TS)
- [x] Tests: 19 passing, including property tests P4, P6, P7, P12
- [x] Torn blood-paper task panel, letter, map, inventory, screens; mini ghost cursor
- [x] Room scene (rain night, searchable furniture, trunk, map), village scene (fog, rain, lit and dark houses, abandoned house, key)
- [x] A world reaction for every task completion
- [x] Generated audio (rain, drone, sting), no third-party audio
- [x] Headless browser smoke run through Stages 1-4 with screenshots
- [x] LICENSE file: MIT (matches `package.json`), copyright "bhuvana-g-dev" taken from the GitHub remote. Owner to confirm the holder name.
- [x] git repo on GitHub (`bhuvana-g-dev/The-Hollow-Eve`)
- [ ] Deploy: `.github/workflows/deploy.yml` builds with `--base=/The-Hollow-Eve/` (production build checked locally). Owner: push, then Settings > Pages > Source: GitHub Actions, then open the live URL
- [x] Submission write-ups: `KIRO.md` (Kiro usage), `docs/DEMO.md` (video plan), README pitch with impact, screenshots and a judging map
- [x] More steering: `product.md` (always: audience and design pillars), `scene-and-hud.md` (fileMatch on presentation folders)
- [x] Project hooks: `core-check-on-save` (runs `npm.cmd run check`), `story-boundary-guard`, `asset-ledger-reminder`
- [x] `tests/purity.test.ts` enforces the pure-core steering rule
- [ ] Owner: move `public/models/lady_doc.glb` and `public/models/mr_man_walking.glb` (unused originals, 17.5 MB) out of `public/` to `assets-src/models/` and update `ASSETS.md`. This cuts the download from 44 MB to about 27 MB
- [ ] Owner: confirm the source and license of `terrifying_hooded_horror_woman.glb` (ASSETS.md says unknown). Replace it if the license cannot be confirmed
- [ ] Owner: record and upload the demo video (`docs/DEMO.md`), add the link to README, add your own "Kiro surprised me" sentence in `KIRO.md` section 6
- [x] Stage 5 (House) playable with DRAFT content: enter, search 3 places, find the torn page, world reactions, tests (P6 extended)
- [ ] Stage 5 not yet checked in a real browser (lighting, camera indoors, shadow figure). Walk it manually.
- [ ] Owner replaces DRAFT text; owner outline needed for Stages 6+ (Night, Investigation, Underground, Final area)
- [x] Save and continue: autosave every 3 s and when the tab is hidden (`src/core/save.ts`, pure and tested in `tests/save.test.ts`; storage in `src/state/save.ts`). "Continue" / "New game" on the start screen. A loaded game restarts any encounter round (night, Gallery, Chorus, hill bell) the way a soft fail does; the night resumes on the street, a ringing telephone rings again. The save is cleared at an ending and on a new game. Checked headless in Chrome (journey position, ringing phone, mid-night).
- [x] Settings: sound and "flicker and motion" switches on the start screen and the pause line, kept between visits with the chosen hero.
- [x] Subtitles toggle, Settings panel (volume, sensitivity, invert-Y, text size, quality), pause menu (Esc, mouse released, hidden tab; stops frame loop, audio and story timers), shared controls list, new-game confirmation, WebGL2 check, lost-context and error screens, dev-only performance overlay (backquote), sound cap, content validation tests (story.md B21 slice 10)
- [x] Completion pass of world reactions left as captions or unbuilt in B9 to B13 (story.md B21 slice 10)
- [ ] Not yet built from the plan below: GLB pipeline, positional audio, separate music/effects volume
- [ ] Slice 10 not yet walked in a real browser (journey lamps and curtains, forest event, gate and dry line, pause menu, settings, Stage 6 window figures, endings)
- [ ] Before submission: remove `src/dev/` and the two `DevNav` lines in `src/App.tsx`

Nothing in this plan has been started. Execute tasks in order unless noted. Each task lists the requirements it satisfies. Tasks marked `*` are optional or cuttable if time runs short (see Cut List at the end).

Ground rules for every task:

- Do not invent story content. Use `<PLACEHOLDER_...>` text only.
- Keep Core free of `three`, `react`, `howler` and DOM imports.
- Never add `.kiro` to any ignore file.
- Update `ASSETS.md` whenever an asset is added.

## Phase 0: Decisions and project foundation

- [ ] 0.1 Owner review of `feasibility.md` section 7 (open questions) and record answers in this spec folder
  - Capture answers for story-agnostic items that affect systems: map style, ending/fail rules, pursuit entity yes/no, slopes or stairs yes/no, hosting, team size
  - _Requirements: 6, 8, 9, 14_

- [x] 0.2 Create steering files in `.kiro/steering/` (`project.md`, `product.md`, `scene-and-hud.md`)
  - Stack and pinned versions, Core/Presentation separation, Blender naming prefixes, no-invented-story rule, performance budgets, HUD style tokens
  - _Requirements: 1, 14, 15_

- [x] 0.3 Create hooks in `.kiro/hooks/` (confirm each with the owner first). Built: check on save of `src/core/**` and `tests/**`, `ASSETS.md` reminder for new files under `public/` and `src/assets/`, story-boundary guard. No asset-budget script exists yet, so there is no budget hook
  - Run tests and type check when `src/core/**` changes
  - Run asset-budget check when `public/models/**` changes
  - Remind to update `ASSETS.md` when files appear under `public/` or `assets-src/`
  - _Requirements: 1, 15, 16_

- [ ] 0.4 Scaffold the project (only after owner approval to install packages)
  - Vite + React 19 + TypeScript strict; R3F 9, drei 10, three, Zustand, Howler, Vitest, fast-check, gltf-transform CLI
  - Verify peer ranges before pinning; commit the lockfile
  - Add LICENSE, README skeleton, `ASSETS.md`, `.gitignore` that does not list `.kiro`
  - _Requirements: 1, 15_

- [ ] 0.5 Create the single quality command (lint, type check, tests, budget check)
  - _Requirements: 15.3, 15.4_

- [ ] 0.6 Deploy an empty skeleton to the chosen static host
  - Set Vite `base`, verify MIME types for `.glb`, `.ktx2`, `.ogg`, `.mp3`
  - _Requirements: 1.5, 13_

## Phase 1: Technical spikes (time-boxed, throwaway or minimal)

- [ ] 1.1 Pointer lock spike
  - Verify lock, release on Esc, resume prompt, behavior in Chrome, Edge, Firefox
  - _Requirements: 2.1, 2.7_

- [ ] 1.2 Audio unlock and positional audio spike
  - Verify unlock on start click, positional sound with listener updates
  - _Requirements: 10.2, 10.3, 10.4_

- [ ] 1.3 GLB pipeline spike
  - Export a small test scene from Blender with `COL_`, `INT_`, `TRG_`, `SPN_` nodes, run optimization, load with drei, confirm node names survive
  - _Requirements: 3.4, 3.5, 3.6, 16_

- [ ] 1.4 Performance spike
  - Measure frame rate, draw calls and triangles on the reference low-end machine with a representative scene (fog, 4 lights, 1 shadow light, grain/vignette overlays)
  - Replace the proposed budgets in `feasibility.md` section 6 and `design.md` section 6 with measured values
  - _Requirements: 13.1, 13.2_

- [ ] 1.5 Torn blood-paper UI style spike (static mock, no game logic)
  - Prove the ripped edge, paper texture, blood text and strike-through render well, meet 4.5:1 contrast, and cost no measurable frame time while the canvas runs
  - Choose and bundle an open-license handwriting font; add it to `ASSETS.md`
  - _Requirements: 7.1, 7.2, 7.7, 7.10_

## Phase 2: Core logic (pure TypeScript, test first)

- [ ] 2.1 Define Content Pack types and the placeholder Content Pack
  - Items, tasks, interactables, actions, puzzles, triggers, encounters, map locations, audio cues, conditions
  - Placeholder pack that exercises every system
  - _Requirements: 14.1, 14.2_

- [ ] 2.2 Implement content validation
  - Missing references, duplicate IDs, cycles, empty required text
  - [ ]* 2.2.1 Property test P13 (injected broken references are all reported)
  - _Requirements: 6.6, 14.3, 14.4_

- [ ] 2.3 Implement the store, command/effect model and condition evaluator
  - Slices as in design section 4.1; deterministic bounded evaluation
  - [ ]* 2.3.1 Property test P12 (monotonic flag conditions)
  - _Requirements: 11.1_

- [ ] 2.4 Implement collision and movement math
  - Circle vs. box/polygon on XZ, uniform grid, axis-separated sliding, substepping, step cap
  - Decision gate: review slopes, multiple floors and dynamic bodies. If needed, evaluate Rapier's kinematic character controller or `three-mesh-bvh` before continuing and record the decision here
  - [ ]* 2.4.1 Property test P7 (never inside a collider)
  - [ ]* 2.4.2 Property test P8 (frame-rate independence without collisions)
  - [ ]* 2.4.3 Property test P15 (step cap)
  - _Requirements: 2.3, 2.5, 2.6, 2.8_

- [ ] 2.5 Implement inventory and item use
  - [ ]* 2.5.1 Property tests P1 and P2
  - _Requirements: 5_

- [ ] 2.6 Implement interactables and actions
  - Examine, pick up, use item, toggle, event; refusal; single-use
  - _Requirements: 4_

- [ ] 2.7 Implement puzzles (locked-until-item, sequence, combination)
  - [ ]* 2.7.1 Property test P3 (effects at most once)
  - [ ]* 2.7.2 Property test P6 (placeholder pack fully completable)
  - _Requirements: 6_

- [ ] 2.8 Implement tasks (reveal, complete, never revert)
  - [ ]* 2.8.1 Property test P4
  - _Requirements: 7.4, 7.6_

- [ ] 2.9 Implement triggers and encounters (scheduler on game time)
  - [ ]* 2.9.1 Property test P9 (enter/exit once per crossing)
  - [ ]* 2.9.2 Property test P10 (once-only encounters)
  - _Requirements: 9_

- [ ] 2.10 Implement save, load, versioning and migration
  - [ ]* 2.10.1 Property test P5 (round trip)
  - Corrupt and wrong-version inputs return a clean new game
  - _Requirements: 11.3, 11.5, 11.7, 11.8_

- [ ] 2.11 Implement the map transform
  - [ ]* 2.11.1 Property test P11
  - _Requirements: 8.4, 8.7_

- [ ] 2.12 Checkpoint: run the quality command. All Core tests pass. Ask the owner if questions remain.

## Phase 3: Presentation shell and first-person controller

- [ ] 3.1 Boot flow: WebGL2 check, content-warning screen, start menu, loading screen with real progress, error screen
  - _Requirements: 3.1, 3.2, 3.3, 12.1, 12.2_

- [ ] 3.2 Input state, key bindings and pointer lock wrapper
  - Lock loss maps to pause with reason
  - _Requirements: 2.1, 2.2, 2.7, 12.8_

- [ ] 3.3 Player controller in R3F
  - Movement, sprint, pitch clamp, reduce-motion handling, uses Core collision
  - _Requirements: 2, 13.7_

- [ ] 3.4 World loader
  - Load GLB, register `COL_`, `INT_`, `TRG_`, `SPN_`, `LGT_`, `SND_` nodes, hide collision meshes, validate IDs against the Content Pack, handle context loss
  - _Requirements: 3.4 to 3.8_

- [ ] 3.5 Interaction targeting and prompt
  - One ray per frame, occlusion check, store update only on target change
  - _Requirements: 4_

- [ ] 3.6 Pause menu and visibility handling
  - Stop the loop when the tab is hidden or paused; pause audio and encounter time
  - _Requirements: 11.2, 13.4_

- [ ] 3.7 Checkpoint: first-person walk-through of a gray-box test scene works end to end. Run the quality command.

## Phase 4: HUD systems

- [ ] 4.1 Style system: tokens, SVG filters, seeded torn-edge generator, bundled font
  - _Requirements: 7.1, 7.2, 7.10_

- [ ] 4.2 Task List panel (torn blood-written paper)
  - Show/hide key, done marks, indicator when hidden, assistive-technology semantics, reduce-motion variant
  - _Requirements: 7_

- [ ] 4.3 Inventory panel
  - Keyboard navigation, item use flow, pickup notice
  - _Requirements: 5_

- [ ] 4.4 Map panel
  - Position and heading marker, locations, hidden-until rules, paper style
  - _Requirements: 8_

- [ ] 4.5 Settings and controls screens, persisted settings
  - _Requirements: 12.3 to 12.8_

- [ ] 4.6 Toasts, subtitle bar, fail screen
  - _Requirements: 5.8, 9.9, 10.8_

- [ ] 4.7 Checkpoint: review the HUD against requirements 5, 7, 8, 12 with a keyboard-only pass. Ask the owner for visual feedback.

## Phase 5: Audio and atmosphere

- [ ] 5.1 AudioService on Howler
  - Unlock, ambience, one-shots, positional, groups, caps, failure policy, pause/duck, throttled listener update
  - [ ]* 5.1.1 Property test P14 (concurrency cap) on the limiter logic
  - _Requirements: 10_

- [ ] 5.2 Lighting, fog and flashlight
  - Within budget, reduce-flicker support
  - _Requirements: 9.5, 9.6, 13.2_

- [ ] 5.3 EffectRunner for encounter effects
  - Lights, fog, visibility, clips, cues, text, control lock with guaranteed release
  - _Requirements: 9.2, 9.4_

- [ ] 5.4 Debug tools (dev only): encounter launcher, performance overlay, collision visualizer
  - _Requirements: 9.8, 13.8_

- [ ] 5.5 Checkpoint: placeholder encounter plays with audio, lights and fog. Run the quality command.

## Phase 6: Content and world integration (owner-driven)

- [ ] 6.1 Owner supplies or approves the village layout and the real Content Pack text, items, tasks, puzzles, encounters
  - Implementation must not author story content
  - _Requirements: 14.5_

- [ ] 6.2 Build and export the village from Blender per the pipeline; run optimization and the budget check
  - _Requirements: 3, 16_

- [ ] 6.3 Generate the map image from the Blender world and set the transform
  - _Requirements: 8.4_

- [ ] 6.4 Replace placeholders with real content; run content validation and P6
  - _Requirements: 6, 14_

- [ ] 6.5 Add real audio and update `ASSETS.md`
  - _Requirements: 10.10, 1.4_

## Phase 7: Polish, performance and compliance

- [ ] 7.1 Performance pass on the reference low-end machine; tune quality presets
  - _Requirements: 13_

- [ ] 7.2 Accessibility and comfort pass (contrast, focus, keyboard-only, reduce-motion, reduce-flicker, subtitles, content warning)
  - _Requirements: 7.7, 7.8, 12_

- [ ] 7.3 Cross-browser pass in Chrome, Edge and Firefox on the deployed URL
  - _Requirements: 13.6_

- [ ] 7.4 Manual playthrough checklist covering every requirement; fix defects
  - _Requirements: 15.5_

- [ ] 7.5 Error-path tests: no WebGL2, failed asset, corrupt save, denied pointer lock
  - _Requirements: 3, 11.5_

## Phase 8: Submission

- [ ] 8.1 Final repository audit
  - LICENSE detected by GitHub, `.kiro` present and not ignored, README complete, `ASSETS.md` complete, no Git LFS dependency, no file over 100 MB, build from a fresh clone works
  - _Requirements: 1_

- [ ] 8.2 Final deploy and live-URL check
  - _Requirements: 1.5_

- [ ] 8.3 Record the demo video (under 3 minutes) showing the game on the device it was built for
  - Original or licensed audio only. Open with who it is for and why the UI design matters. Show the Task List, inventory, map and an encounter working end to end
  - Upload to YouTube as public
  - _Requirements: Kiroween rules_

- [x] 8.4 Write the Kiro usage write-up (`KIRO.md`; owner adds a personal sentence in section 6)
  - Specs vs. vibe coding, steering, hooks, MCP, property-based tests (P1 to P15), sub-agents, IDE vs. CLI notes
  - _Requirements: Kiroween rules_

- [ ]* 8.5 Optional bonus items: public blog post, #KiroweenHackathon26 social post
  - _Requirements: Kiroween rules_

- [ ] 8.6 Submit on Devpost before **Dec 4, 2026, 2:00 PM PT** (aim for 24 hours earlier)

## Cut List (drop in this order if time runs short)

1. Optional bonus posts (8.5)
2. Gradual map reveal (keep static map)
3. Combination-entry puzzle form (keep locked-until-item and sequence)
4. Quality presets beyond two
5. Sprint
6. Post-processing of any kind (keep fog, lights and CSS overlays)
7. Look-based triggers (keep enter/exit)

Never cut: LICENSE, `.kiro`, deployed URL, demo video, Kiro write-up, content warning, pointer-lock pause handling, save validation.

## Journey slice

- [x] Road network with correct route and 8 dead-end branches, terrain with hills and a river, bridge (pure TS, tested)
- [x] Per-place rain and fog, dark night scene, 3 pooled lights
- [x] Walk-only-on-roads constraint, live map (follows the hero, red route, green other roads, trail, distance to go)
- [x] Long journey task (7 steps) between the map task and the village; each step reaction listed in story.md
- [ ] Not yet checked in a real browser (frame rate, look of the scene, map readability). Do a manual walk from the house to the village.
