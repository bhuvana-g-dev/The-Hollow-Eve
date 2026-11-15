---
inclusion: always
---

# Project rules: Kiroween Village

- Story content comes only from `.kiro/specs/horror-village-adventure/story.md`. Do not invent story, characters, dialogue or puzzle solutions. Mark any filler text with a `// DRAFT` comment and list it in story.md.
- Keep `src/core/` pure TypeScript. No imports from react, three, howler or the DOM there. Game rules are tested in `tests/`.
- Every task completion must cause a world reaction (`REACTIONS` in `src/core/content.ts`).
- All UI text is "written in blood" on torn paper: use the `Paper` component and `.blood` class. HUD lives in the DOM, not in the WebGL canvas.
- Per-frame values live in refs, never in React state. Do not allocate objects in `useFrame` hot paths.
- Respect reduce-motion: no drips, flicker or bob when it is on.
- Audio is generated in code or must be logged in `ASSETS.md` with its license. No copyrighted music.
- Never add `.kiro` to `.gitignore`.
- Windows shell: use `npm.cmd` / `npx.cmd`.
- Before finishing a change run `npm.cmd run check`.
