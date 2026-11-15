# Story Flow (owner-supplied)

Source: the owner's outline (written in Tamil, translated here). This file is the only source of story content. Text marked **DRAFT** is minimal wording written so the game is playable. The owner should replace it.

## Structure

The player completes tasks to move the story forward. The screen shows the game world, and a task panel shows what to do. Completing a task unlocks the next event. Completing a task must also change the world (a door opens, a light goes out, a shadow appears behind the player, a phone rings). The task panel is not only a checklist.

## Stages

| Stage | Main objective | Status |
| --- | --- | --- |
| 1. Home | Find and read the letter | Detailed, in first slice |
| 2. Map | Locate the mysterious village | Detailed, in first slice |
| 3. Journey | Reach the village | Detailed, in first slice |
| 4. Village | Explore and find a house | Detailed, in first slice |
| 5. House | Search for clues | Outline only |
| 6. Night | Survive the first horror encounter | Outline only |
| 7. Investigation | Discover what happened | Outline only |
| 8. Underground | Find the hidden passage | Outline only |
| 9. Final area | Face the real horror | Outline only |

The owner noted the outline is a start and that the stages still need to be joined to the story properly.

## Detailed scenes (first slice)

**Scene 1, the beginning.** A woman is at home on a rainy night. Her room holds many old things.
- Task 1: Search the room. Find the suspicious letter. Read the letter.
- Task panel hint (owner's example): "Something is hidden among the old belongings."

**Scene 2, the letter.** She reads it. It asks her to come to a particular village. It seems to be from her grandmother.
- Task 2: Inspect the letter. Find the old map. Locate the village.

**Scene 3, the map.** She opens the old map. The route to the village is marked. The player finds the place on the map and picks it as the destination.
- Task 3: Examine the map. Find the marked location. Travel to the village.

**Scene 4, entering the village.** The village is quiet. Nobody is outside. Only a few houses have lights on. Something seems wrong.
- Task 4: Explore the village. Find the abandoned house. Unlock the main door.

## Task panel (owner's concept)

```
OBJECTIVES        1 / 3
Find the Letter
Search the bedroom carefully.
  ~~Search the room~~
  Find the suspicious letter
  Read the letter
HINT
Something is hidden among the old belongings.
```

Visual style: a torn, ripped paper with every line written in blood.

## Cursor (owner's request)

The mouse cursor is a mini ghost.

## Next step requested by the owner

Design the first 10 to 15 minutes in detail: what the player sees, where they click, what they find, and when the horror begins.

## Draft content added by the implementation (owner to confirm or replace)

These small additions were needed to make the slice playable. They are not part of the owner's outline.

- The room has three searchable places and one hiding place for the letter. Searching shows the contents instead of text: the wardrobe opens on old coats and a hat box, the desk drawer slides out with papers and a pen, a photograph on the shelf falls flat. The trunk opens on old belongings with the letter on top.
- The letter's back shows a faded mark that points to the map (needed for "Inspect the letter").
- A rusty key lies in the village (needed for "Unlock the main door").
- Task-completion reactions (one per task, plus two mid-task):
  - Task 1 done: the desk lamp flickers, low sting sound
  - Task 2 done: lightning flashes outside the window, sting
  - Task 3 done: fade to black and travel, sting
  - "Explore the village" done: one lit house goes dark
  - "Find the abandoned house" done: a dark figure stands behind the player and vanishes when looked at
  - Task 4 done: the door swings open, lights flicker, "To be continued"
