# Feasibility Analysis: Browser 3D Horror Adventure

Status: Draft for review. No application code, package installs, or UI exist yet.

## 1. Verdict

The proposed stack is feasible for a desktop-browser, first-person horror game of village scale. Two things decide whether it ships: scope discipline (the submission window is about five weeks) and a strict performance and asset budget. The stack itself is not the bottleneck.

## 2. Kiroween 2026 rules that constrain the build

Source: https://kiroween.devpost.com/ and https://kiroween.devpost.com/rules (read during this analysis).

| Rule | Consequence for this project |
| --- | --- |
| Category: **Costume Contest** = any app with a "haunting user interface that's polished and unforgettable" using spooky design that enhances function. | The torn, blood-written task list, inventory, map and HUD are the judged centerpiece. They must be functional, not decoration. |
| Submission Period: Oct 30 to **Dec 4, 2026, 2:00 PM PT**. Only new projects; work started before Oct 30 is ineligible. | First project commit must be dated on or after Oct 30, 2026. Disclose any pre-existing code or assets. |
| Public **GitHub** repo (not GitLab/Bitbucket) with a detectable open-source LICENSE file. | Add a LICENSE at the repo root. All source and assets must be in the repo. |
| `/.kiro` at repo root, never in `.gitignore`. | Specs, hooks and steering are committed. Do not add `.kiro` to any ignore file. |
| Working app URL. | Needs static hosting. A large asset payload must still load for judges. |
| Demo video: under 3 min, public on YouTube, shows the project working on its target device, no copyrighted music. | Plan a capture path early. All audio must be original, licensed, or public domain. |
| Write-up on how Kiro was used (IDE/CLI/Web/Crew, custom agents, hooks, specs vs vibe coding, steering, MCP, property-based testing, powers). | Treat Kiro features as deliverables. This spec, steering, hooks, MCP and PBT tasks exist partly for this. |
| Judging: Potential Impact, Technological Implementation (depth of Kiro use), Design, Innovation, Presentation. | Design and Technological Implementation are the strongest levers for a game. Impact is the weakest, so the video must state who the game is for. |
| Third-party SDKs, APIs, data and assets need authorization. | Track the license for every model, texture, font and sound. |
| Optional bonus prizes (blog post, #KiroweenHackathon26 social post, Best Demo). | Low-cost extras. Not part of the build scope. |

Note: the supplied video summary describes the earlier Kiroween event. The 2026 rules above are newer (Kiro Crew, powers, required Kiro write-up, license and `.kiro` requirements). The 2026 rules take precedence.

## 3. Stack assessment

| Component | Fit | Notes |
| --- | --- | --- |
| Vite + React + TypeScript | Good | Fast dev loop, static build, easy hosting. |
| Three.js | Good | WebGL2 is sufficient. WebGPU is not needed and adds risk. |
| React Three Fiber **v9** | Good, with a hard pairing rule | v9 pairs with **React 19** (v8 pairs with React 18). Peer ranges are narrow, so pin versions together. Do not adopt R3F v10 (documented as `next`/pre-release). |
| Drei | Good | Use drei 10.x with R3F 9. Useful: `useGLTF`, `PointerLockControls`, `useProgress`, `Preload`. Import only what is used. |
| Zustand | Good | Right fit for game state outside the render loop. Use selectors and transient reads to avoid per-frame React re-renders. Add `persist` middleware for saves. |
| Blender to GLB | Good | Standard pipeline. Needs a compression and validation step (see section 5). |
| Howler.js | Acceptable | Handles autoplay unlock, sprites, and basic 3D positioning. Wrap it in one `AudioService` so it can be replaced by Web Audio or `THREE.PositionalAudio` without touching game code. |
| Rapier | **Not needed at first** | A walking-only first-person game does not need rigid-body physics. A small custom collision system is lighter (no WASM, smaller bundle, simpler debugging). Decision gate in tasks. |

## 4. Risks and mitigations

| # | Risk | Likelihood / Impact | Mitigation |
| --- | --- | --- | --- |
| R1 | **Scope overrun.** Open-world village, puzzles, encounters, map, inventory, and a custom UI in ~5 weeks. | High / High | Vertical slice first. Data-driven content so adding a puzzle or task is data, not code. Cut list defined in tasks. |
| R2 | **Frame rate on integrated GPUs** (shadows, many draw calls, post-processing). | High / High | Budgets in design. Bake lighting in Blender. At most one shadow-casting light. Fog to hide far geometry. Merge/instance meshes. Make post-processing optional with a quality setting. Measure on a low-end machine. |
| R3 | **Asset size and load time.** Uncompressed GLB and textures can exceed 100 MB. | High / High | Draco or Meshopt geometry, KTX2 textures, texture size caps, split assets by area, loading screen with progress. Avoid Git LFS so judges can clone and run. GitHub rejects files over 100 MB. |
| R4 | **React re-render churn** from per-frame state in Zustand. | Medium / High | Per-frame data (position, heading) lives in refs or non-React store reads. React state changes only on discrete events. |
| R5 | **Pointer Lock friction.** Esc releases the lock and browsers delay re-locking. Lock needs a user gesture. | High / Medium | Treat lock loss as pause. Show a "click to resume" overlay. Test in Chrome, Firefox and Edge. |
| R6 | **Audio autoplay policy.** Audio is blocked until a user gesture. Horror depends on audio. | High / High | Start screen requires a click that unlocks audio. Audio-less fallback must not break gameplay. |
| R7 | **Collision correctness** without a physics engine (tunneling, wall sticking, stuck in corners). | Medium / High | Capsule vs. simple colliders on the XZ plane with axis-separated sliding, substep for fast movement, property-based tests. |
| R8 | **Asset licensing and copyrighted audio** can disqualify the video or submission. | Medium / High | License ledger (`ASSETS.md`). Original or CC0/CC-BY assets only. Disclose all third-party assets. |
| R9 | **Photosensitivity and comfort** (flicker, jump scares, head bob). | Medium / Medium | Content warning screen, reduce-flicker and reduce-motion settings, volume controls, subtitles for audible cues. |
| R10 | **Deployment mismatch.** Project works locally but fails on the host (base path, MIME types for `.glb`/`.ktx2`, large files). | Medium / High | Deploy a skeleton early. Verify on the real URL weekly. |
| R11 | **Dependency drift.** Newer `three` can break R3F/drei peer ranges. | Medium / Medium | Pin exact versions in `package.json`, commit the lockfile, verify peer ranges at scaffold time. |
| R12 | **Story content invented by the tool.** | Medium / Medium | All narrative text, names, task wording and puzzle solutions live in content files supplied by the owner. The spec contains placeholders only. |
| R13 | **WebGL context loss** or unsupported GPU. | Low / High | Detect WebGL2 at boot, show a clear error screen, handle `webglcontextlost`. |
| R14 | **Mobile and touch users.** | Medium / Low | Out of scope. Document "desktop keyboard and mouse only". |

## 5. Essential changes to the proposed stack

1. **Pin React 19** with R3F 9 and drei 10. Verify the peer ranges at scaffold time. Do not use R3F 8 or 10.
2. **Defer Rapier.** Start with a custom capsule collision system. Revisit only if a measured need appears (see Task 2.4 decision gate).
3. **Add a test stack:** Vitest and fast-check (property-based tests). Pure game logic must be testable without WebGL. This also supports the "PBT" item in the Kiro write-up.
4. **Add an asset pipeline:** `@gltf-transform/cli` (dev dependency) for Draco/Meshopt, texture resize, and KTX2. Add a size-budget check script.
5. **Build the HUD in the DOM (HTML/CSS/SVG), not inside the canvas.** The torn-paper and blood effects are best done with CSS, SVG filters and `clip-path`. This keeps text crisp and accessible and does not cost WebGL frames.
6. **Separate logic from rendering.** Game rules (inventory, tasks, puzzles, triggers) live in plain TypeScript modules. R3F components only render and forward input.
7. **Use `@react-three/postprocessing` only if a spike shows it is affordable.** Prefer cheap alternatives: CSS vignette, a CSS/canvas film-grain overlay, and scene fog.
8. **Content as data, validated at test time.** A Vitest check verifies that every referenced ID (items, tasks, triggers, audio cues) exists.
9. **Host as a static site.** Use a host that serves `.glb`/`.ktx2` correctly. Configure the Vite `base` for the chosen host.

## 6. Performance budgets (proposed targets, to be validated by a spike)

| Metric | Target |
| --- | --- |
| Frame rate | 60 FPS on a recent integrated GPU at 1080p; never below 30 FPS in the worst scene |
| Draw calls per frame | at most 150 |
| Visible triangles | at most 300k |
| Dynamic lights | at most 4 active; at most 1 casting shadows |
| Texture size | at most 2048 px (1024 px default), KTX2 compressed |
| Initial download | at most 35 MB (raised from 25 MB by the owner in task 3.8); remaining assets streamed behind the loading screen |
| Largest single file | at most 12 MB (provisional: no requirement defines it; raised from 10 MB so the owner-approved models pass) |
| JS bundle (gzip) | at most 400 KB, excluding model and audio assets |
| Audio | compressed (OGG/MP3), streamed or sprited, ambience loops only as long as needed |

These numbers are starting hypotheses, not measured facts. Task 1.4 (performance spike) replaces them with measured values.

## 7. Open questions for the owner

These must be answered by the owner and are not invented here.

1. Village content: name, layout sketch, buildings, and tone. (Spec uses placeholders.)
2. The actual task list items, items, puzzles and their solutions.
3. Horror encounter content: what appears, when, and whether any entity pursues the player.
4. Map style: always available, or an item the player finds? Is the map revealed gradually?
5. Ending: win and lose conditions, if any.
6. Target session length (suggested for a judge's first play: 10 to 15 minutes).
7. Team size (up to three) and whether any member is a student (bonus prize eligibility).
8. Hosting choice (GitHub Pages, Vercel, Netlify, other).
9. Who produces the Blender assets, and what is the source of audio.

## 8. Assumptions used in this spec

- Desktop browsers (current Chrome, Edge, Firefox) with WebGL2, keyboard and mouse.
- Single player, no backend, no accounts. Progress saved in `localStorage`.
- Default controls: WASD move, mouse look, Shift sprint, E interact, Tab inventory, M map, J task list, Esc pause. These are defaults and are configurable in data.
- Category: Costume Contest.
- Exact package versions are chosen at scaffold time after checking peer ranges.
