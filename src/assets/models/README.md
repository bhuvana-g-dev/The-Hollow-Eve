# Real 3D models (optional)

Put a `.glb` file here with one of the slot names below and the game uses it
instead of the built-in shape. It is scaled to fit the furniture's space and
stands on the floor. No code change needed. Remove the file to go back.

| File name | Replaces | Faces |
| --- | --- | --- |
| `hero_girl.glb` | Girl character | Walk / Run / Idle clips are used if present |
| `hero_boy.glb` | Boy character | same |
| `wardrobe.glb` | Bedroom wardrobe | front toward +Z |
| `desk.glb` | Bedroom desk | front toward +Z |
| `bookshelf.glb` | Bedroom shelf | front toward +Z |

Export from Blender: File > Export > glTF 2.0, format **glTF Binary (.glb)**,
+Y Up, apply modifiers. Keep each file under 12 MB, the budget check's provisional per-file limit (use 1K or 2K textures).

Note: a real model replaces the whole piece, including its built-in moving parts
(the wardrobe doors and desk drawer stop opening). The search still works.

Every file added here must get a row in `/ASSETS.md` with its source and license.
