# Asset Ledger

Every third-party asset used by the game, with its license.

| Asset | Used for | Source | License |
| --- | --- | --- | --- |
| Reenie Beanie font | Blood handwriting in all UI | Google Fonts via `@fontsource/reenie-beanie` | SIL Open Font License 1.1 |
| Pirata One font | Title card lettering (The Hollow Eve) | Google Fonts via `@fontsource/pirata-one` | SIL Open Font License 1.1 |
| IM Fell English font | Heading and button of the content warning letter (`src/styles/letter.css`) | Google Fonts via `@fontsource/im-fell-english` (Latin subset) | SIL Open Font License 1.1 |
| EB Garamond font | Body text of the content warning letter | Google Fonts via `@fontsource/eb-garamond` (Latin subset, 400 and 500) | SIL Open Font License 1.1 |
| `public/models/terrifying_hooded_horror_woman.glb` | Loading-screen ghost (`src/scene/GhostModel.tsx`), Marta, the Lamplighter (`src/scene/Lamplighter.tsx`), and the Tall One that appears behind her (`src/scene/Shadow.tsx`, darkened, 2.6 m tall). Skinned, 40k triangles, one 2048 texture. It has one clip (`RunFast`) that is not played, so she stands in her bind pose. The code-built hooded figure (`src/scene/HoodedFigure.tsx`) shows while it loads or if it fails | "Terrifying Hooded Horror Woman" by Purple.Point (a Sketchfab export). Source URL not recorded | CC-BY 4.0 per the owner. Credit required, shown on the title screen's Credits page |
| `hero_girl.glb` (from `lady_doc.glb`) | Girl player character (`src/assets/models/`) | ["Lady Doc"](https://sketchfab.com/3d-models/lady-doc-17b50974a70a4de8a7a651b27cbadd8d) by pragneshmali99, Sketchfab | CC-BY 4.0. Credit required |
| `hero_boy.glb` (from `mr_man_walking.glb`) | Boy player character (`src/assets/models/`) | ["Mr Man Walking"](https://sketchfab.com/3d-models/mr-man-walking-98ccac2b0e2845789b6f789978ca06ed) by Instinto Ideal Studio, Sketchfab. Materials converted from spec-gloss to metal-rough with `@gltf-transform/cli metalrough` | CC-BY 4.0. Credit required |
| `assets-src/models/lady_doc.glb` | **Not used in code and not shipped.** Original download kept outside `public/` as the source of `hero_girl.glb` | ["Lady Doc"](https://sketchfab.com/3d-models/lady-doc-17b50974a70a4de8a7a651b27cbadd8d) by pragneshmali99, Sketchfab | CC-BY 4.0. Credit required if shipped |
| `assets-src/models/mr_man_walking.glb` | **Not used in code and not shipped.** Original download kept outside `public/` as the source of `hero_boy.glb` | ["Mr Man Walking"](https://sketchfab.com/3d-models/mr-man-walking-98ccac2b0e2845789b6f789978ca06ed) by Instinto Ideal Studio, Sketchfab | CC-BY 4.0. Credit required if shipped |

Note: files in `public/` are copied into every build. `assets-src/` is not, so the originals above stay out of the download.

## Generated in code

Original work made for this game. No third-party files, nothing to license.

| Asset | Used for | Source | License |
| --- | --- | --- | --- |
| Built-in 3D shapes | Room, furniture, village, journey, houses, tunnels, trees, characters, shadow figure | `src/scene/*.tsx` | Original (project MIT license) |
| Canvas textures `clapboard`, `shingles`, `mud`, `boards`, `floor`, `wallpaper`, `panel`, `stone` | Walls, roofs, ground, floors | `src/scene/textures.ts` | Original |
| Hooded figure (tapered robe, pointed hood, dark opening, long sleeves) | Stand-in for the loading-screen ghost and Marta while `terrifying_hooded_horror_woman.glb` loads or if it fails | `src/scene/HoodedFigure.tsx` (lathe and cylinder geometry, no model file) | Original (project MIT license) |
| Paper texture, grain, `bloodRough` filter | Torn paper and blood writing | SVG filters in `src/styles/hud.css` and `src/App.tsx` | Original |
| Torn edges and drips | Paper outlines, task-title drips | `src/hud/torn.ts` | Original |
| Antique letter paper (torn alpha edge, mottling, grain, fibres, stains, folds, dog-ear) | Content warning screen | Painted on a canvas in `src/hud/letterpaper.ts`, shown by `src/hud/Letter.tsx` | Original |
| Ghost cursor, loading ghost, map drawings | Pointer, loading screen, maps | Inline SVG in `src/hud/` | Original |
| Loops: `rain`, `drone` | Ambience | `makeRain`, `makeDrone` in `src/audio/audio.ts` | Original |
| One-shots: `sting`, `bell`, `knock`, `voice`, `snuff`, `swell`, `match`, `tune`, `tam`, `ring`, `thud`, `echo1`, `echo2`, `echo3`, `underKnock`, `lateStep` | Story reactions | `make*` functions in `src/audio/audio.ts` | Original |
| Telephone ring loop: `phone` | The telephones | `makePhone` in `src/audio/audio.ts` | Original |
| Stage sounds: `hiss`, `slam`, `scrape`, `bolt`, `scratch`, `grind`, `humTrue`, `humFalse`, `shift`, `count`, `water`, well hum, drips | Stages 6 to 9 | `make*` functions in `src/audio/audio.ts` | Original |
| Generated bat swarm sound (wing flutter and squeaks) | The bats on the Lamp Road | `makeBats` in `src/audio/synth.ts` (generated in code, no file) | Original (project MIT license) |
| Web Audio tones: bell-gallery notes, loading-screen squeaks and arrival chime | Bell Gallery, loading screen | `bellNote`, `squeak`, `arrive` in `src/audio/audio.ts` | Original |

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
