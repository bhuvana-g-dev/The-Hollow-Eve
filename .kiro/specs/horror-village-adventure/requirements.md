# Requirements Document

## Introduction

A browser-based, single-player, first-person 3D horror adventure set in a village. The player explores, interacts with objects, collects items, solves puzzles, and survives scripted horror encounters. A map, an inventory, and a task list styled as torn paper with blood-written text support play.

This is a **Kiroween 2026 Costume Contest** entry. The haunting user interface must be polished and must serve gameplay.

**Content boundary.** This specification defines systems only. It contains no story. Village names, characters, creatures, dialogue, task wording, item names, puzzle solutions and endings are supplied by the owner as content data. Where this document needs an example, it uses placeholders such as `<TASK_TEXT>` or `<ITEM_ID>`. Implementations must not invent narrative content.

**Glossary**

- **Game**: the whole application.
- **Player**: the first-person controller and camera.
- **Interactable**: a world object the player can act on.
- **Content Pack**: owner-supplied data files describing items, tasks, puzzles, triggers, encounters, map data and audio cues.
- **Trigger Volume**: an invisible region that fires an event when the player enters it.
- **Encounter**: a scripted horror event started by a trigger or puzzle outcome.
- **HUD**: DOM-based overlay UI drawn above the 3D canvas.
- **Task List**: the torn-paper, blood-written objective list.
- **Placeholder**: a clearly marked stand-in for owner-supplied content.

Acceptance criteria use EARS style (WHEN / WHILE / IF ... THEN the system SHALL ...).

---

## Requirement 1: Submission compliance and project foundation

**User Story:** As the team, I want the repository and deployment to meet Kiroween 2026 rules, so that the submission is eligible.

#### Acceptance Criteria

1. THE repository SHALL contain an open-source LICENSE file at its root that GitHub detects.
2. THE repository SHALL contain a `/.kiro` directory at its root with specs, hooks and steering, and no ignore file SHALL list `.kiro` or any of its sub-folders.
3. THE repository SHALL contain all source code, assets and written instructions needed to install, run and build the Game.
4. THE repository SHALL contain an asset ledger listing every third-party asset with its author, source and license.
5. THE Game SHALL be deployed to a publicly reachable URL that runs the same build as the repository.
6. THE repository SHALL NOT use Git LFS for assets required to run the Game.
7. THE README SHALL state supported browsers, controls, how to run locally, and how to build.

## Requirement 2: First-person movement and camera

**User Story:** As a player, I want to look and move naturally in first person, so that exploring feels immersive.

#### Acceptance Criteria

1. WHEN the player clicks the start control, THE Game SHALL request pointer lock and begin first-person control.
2. WHILE pointer lock is active, THE Player SHALL rotate the camera from mouse movement with pitch clamped to prevent flipping.
3. WHILE a movement key is held, THE Player SHALL move relative to the camera heading at a configured walking speed independent of frame rate.
4. WHILE the sprint key is held and sprinting is allowed, THE Player SHALL move at the configured sprint speed.
5. WHEN the Player moves toward a solid collider, THE Game SHALL prevent penetration and SHALL slide the Player along the surface instead of stopping dead.
6. THE Player SHALL remain within the walkable bounds of the world and SHALL NOT fall through the ground.
7. WHEN pointer lock is lost for any reason, THE Game SHALL pause and SHALL show a resume prompt.
8. WHEN a long frame occurs (for example after a tab switch), THE Game SHALL cap the simulation step so that the Player cannot tunnel through a collider.
9. WHERE the reduce-motion setting is on, THE Game SHALL disable head bob and camera shake.

## Requirement 3: World loading

**User Story:** As a player, I want the village to load reliably with feedback, so that I know the game is working.

#### Acceptance Criteria

1. WHEN the Game starts, THE Game SHALL check for WebGL2 support and SHALL show a clear unsupported-browser screen if it is missing.
2. WHILE assets are loading, THE Game SHALL show a loading screen with real progress.
3. IF an asset fails to load, THEN THE Game SHALL show an error message naming the failed asset category and SHALL offer a retry.
4. THE world SHALL be loaded from GLB files exported from Blender.
5. WHEN a GLB contains nodes named with the collision prefix, THE Game SHALL use them as collision geometry and SHALL NOT render them.
6. WHEN a GLB contains nodes named with the interactable, trigger or spawn prefixes, THE Game SHALL register them as the matching game objects using their node names as IDs.
7. IF a collision, interactable or trigger node references an ID missing from the Content Pack, THEN THE Game SHALL report the error in development and SHALL ignore the node in production.
8. IF the WebGL context is lost, THEN THE Game SHALL pause and SHALL show a recovery message.

## Requirement 4: Interaction system

**User Story:** As a player, I want to interact with objects I look at, so that I can open, take, use and examine things.

#### Acceptance Criteria

1. WHILE the Player looks at an Interactable within its interaction range, THE HUD SHALL show an interaction prompt with the action label and key.
2. WHEN the Player looks away or moves out of range, THE HUD SHALL hide the prompt.
3. WHEN the Player presses the interact key while an Interactable is targeted, THE Game SHALL run that Interactable's configured action.
4. THE Game SHALL support these action kinds: examine (show text), pick up (add item), use item (consume or check an item), toggle (open/close, on/off), and trigger event.
5. IF an action requires an item or flag the Player lacks, THEN THE Game SHALL show the configured refusal text and SHALL NOT change state.
6. WHEN an Interactable is single-use and has been used, THE Game SHALL disable its prompt and action.
7. THE interaction target test SHALL run at most once per frame and SHALL NOT allocate new objects per frame.
8. IF an obstacle lies between the Player and the Interactable, THEN THE Game SHALL NOT target it.

## Requirement 5: Inventory

**User Story:** As a player, I want to collect and review items, so that I can use them to progress.

#### Acceptance Criteria

1. WHEN the Player picks up an item, THE Game SHALL add it to the inventory and SHALL remove or disable the world object.
2. WHEN the inventory key is pressed, THE HUD SHALL open the inventory and SHALL release pointer lock or otherwise suspend look control.
3. THE inventory SHALL show each item's name, icon or image, and description from the Content Pack.
4. THE inventory SHALL NOT contain duplicate entries for a unique item.
5. WHEN the Player selects an item and targets a compatible Interactable, THE Game SHALL apply the item according to the Content Pack.
6. IF an item is consumed by an action, THEN THE Game SHALL remove it from the inventory exactly once.
7. THE inventory SHALL support keyboard navigation and a visible focus state.
8. WHEN an item is added, THE HUD SHALL show a short, non-blocking notice.

## Requirement 6: Puzzles

**User Story:** As a player, I want puzzles that respond to my actions, so that progress requires thought.

#### Acceptance Criteria

1. THE Game SHALL define puzzles as data: a set of conditions (items held, flags set, Interactable states) and a set of effects (set flag, grant item, change Interactable state, start Encounter, complete task).
2. WHEN all conditions of a puzzle become true, THE Game SHALL apply its effects exactly once.
3. THE Game SHALL support at least these puzzle forms: locked-until-item, ordered sequence of interactions, and combination entry.
4. WHILE a puzzle is unsolved, THE Game SHALL NOT apply its effects.
5. THE puzzle state SHALL be included in saved progress.
6. IF puzzle data is cyclic or references a missing ID, THEN THE content validation SHALL fail in development and in the test suite.
7. THE Game SHALL NOT make any puzzle impossible to complete through ordinary play, regardless of the order in which independent interactions are performed.

## Requirement 7: Task List (torn, blood-written paper)

**User Story:** As a player, I want a task list that looks like a torn, blood-written note, so that objectives are clear and the UI sets the mood.

#### Acceptance Criteria

1. THE Task List SHALL render each task from the Content Pack as handwritten-style text on a torn-paper surface with irregular ripped edges.
2. THE blood-written effect SHALL be produced with CSS, SVG or canvas techniques that do not cost WebGL frame time.
3. WHEN the task list key is pressed, THE HUD SHALL show or hide the Task List.
4. WHEN a task becomes completed, THE Task List SHALL mark it visibly (for example a strike-through or smear) and SHALL NOT remove it silently.
5. WHEN a task becomes active or completed while the Task List is hidden, THE HUD SHALL show a brief, non-blocking indicator.
6. THE Task List SHALL display only tasks that are currently revealed by the Content Pack's rules.
7. THE task text SHALL meet a minimum contrast ratio of 4.5:1 against the paper surface at default settings.
8. THE Task List SHALL be exposed to assistive technology as a list with each task's completion state conveyed in text (not by color alone).
9. WHERE the reduce-motion setting is on, THE Task List SHALL NOT use animated drips or flicker.
10. THE font used for the handwriting style SHALL be open-licensed and bundled with the application (no runtime third-party font requests).
11. THE Task List SHALL show placeholder text from the Content Pack only. The implementation SHALL NOT invent task wording.

## Requirement 8: Map

**User Story:** As a player, I want a map of the village, so that I can orient myself.

#### Acceptance Criteria

1. WHEN the map key is pressed, THE HUD SHALL show or hide the map.
2. THE map SHALL show the Player's position and facing direction, updated while the map is open.
3. THE map SHALL show locations defined in the Content Pack with labels from the Content Pack.
4. THE map image SHALL be generated from the Blender world (top-down render) or from world data, and its coordinates SHALL map to world coordinates by a documented transform.
5. WHERE the Content Pack marks a location as hidden, THE map SHALL NOT show it until the Content Pack's reveal condition is met.
6. THE map visuals SHALL match the torn-paper style of the Task List.
7. IF the map transform is applied to any in-bounds world position, THEN THE result SHALL lie within the map image bounds.

## Requirement 9: Horror encounters and atmosphere

**User Story:** As a player, I want tense, unsettling moments, so that the game feels like horror.

#### Acceptance Criteria

1. THE Game SHALL support Trigger Volumes that fire events when the Player enters, leaves, or looks toward them.
2. THE Game SHALL run an Encounter as an ordered list of steps from the Content Pack. Supported step kinds: play audio cue, change a light (flicker, dim, off, on), change fog, show or hide a world object, play an animation clip, wait, show text, and set flag.
3. WHEN an Encounter is marked once-only and has run, THE Game SHALL NOT run it again.
4. WHILE an Encounter plays, THE Game SHALL keep the Player's ability to look and move unless the step kind explicitly locks control.
5. THE Game SHALL use fog and a limited set of dynamic lights to create darkness, within the performance budget.
6. WHERE the reduce-flicker setting is on, THE Game SHALL replace light flicker with a slow, low-contrast change and SHALL NOT produce more than three luminance flashes per second.
7. IF the Content Pack defines an entity that moves, THEN THE entity behaviors SHALL come from a small set of named behaviors in the Content Pack. (Pursuit behavior is NOT in the first milestone; see Open Questions.)
8. THE Game SHALL provide a debug mode, disabled in production, that can fire any Encounter by ID.
9. IF the Player has a defined fail state in the Content Pack, THEN THE Game SHALL show the fail screen and SHALL offer restart from the last checkpoint.

## Requirement 10: Audio

**User Story:** As a player, I want sound that builds dread, so that the world feels alive.

#### Acceptance Criteria

1. THE Game SHALL play audio through a single audio service built on Howler.js.
2. WHEN the player first clicks the start control, THE audio service SHALL unlock audio before any sound is requested.
3. THE audio service SHALL support looping ambience, one-shot sounds, and positional sounds attached to world positions.
4. WHILE a positional sound plays, THE audio service SHALL update the listener position and orientation from the Player.
5. THE Game SHALL provide separate master, music and effects volume controls that persist between sessions.
6. WHEN the Game is paused, THE audio service SHALL pause or duck all sounds, and SHALL resume them when play resumes.
7. IF an audio file fails to load, THEN THE Game SHALL continue without that sound and SHALL log a warning.
8. WHERE subtitles are enabled, THE HUD SHALL show a text caption for each sound cue that the Content Pack marks as caption-worthy.
9. THE audio service SHALL limit the number of simultaneous sounds to a configured maximum.
10. ALL audio SHALL be original, public domain, or licensed for this use, and SHALL appear in the asset ledger.

## Requirement 11: Game state, pause and saving

**User Story:** As a player, I want to pause and resume without losing progress, so that I can play across sessions.

#### Acceptance Criteria

1. THE Game SHALL keep game state (flags, inventory, tasks, puzzle state, Interactable state, Encounter history, player position) in a store separate from rendering components.
2. WHEN the pause key is pressed or pointer lock is lost, THE Game SHALL stop simulation, show the pause menu, and keep the current state.
3. WHEN a checkpoint is reached or the Game is paused, THE Game SHALL save progress to `localStorage`.
4. WHEN the Game starts and a valid save exists, THE start menu SHALL offer "Continue" and "New game".
5. IF the saved data is corrupt or has an incompatible version, THEN THE Game SHALL discard it, SHALL start a new game, and SHALL NOT crash.
6. WHEN the player chooses "New game", THE Game SHALL ask for confirmation before erasing existing progress.
7. FOR ALL valid game states, saving then loading SHALL produce an equivalent state (round-trip).
8. THE save data SHALL contain a schema version.

## Requirement 12: Menus, settings and accessibility

**User Story:** As a player, I want clear menus and comfort options, so that I can play safely and comfortably.

#### Acceptance Criteria

1. THE Game SHALL show a content-warning screen on first launch that mentions horror themes and flashing light, and SHALL require the player to continue.
2. THE start menu SHALL offer start/continue, settings, and controls.
3. THE settings menu SHALL offer: volume controls, mouse sensitivity, invert-Y, field of view within a safe range, quality preset, reduce-motion, reduce-flicker, and subtitles.
4. THE Game SHALL persist settings between sessions.
5. THE HUD text SHALL be at least a minimum readable size at 1080p and SHALL scale with a UI-scale setting.
6. EVERY menu SHALL be operable with keyboard alone and SHALL show a visible focus state.
7. THE Game SHALL respect the operating system `prefers-reduced-motion` setting as the default for reduce-motion.
8. THE controls screen SHALL list the current key bindings.

## Requirement 13: Performance and compatibility

**User Story:** As a judge or player, I want the game to run smoothly on an ordinary computer, so that I can evaluate it.

#### Acceptance Criteria

1. THE Game SHALL target 60 FPS and SHALL NOT drop below 30 FPS on the reference low-end machine defined in the design, at the default quality preset.
2. THE Game SHALL stay within the draw-call, triangle, light and texture budgets in the design document.
3. THE Game SHALL provide at least two quality presets that change resolution scale, shadow use, and post-effects.
4. WHILE the browser tab is hidden, THE Game SHALL pause rendering and simulation.
5. THE Game SHALL release GPU resources (geometries, materials, textures) it no longer needs.
6. THE production build SHALL run in current Chrome, Edge and Firefox on desktop.
7. THE Game SHALL NOT allocate new objects inside per-frame update loops in hot paths (movement, interaction targeting, audio listener update).
8. A development-only performance overlay SHALL show FPS, draw calls and triangle count.

## Requirement 14: Content separation and validation

**User Story:** As the owner, I want all story content in data files, so that I control the narrative and the engine stays generic.

#### Acceptance Criteria

1. THE Game SHALL load items, tasks, puzzles, Interactables, triggers, Encounters, map locations and audio cues from the Content Pack.
2. THE repository SHALL ship with a Content Pack that contains only clearly labelled placeholders, enough to demonstrate every system.
3. THE test suite SHALL validate the Content Pack and fail if any ID reference is missing, duplicated, or cyclic.
4. THE test suite SHALL fail if a required text field is empty.
5. WHEN the owner replaces placeholder content with real content, THE Game SHALL work without code changes.

## Requirement 15: Quality and testing

**User Story:** As the team, I want automated tests for game logic, so that regressions are caught early and the Kiro write-up can show property-based testing.

#### Acceptance Criteria

1. THE game logic modules (inventory, tasks, puzzles, flags, triggers, collision math, map transform, save/load, audio mixing rules) SHALL be testable without a browser or WebGL.
2. THE test suite SHALL include property-based tests for the properties listed in the design document.
3. THE build SHALL fail the type check if there are type errors.
4. A single command SHALL run lint, type check, tests and the asset-budget check.
5. THE repository SHALL include a manual playthrough checklist covering every requirement.

## Requirement 16: Asset pipeline

**User Story:** As the team, I want a repeatable asset process, so that models and textures stay within budget.

#### Acceptance Criteria

1. THE repository SHALL document how to export from Blender to GLB, including naming conventions and units.
2. THE asset pipeline SHALL compress geometry and textures and SHALL write results to the folder served by the app.
3. THE budget check SHALL fail when any single asset or the initial download exceeds its configured limit.
4. THE source Blender files SHALL be kept outside the served folder, and large source files SHALL NOT be committed if they exceed the host's file-size limit.

---

## Out of Scope (first release)

- Mobile and touch controls, gamepad support
- Multiplayer, accounts, backend services
- Rigid-body physics
- Procedural world generation
- Voice acting or localization
- Any story, character or creature invented by the tooling

## Open Questions (owner decisions required)

See section 7 of `feasibility.md`. Requirements 6, 8, 9 and 14 depend on answers to questions 2 to 5.
