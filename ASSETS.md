# Asset Ledger

Every third-party asset used by the game, with its license.

| Asset | Used for | Source | License |
| --- | --- | --- | --- |
| Reenie Beanie font | Blood handwriting in all UI | Google Fonts via `@fontsource/reenie-beanie` | SIL Open Font License 1.1 |
| Pirata One font | Title card lettering (The Hollow Eve) | Google Fonts via `@fontsource/pirata-one` | SIL Open Font License 1.1 |
| `terrifying_hooded_horror_woman.glb` | Ghost on the loading screen, and the Lamplighter in Stage 6 (`public/models/`) | Source and author not recorded yet (looks like a Sketchfab download) | **License to be confirmed.** Add credit here if CC-BY. Now used in gameplay too |

| `hero_girl.glb` (from `lady_doc.glb`) | Girl player character (`src/assets/models/`) | ["Lady Doc"](https://sketchfab.com/3d-models/lady-doc-17b50974a70a4de8a7a651b27cbadd8d) by pragneshmali99, Sketchfab | CC-BY 4.0. Credit required |
| `hero_boy.glb` (from `mr_man_walking.glb`) | Boy player character (`src/assets/models/`) | ["Mr Man Walking"](https://sketchfab.com/3d-models/mr-man-walking-98ccac2b0e2845789b6f789978ca06ed) by Instinto Ideal Studio, Sketchfab. Materials converted from spec-gloss to metal-rough with `@gltf-transform/cli metalrough` | CC-BY 4.0. Credit required |
Generated in code (no third-party files):

- All built-in 3D shapes (room, furniture, village, trees, characters, shadow figure)
- Textures: wallpaper, panelling, floorboards, clapboard, shingles, mud, stone (`src/scene/textures.ts`)
- Rain, drone and sting sounds (`src/audio/audio.ts`)
- Bell, knock-back, telephone ring, borrowed-voice murmur, snuff, hearing swell and match strike (`src/audio/audio.ts`)
- Paper texture and grain (SVG filters in `src/styles/hud.css`)
- Ghost cursor and map drawings (inline SVG)

## Recommended free models (CC0, safe for the public repo and video)

Not added yet. Download, export as `.glb`, put in `src/assets/models/` with the
slot name from `src/assets/models/README.md`, then add a row to the table above.

| Slot | Suggestion | License |
| --- | --- | --- |
| `bookshelf` | [Wooden Bookshelf Worn](https://polyhaven.com/a/wooden_bookshelf_worn), Poly Haven | CC0 |
| `wardrobe` | [Painted Wooden Cabinet 02](https://polyhaven.com/a/painted_wooden_cabinet_02), Poly Haven | CC0 |
| `desk` | any desk from [Poly Haven furniture](https://polyhaven.com/models/furniture) | CC0 |
| `hero_girl`, `hero_boy` | [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html) + [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) | CC0 |

Poly Haven states all its assets are CC0 ([license](https://polyhaven.com/license)).
Avoid Sketchfab models unless the license is CC0 or CC-BY (CC-BY needs credit here),
and avoid Mixamo characters in the public repo.
