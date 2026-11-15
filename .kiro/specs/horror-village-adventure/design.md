# Design Document

Companion to `requirements.md` and `feasibility.md`. Interface sketches below are design notes, not implementation code.

## 1. Architecture overview

Three layers with one-way dependencies: **Content** (data) feeds **Core** (pure TypeScript rules and state), which is read by **Presentation** (R3F scene, DOM HUD, audio).

```
 Content Pack (TS/JSON data, owner-supplied)
        |
        v
 Core (no React, no Three, no DOM)
   - store (Zustand vanilla store)
   - systems: inventory, tasks, puzzles, triggers, encounters, flags, save
   - math: collision, map transform
        |                         ^
        v                         | events / commands
 Presentation
   - Scene (R3F): world, player, interactables, triggers, lights, fog
   - HUD (DOM): prompt, task list, inventory, map, menus
   - AudioService (Howler)
```

Rules:

- Core imports nothing from `three`, `react`, `howler` or the DOM. This keeps it unit-testable and property-testable.
- Presentation sends **commands** to Core (for example `interact(id)`) and reads **state**. It never mutates state directly.
- Core emits **effects** (for example `playCue`, `setLight`) that presentation adapters consume. Core never calls presentation.
- Per-frame data (position, heading, ray target) is held in refs or plain mutable objects, not React state.

## 2. Technology and versions

| Item | Decision |
| --- | --- |
| Build | Vite + TypeScript (strict) |
| UI | React 19 |
| 3D | three + `@react-three/fiber` 9.x + `@react-three/drei` 10.x |
| State | Zustand (vanilla store created once; React hooks read it with selectors; `persist`-style save handled by Core's own save module for versioning control) |
| Audio | Howler.js behind `AudioService` |
| Tests | Vitest + fast-check |
| Asset tooling | `@gltf-transform/cli` (dev), Blender (source) |
| Physics | None initially (custom collision). Rapier only after the decision gate. |

Exact versions are pinned at scaffold time after confirming peer ranges (R3F 9 pairs with React 19, drei 10 with R3F 9).

## 3. Repository layout (planned)

```
.kiro/
  specs/horror-village-adventure/   (this spec)
  steering/                         (project conventions)
  hooks/                            (automation)
src/
  core/        store, systems, math, save, validation (pure TS)
  content/     placeholder Content Pack (owner replaces)
  scene/       R3F components: World, Player, Interactables, Triggers, Lighting
  hud/         DOM components: Prompt, TaskList, Inventory, Map, Menus, Notices
  audio/       AudioService
  input/       key bindings, pointer lock handling
  styles/      CSS, SVG filter defs, fonts (bundled)
  debug/       dev-only overlays and encounter launcher
public/
  models/      optimized GLB
  audio/       compressed audio
  textures/    KTX2, map image
assets-src/    Blender files and source audio (outside public/)
scripts/       asset optimization and budget check
tests/         Vitest and fast-check
ASSETS.md      license ledger
LICENSE
README.md
```

## 4. Core design

### 4.1 State

One store, split into slices. All slices serialize to the save file.

| Slice | Contents |
| --- | --- |
| `session` | phase (`boot`, `warning`, `menu`, `loading`, `playing`, `paused`, `failed`), paused reason |
| `flags` | set of string flags |
| `inventory` | ordered list of item IDs, selected item |
| `tasks` | status per task ID: `hidden`, `active`, `done` |
| `interactables` | per-ID state: `used`, `toggled`, custom state key |
| `puzzles` | per-ID progress (sequence index, entered combination) and `solved` |
| `encounters` | per-ID `hasRun`, and running encounter instances (not persisted mid-run) |
| `player` | last checkpoint ID, last safe position and heading (written on save only) |
| `settings` | volumes, sensitivity, invert-Y, FOV, quality, reduce-motion, reduce-flicker, subtitles, UI scale, key bindings |

### 4.2 Command and effect model

- `dispatch(command)` applies a pure reducer-style function `(state, command, content) -> { state, effects }`.
- Commands: `interact`, `pickUp`, `useItem`, `enterTrigger`, `exitTrigger`, `completeTask`, `setFlag`, `advanceEncounter`, `checkpoint`, `newGame`, `load`.
- Effects: `playCue`, `stopCue`, `setLight`, `setFog`, `setVisible`, `playClip`, `showText`, `toast`, `lockControl`, `saveNow`.
- Effects are plain objects consumed by presentation adapters. This allows tests to assert on effects without rendering.

### 4.3 Content Pack schema (sketch)

```
Item          { id, name, description, icon?, unique }
Task          { id, text, revealWhen: Condition, completeWhen: Condition }
Interactable  { id, label, range, actions: Action[], singleUse }
Action        { kind: examine|pickUp|useItem|toggle|event, requires?: Condition, refusalText?, effects: Effect[] }
Puzzle        { id, kind: lockedUntilItem|sequence|combination, conditions, effects, data }
Trigger       { id, on: enter|exit|look, once, effects: Effect[] }
Encounter     { id, once, steps: Step[] }
Step          { kind: cue|light|fog|visible|clip|wait|text|flag, params }
MapLocation   { id, label, worldPos, hiddenUntil?: Condition }
AudioCue      { id, file, loop, positional?, volumeGroup, caption? }
Condition     { allOf|anyOf|not: ..., hasItem, flag, interactableState, taskDone }
```

All story text lives in `text`, `label`, `name`, `description` and `caption` fields. The shipped pack uses `<PLACEHOLDER_...>` values.

### 4.4 Validation

`validateContent(pack)` returns a list of problems: missing references, duplicate IDs, cyclic reveal/complete conditions, empty required text, and puzzles with unreachable conditions (see property P6). It runs in tests and in development at startup.

### 4.5 Puzzles and tasks

- A puzzle is evaluated after every command that changes state it depends on. When its conditions become true and `solved` is false, effects apply and `solved` becomes true (idempotent).
- Task status derives from conditions: `hidden -> active` when `revealWhen` holds, `active -> done` when `completeWhen` holds. A `done` task never reverts.
- Evaluation order is deterministic (sorted by ID) and bounded (fixed-point iteration with an iteration cap) so effects that set flags cannot loop forever.

### 4.6 Collision (no physics engine)

- World colliders come from GLB nodes with the collision prefix, converted at load time into 2D shapes on the XZ plane (axis-aligned boxes and convex polygons), stored in a uniform grid for fast lookup.
- The Player is a circle (capsule projected to XZ) with a fixed radius.
- Movement per step: attempt X then Z (axis-separated), resolve penetration by pushing out along the contact normal, giving sliding. Step length is capped so one step is smaller than the thinnest collider (substepping).
- Height: ground height comes from a heightfield or per-region constant; the Player is snapped to it. Stairs and slopes are out of scope unless the world requires them (open question).
- Decision gate: if the world needs slopes, multi-level floors or dynamic bodies, evaluate Rapier's kinematic character controller or `three-mesh-bvh` before expanding the custom system.

### 4.7 Interaction targeting

- One ray from the screen center per frame, against a small list of interactable bounding shapes (not the whole scene).
- Occlusion test against collider geometry to satisfy "no targeting through walls".
- Result written to a mutable ref. The store is updated only when the target ID changes, so React re-renders only on change.

### 4.8 Triggers

- Trigger Volumes are boxes or spheres. The system tests the Player position against volumes in a grid cell neighborhood and fires `enter` and `exit` on state change.
- `look` triggers test the angle between camera forward and the direction to a target, with a distance limit and an occlusion test.

### 4.9 Encounters

- An encounter is a small state machine: `idle -> running(stepIndex) -> done`.
- A scheduler advances steps using game time (not wall time), so pausing freezes encounters.
- Steps emit effects. `wait` uses the scheduler. `lockControl` steps must be paired with a release, and the scheduler releases control on encounter end or failure.

### 4.10 Save and load

- Save record: `{ version, savedAt, flags, inventory, tasks, interactables, puzzles, encounters(hasRun), player }`.
- `load` validates shape and version. Unknown or invalid data returns `null`, and the Game starts new.
- Migrations: one function per version bump.

### 4.11 Map transform

- Documented affine transform from world XZ to map image pixels, derived from the top-down render's world bounds and image size.
- Pure functions: `worldToMap` and its inverse `mapToWorld`.

## 5. Presentation design

### 5.1 Scene (R3F)

- `<Canvas>` configured with a device-pixel-ratio cap from the quality preset, antialiasing from the preset, and `frameloop` stopped while paused or hidden.
- `World` loads GLB via drei `useGLTF` with Draco/Meshopt and KTX2 decoders. Spatial loading is split into areas where the size budget requires it.
- `Player` reads input state (a plain object updated by key and mouse listeners), steps movement in `useFrame` using a capped delta, and writes the camera.
- `Interactables`, `Triggers` and `Lighting` are built from the Content Pack plus GLB node names.
- Lighting: baked lightmaps or baked vertex colors from Blender as the base. At most four dynamic lights (for example a player flashlight, flickering lamps, and encounter lights). At most one shadow-casting light. Fog is exponential and tuned per area.
- Encounter effects (`setLight`, `setFog`, `setVisible`, `playClip`) are applied by an `EffectRunner` component that subscribes to the effect queue.

### 5.2 HUD (DOM)

- A fixed-position layer above the canvas, using `pointer-events: none` except for open panels.
- Components: `Crosshair`, `InteractionPrompt`, `Toast`, `TaskList`, `InventoryPanel`, `MapPanel`, `PauseMenu`, `StartMenu`, `SettingsMenu`, `ControlsScreen`, `ContentWarning`, `LoadingScreen`, `ErrorScreen`, `FailScreen`, `SubtitleBar`.
- Panels that need the mouse (inventory, map, menus) release pointer lock on open and request it again on close.

### 5.3 Torn blood-paper style system

Implemented with CSS, SVG and a small amount of canvas. No WebGL cost.

| Effect | Technique |
| --- | --- |
| Ripped edges | `clip-path: polygon(...)` with an irregular edge generated once from a seeded random function (so it is stable across renders), plus an SVG `feTurbulence` + `feDisplacementMap` filter for fibrous roughness |
| Paper texture and stains | Layered background images (small, compressed) and CSS blend modes |
| Blood-written text | Handwriting-style bundled open-license font, dark red fill, subtle `text-shadow`, SVG filter for edge irregularity, optional drip elements as absolutely positioned SVG paths |
| Completed task | Strike-through or smear drawn with an SVG path, plus text "(done)" for assistive technology |
| Motion | Drips and flicker are CSS animations disabled by reduce-motion |
| Accessibility | Semantic list markup, real text (not images of text), contrast of at least 4.5:1, visible focus |

The same style tokens (CSS custom properties) are shared by Task List, Map, Inventory and menus, so the UI reads as one visual identity.

### 5.4 Input

- Key bindings stored in settings, with defaults from the feasibility assumptions. Handlers use `KeyboardEvent.code`.
- A single `InputState` object holds held keys and mouse deltas. Handlers add listeners once and remove them on unmount.
- Pointer lock wrapper handles `pointerlockchange` and `pointerlockerror`, mapping loss of lock to a pause with reason `pointerLockLost`.

### 5.5 AudioService

- API: `unlock()`, `playAmbient(id)`, `playOneShot(id)`, `playAt(id, position)`, `stop(id)`, `setListener(position, forward)`, `setVolume(group, value)`, `pauseAll()`, `resumeAll()`.
- Listener update is throttled (for example 30 Hz) and uses reusable vectors.
- Concurrency cap with priority-based eviction.
- Failure policy: any load or play failure logs a warning and returns without throwing.
- Captions are emitted as effects so the HUD can show subtitles.

## 6. Performance design

| Area | Technique |
| --- | --- |
| Draw calls | Merge static meshes per material in Blender, share materials, use `InstancedMesh` for repeated props, texture atlases |
| Geometry | Meshopt or Draco compression, level-of-detail for large props if the budget needs it |
| Textures | KTX2 (Basis), 1024 px default and 2048 px only for hero assets, mipmaps |
| Lighting | Baked base lighting, few dynamic lights, one shadow caster at most |
| Culling | Frustum culling on, areas split so distant areas are not rendered, fog far plane matched to camera far plane |
| React | No per-frame setState. Zustand selectors. HUD components memoized. |
| GC | Reusable vectors and temp objects in hot paths |
| Rendering | DPR cap by preset, stop the loop when hidden |
| Post-effects | Off by default on the low preset. Prefer CSS overlays for vignette and grain. |
| Loading | Preload the first area, stream the rest behind the loading screen, show real progress |

**Reference low-end machine** (to be fixed by the owner): a recent laptop with integrated graphics, 8 GB RAM, Chrome, 1080p. Budgets are in `feasibility.md` section 6 and are replaced with measured values after the spike.

## 7. Asset pipeline

1. Model in Blender using metric units, Y-up export, applied transforms.
2. Naming conventions (prefixes): `COL_` collision, `INT_` interactable, `TRG_` trigger, `SPN_` spawn point, `LGT_` dynamic light anchor, `SND_` positional sound anchor. The prefix is stripped to produce the ID.
3. Export GLB. Run `scripts/optimize` (gltf-transform: dedupe, prune, resize textures, Meshopt/Draco, KTX2).
4. Output goes to `public/models`. `scripts/check-budget` fails if any file or the initial set exceeds limits.
5. Audio converted to compressed formats. Sources stay in `assets-src/`.
6. Every asset gets a row in `ASSETS.md`.

## 8. Error handling

| Failure | Behavior |
| --- | --- |
| No WebGL2 | Unsupported-browser screen with browser guidance |
| Context lost | Pause, message, attempt restore on `webglcontextrestored` |
| GLB or texture load failure | Error screen naming the area, retry button |
| Audio load failure | Continue silently, log warning |
| Save corrupt or wrong version | Discard, start new, show a small notice |
| Content reference missing | Dev: throw with ID and path. Production: skip the entry and log |
| Pointer lock denied | Show "click to play" prompt again |
| Uncaught React error | Error boundary shows a restart screen and keeps the last save |

## 9. Testing strategy

- **Unit tests** (Vitest): reducers, condition evaluation, task derivation, save migrations.
- **Property-based tests** (fast-check): see section 10.
- **Content validation test**: runs `validateContent` on the shipped pack.
- **Manual checklist**: playthrough for rendering, audio, pointer lock and performance (the parts that cannot run headless).
- **Browser verification**: use a browser-automation MCP (for example Chrome DevTools MCP) during development to check the loaded page, console errors and frame metrics. This is a development aid and does not replace the manual checklist.

## 10. Correctness properties

| ID | Property | Requirement |
| --- | --- | --- |
| P1 | For any sequence of valid commands, an item ID appears at most once in the inventory if the item is unique. | 5.4 |
| P2 | Picking up then consuming an item leaves the inventory with one fewer entry, and consuming again fails without change. | 5.6 |
| P3 | A puzzle's effects are applied at most once, regardless of command order or repetition. | 6.2 |
| P4 | A task in `done` never returns to `active` or `hidden`. | 7.4 |
| P5 | `load(save(state))` equals `state` for every valid state. | 11.7 |
| P6 | For the shipped Content Pack, every puzzle and task is completable: there is an ordering of interactions that completes all of them. Independent interactions can be performed in any order. | 6.7 |
| P7 | For any Player position and movement vector with step length below the collider thickness, the new position never lies inside a collider. | 2.5 |
| P8 | Movement is deterministic and frame-rate independent: moving for time T with many small steps ends within a small tolerance of moving with a few larger steps (when no collisions occur). | 2.3 |
| P9 | Trigger enter fires once per entry and exit once per exit, for any path through a volume. | 9.1 |
| P10 | A once-only Encounter runs at most once across any command sequence and across save and load. | 9.3 |
| P11 | `worldToMap` of any in-bounds world position lies inside the map image, and `mapToWorld(worldToMap(p))` is approximately `p`. | 8.7 |
| P12 | Condition evaluation is monotonic for flags and items that are never removed: once a flag-only condition is true it stays true. | 6.4 |
| P13 | Content validation reports every injected broken reference (missing, duplicate, cyclic) in a generated pack. | 14.3 |
| P14 | The audio concurrency limiter never exceeds the maximum active sounds for any sequence of play requests. | 10.9 |
| P15 | The simulation step cap holds: for any frame delta, the applied step is at most the configured maximum. | 2.8 |

## 11. Kiro usage plan (supports the submission write-up)

| Kiro feature | Use in this project |
| --- | --- |
| Specs | This spec set. Iterate with the agent when requirements change, and record how that differed from vibe coding. |
| Steering | `.kiro/steering/` files for: tech stack and pinned versions, Core/Presentation separation rules, naming conventions for Blender nodes, "no invented story content" rule, performance budget rules, style tokens for the HUD. |
| Hooks | Examples: run tests and type check on save of `src/core/**`; run asset-budget check when `public/models/**` changes; remind to update `ASSETS.md` when a new asset is added. |
| MCP | Browser automation (for example Chrome DevTools MCP) for console and performance checks, and docs lookup for R3F/drei. Configure only when the owner approves. |
| Property-based testing | Properties P1 to P15 above. |
| Custom agents / sub-agents | Optional. Use for parallel tasks such as the content validator and the save module once specs are locked. |
| Kiro IDE vs CLI | Note which was used for which task for the write-up. |

## 12. Deployment

- Static build (`vite build`) to a static host. The Vite `base` is set for the chosen host.
- Confirm the host serves `.glb`, `.ktx2`, `.ogg` and `.mp3` with correct types and gzip/brotli where applicable.
- Deploy a skeleton in week one. Check the live URL after each milestone.
- Keep repository files under host limits (GitHub: 100 MB per file).
