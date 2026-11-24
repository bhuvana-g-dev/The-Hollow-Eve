---
inclusion: fileMatch
fileMatchPattern: ["src/scene/**", "src/hud/**", "src/styles/**", "src/audio/**"]
---

# Scene, HUD and audio rules

Loaded when working on presentation code. The game rules stay in `src/core/`; these folders only render, play sound and forward input.

## Scene (React Three Fiber)

- `useFrame` callbacks must not allocate: reuse module-level `THREE.Vector3` / `Quaternion` temporaries.
- Per-frame values (position, heading, targets) live in refs or `src/state/live.ts`, never in React state or the Zustand store.
- Budgets (from `feasibility.md` section 6): 60 FPS target, never below 30; at most 150 draw calls, 300k visible triangles, 4 dynamic lights, 1 shadow caster. Check with the dev overlay (backquote key).
- Build shapes and canvas textures in code (`textures.ts`) unless a model is logged in `ASSETS.md`.
- Asset URLs in `public/` use `import.meta.env.BASE_URL` so the game still works if it is ever served from a sub-path.

## HUD (DOM)

- Every panel uses the `Paper` component and `.blood` text. No HUD inside the WebGL canvas.
- Text contrast at least 4.5:1 on the paper. Completion state is said in text, not color alone.
- Every panel works with the keyboard only and shows a visible focus ring (`src/hud/focus.ts`).
- With reduce-motion on: no drips, sway, bob or animated turns. With reduce-flicker on: lights change slowly, at most three flashes per second.

## Audio

- Sounds are generated in code (`src/audio/synth.ts`, `src/audio/audio.ts`). Any file-based sound needs an `ASSETS.md` row.
- Every story sound that carries meaning gets a caption (`src/core/captions.ts`).
