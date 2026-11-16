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

## Journey (owner-supplied)

After finding the letter, she leaves home and travels to the village by completing tasks. It is a long main task. It is a dark night. It rains in some places and not in others.

1. Her house: a quiet house on the outskirts of a small town.
2. First village: a normal village. She travels through its streets.
3. Forest road: a narrow road surrounded by huge trees. The atmosphere gradually becomes unsettling.
4. Second village: an almost deserted settlement. Strange things start happening.
5. River crossing: she crosses an old wooden bridge over a dark river.
6. Hill path: a winding uphill road surrounded by fog and forest.
7. Final destination: an isolated village hidden between the hills.

Map (owner's request): it feels like a live Google map. The dot moves as she moves. If she takes a wrong route she can explore it on the map. The correct route is red and the remaining roads are green. (Reading used: marked route red, all other roads green. One constant swap in src/hud/LiveMap.tsx if the owner meant something else.)

## Draft content added for the journey (owner to confirm or replace)

- Task panel text for the journey task: title "The Journey", brief "Follow the route on the map.", hint "A wrong turn leads nowhere. Check the map.", and the seven step wordings in src/core/content.ts.
- Map status wording "On the route" / "Off the route".
- Reactions (the owner did not say what the strange things are):
  - Forest road reached: thunder, sting
  - Second village passed: one lit house goes dark, a dark figure appears behind her
  - Bridge crossed: thunder
  - Hill path reached: lantern flickers, sting
  - Journey task done: sting, thunder, fade into the village (stage 4)
- Layout: the road network, dead-end branches, house positions, rain areas, fog areas and the hill shape are the implementation's design (src/core/journey.ts).

## Draft content added for Stage 5, the House (owner to confirm or replace)
The owner's outline for this stage is only "Search for clues". Everything below is the implementation's placeholder so the stage is playable.
- Task panel: title "The House", brief "Search for clues.", hint "Something here was left behind.", steps "Enter the house", "Search the house", "Find a clue".
- The player steps through the opened door of the abandoned house after "Unlock the main door" (the old "To be continued" now comes after this stage).
- Interior layout (one room: table with a lamp, cabinet, hearth, bed) is the implementation's design (`WORLD.house` in src/core/content.ts, src/scene/HouseInterior.tsx).
- Three searches, with texts: cabinet "Broken plates and dust.", table "Two chairs. One cup, still full.", hearth "The ashes are cold."
- The clue is an item "Torn page" ("A torn page. Most of the writing is gone.") that appears on the floor after all three searches. It has no readable content yet. The owner decides what it says.
- Reactions: house searched, the lamp goes out and a dark figure appears behind her; task done, sting, thunder, flicker, then "To be continued".
- The end card now says "Stage 6: The Night" as the next stage.
