# Story Flow (owner-supplied)

> **Part A (below) is the owner's outline plus the implementation's DRAFT notes, unchanged except for the letter continuity edits marked `[OWNER REVIEW n]` or "Slice 14".**
> **Part B (from "PART B: THE HOLLOW EVE") is a complete story proposal for all nine stages. It is implemented slice by slice under the owner decisions listed there; B21 records what is built.**

## Owner decisions needed (letter and torn page continuity)

**Status: OPEN. The story is not complete or approved while any item below is open.** Nothing on this list has been decided by the implementation. Latest owner decision in force: **B21 Slice 14** (the one-page letter, the old map in the old trunk). Where an older section still disagrees with Slice 14, Slice 14 wins. The sections that depend on each item are marked `[OWNER REVIEW n]` where they appear (n = the item number below). Old letter text was removed from the active story; it stays in git history only.

1. **Who wrote the letter, and why.** The letter is unsigned and speaks of "your grandmother" in the third person. Until you decide, no player-facing text may name or imply the sender. Needed: who the sender is (Oriel/Grandmother, someone else, or never revealed in play) and what they want. Part B was written assuming Oriel wrote it (B1, B2, B5, B6, B7, B8, B9 Stage 1, B13 T1 and T9, B15 Oriel dialogue "The boy brought the letter.", the diary recap). Those places are marked, not rewritten.
2. **How the letter and the old map came to be in the trunk.** Slice 14 puts both in the old trunk. B7 steps 4 to 6 (Tam crosses from the step jar to the desk lamp, puts the letter in the trunk and knocks) are kept as built. The retired steps 1 and 2 were where Oriel wrote the letter and gave it to Tam, so nothing now says where Tam got it. Needed: confirm Tam still delivers the letter; say who gave it to him or that it is never explained; say whether the map was already in the trunk or came with the letter.
3. **The rusty key.** The new letter does not mention a key. B7 step 3 and B11 say Tam left it at the village entrance, and B11 said "Oriel gave it to Tam". Needed: who left the key, and how the player is meant to know to look for it (see the Task 5 hint in item 9).
4. **The torn page: origin, author and relation to the letter.** The page is no longer the missing half of the letter, and no text may call it that. Its text is unchanged and signed "O.". Needed: who wrote it, who put it under the hearth of the Keeper's House, and whether it relates to the letter at all. Until then it is an unexplained found document.
5. **Torn page wording that assumes a letter.** Left word for word. Needed: keep, rewrite or cut each of these lines: "...so you will have read the first half, and thought it kind. It was kind. It was also a lie of leaving out."; "I did not ask you here to see me. I asked you here because the village needs a Keeper and I am nearly out of voice."; "I hid this where you would only find it after you came in. I wanted you here more than I wanted you safe."; "Forgive me, or leave." The diary lines written from the page (task `n_read`) and B9 Stage 5's "FIRST MAJOR REVELATION" ("the letter was a lure, Grandmother is the Keeper...") depend on this.
6. **Twist T1, "The letter is a lure by someone who loves you" (B13).** It was planted by the letter's tone, its ragged bottom edge and the map note. The new letter has no ragged edge and no key. Needed: keep T1 and say where it is planted, reword it, or drop it.
7. **"Little lamp".** The new letter does not use the phrase. It was planted by the old letter (salutation and back), then used in B9 Stage 1's revelation, twist T10, B18, the Daybook ("I call you my little lamp in writing, and nowhere else.") and Oriel's Stage 9 dialogue and test. Needed: where the phrase is first planted now, or drop twist T10.
8. **The map's pencil note, "Keep to the lamps. Never the short way."** The old letter echoed it ("do not take the short way"). The new letter says only "follow the lights along the road." Needed: confirm the note stays on the map, and who wrote it (or that it is unsigned).
9. **Task 5 and Task 6 wording.** The old DRAFT wording quoted the old letter. Proposed replacements (all DRAFT) are in B21, "Continuity pass after Slice 14". Needed: approve or replace them.
10. **Diary and recap lines that assumed the old letter.** Proposed replacements (all DRAFT) are in the same B21 section. Needed: approve or replace them.
11. **Slice 14's own DRAFT wording** stays DRAFT: task 2 brief, hint and step, the prompt "Take the old map from the trunk", the item descriptions, the two Slice 14 diary lines, and the button labels "Trace the route" and "Follow the route". Needed: confirm or replace.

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

**Scene 2, the letter.** She reads it. It asks her to come to a particular village. It does not say who wrote it. *(The outline's line "It seems to be from her grandmother" is superseded by the owner's Slice 14 letter: it is unsigned and speaks of "your grandmother" in the third person. Sender: Owner decision 1. `[OWNER REVIEW 1]`)*
- Task 2: Find the old map in the trunk. Find the village on the map. *(The outline's "Inspect the letter" is gone: the Slice 14 letter is one page with nothing on its back.)*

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

- The room has three searchable places and one hiding place for the letter. Searching shows the contents instead of text: the wardrobe opens on old coats and a hat box, the desk drawer slides out with papers and a pen, a photograph on the shelf falls flat. The trunk opens on old belongings, with the letter and the old map in it (Slice 14).
- **Removed (Slice 14):** the old note about the back of the letter. The letter has nothing on its back, and the step "Inspect the letter" no longer exists.
- A rusty key lies in the village (needed for "Unlock the main door"). The letter no longer mentions it. `[OWNER REVIEW 3]`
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
- Full map controls (src/hud/LiveMap.tsx): "Next: <place> · <n> m", "You are there", button labels "Show where I am", "Whole route", "Zoom in", "Zoom out", "Through: <place> · <n> m" (src/core/nextleg.ts: the line the map shows once she is past a place's pin and the step is not yet done), the screen-reader help "Map. Drag to move, scroll to zoom. Arrow keys move it, plus and minus zoom.", and the legend entries "Woods", "Houses" and "Street lights".
- Sound placement and acoustics (src/core/soundspace.ts): which sounds come from the thing used, from a lamp, from behind the hero or from her head, and how long each place's reverb rings. The story gives no place for the far bell, the far bark, the child counting, the borrowed voices, the snuffer's scrape, the Quiet Ones' shifting or the false hum, so those play in her head.
- The corner map fills the land off the roads with deep woods (src/core/mapart.ts `wildWoods`). The owner did not describe that land; the game treats it as dense forest the hero cannot enter.
- Reactions (the owner did not say what the strange things are):
  - Forest road reached: thunder, sting
  - Second village passed: one lit house goes dark, a dark figure appears behind her
  - Bridge crossed: thunder
  - Hill path reached: lantern flickers, sting
  - Journey task done: sting, thunder, fade into the village (stage 4)
- Layout: the road network, dead-end branches, house positions, rain areas, fog areas and the hill shape are the implementation's design (src/core/journey.ts).

## Draft content added for Stage 5, the House (owner to confirm or replace)
The owner's outline for this stage is only "Search for clues". Everything below is the implementation's placeholder so the stage is playable.
- Task panel (the wording the code uses today is replaced in the B21 continuity pass, `[OWNER REVIEW 9]`): title "The House", brief "Search for clues.", hint "Something here was left behind.", steps "Enter the house", "Search the house", "Find a clue".
- The player steps through the opened door of the abandoned house after "Unlock the main door" (the old "To be continued" now comes after this stage).
- Interior layout (one room: table with a lamp, cabinet, hearth, bed) is the implementation's design (`WORLD.house` in src/core/content.ts, src/scene/HouseInterior.tsx).
- Three searches, with texts: cabinet "Broken plates and dust.", table "Two chairs. One cup, still full.", hearth "The ashes are cold."
- The clue is an item "Torn page" ("A torn page. Most of the writing is gone.") that appears on the floor after all three searches. The page's text is in B15. Its origin and its relation to the letter are unresolved: it is not the missing half of the letter. `[OWNER REVIEW 4]`
- Reactions: house searched, the lamp goes out and a dark figure appears behind her; task done, sting, thunder, flicker, then "To be continued".
- The end card now says "Stage 6: The Night" as the next stage.


---
---

# PART B: THE HOLLOW EVE, complete story proposal

**Owner decisions (approved for implementation).**
1. **`task6_done`:** the existing `end` reaction may be replaced by the Stage 6 opening. The task ID and progression stay. No duplicate trigger, and the old ending transition must never run alongside the new one. (Done in the Stage 6 slice, not before.)
2. **Requirement 9.7, approved with limits:** basic, predictable Listener movement only. Move toward the last detected sound location, at walking speed, respecting B14 stopping distances and strikes. No overlap with the player, no unavoidable contact, no teleporting, no random detection, no instant attacks. Standing still and creeping stay valid escapes. The Lamplighter's lamp-snuffing stays a separate behaviour. No complex pursuit AI unless a later requirement asks for it.
3. **Torn page:** "three are left" stays. The page is dated "eight days before the Eve".
4. **Ending C:** the Quiet Ones travelling toward distant lamps is narration only. No long-distance entity migration is implemented.
5. **Stage 9 geometry:** the 1.8 m lane is a requirement to verify in the built scene (collision bounds, approach movement, camera, stopping distances). It is not complete on authored coordinates alone.
6. **Slices:** implement the B16 slices one at a time. Test and report files and IDs changed before the next slice.

**Revision 4 (line-by-line continuity review, B1 to B20).** Corrections only, no change to structure, IDs or flags: the lantern factor (open ×1, hooded ×0.6), a 1 s global strike gap, Quiet Ones as Listeners only inside configured encounters, claimed persons age, how often Oriel renews the names, where Dorrit and Silas sit after their lamps go out, and the clue and progression tables.

**Revision 3 (clarification pass).** Adds B3a (how Tam can act on Hollow Eve), B4a (Silas, the seal, Marta and Oriel's choice), one hush rule with strikes (B14), consequence tables that follow R3 to R7 (B13), and a final continuity sweep (B20). Where it differs from Revision 2 it supersedes it.

**Revision 2 (continuity pass).** This revision settles the hero's identity and the 2002 timeline (B6, B8), the exact delivery of the letter (B7), the three lamps (B3 R4, B4), what the Answer and Tam are (B3), the hush ramp and the river puzzle (B10), the wording of the final choices and the ending consequences (B12, B13), and adds a continuity table (B20). It supersedes earlier wording wherever they differ.

Status of everything below: the story text is the proposal; the owner decisions above approve its implementation, slice by slice (B21 is the record of what is built). Part A above (the owner's outline and the implementation's DRAFT notes) is unchanged except for the letter continuity edits listed in B21, "Continuity pass after Slice 14".

## B0. How to read Part B

| Tag | Meaning |
| --- | --- |
| **[IMPL]** | Exists in the code today. Not changed by this proposal. |
| **[DRAFT-REPLACE]** | An existing `// DRAFT` string that this proposal wants to replace. The ID, flag or key stays the same. Only the wording changes. |
| **[NEW-STORY]** | New story content (text, characters, clues). No code needed beyond data. |
| **[NEW-SYS]** | Needs a mechanic or system that does not exist yet. Listed in section B16. |

**Hard rules kept.** No existing task flag, interactable ID, scene ID or step order is renamed or removed. The seven journey flags (`j_leave` ... `j_arrive`) stay and still complete in order. New flags and IDs are only added. Every new task and every key sub-step gets a world reaction (`REACTIONS`).

**What the code already gives us (checked in the repo).**

- Scenes: `room`, `journey`, `village`, `house`. Flags, composites, `REACTIONS`, inventory, `INTERACT_POS`, `ZONES`, `STEP_ZONES`.
- Fx kinds today: `flicker`, `shadow`, `lightOut`, `openDoor`, `sting`, `thunder`, `end`, `arrive`, `enterHouse`.
- The hero already carries a lantern (point light in `Player.tsx`, lantern model in `Hero.tsx`).
- The `Shadow` figure: appears 9 m behind, vanishes after 6 s or when looked at (30° cone). The story uses this exact behaviour.
- The loading-screen ghost (`GhostModel`, has a `figure` variant) and the Lamplighter now use a hooded figure built in code (`src/scene/HoodedFigure.tsx`). The earlier `terrifying_hooded_horror_woman.glb` was removed from `public/` because its license is unconfirmed. The story uses the figure for the Lamplighter.
- The journey has no interactables yet, only step zones. The village has a `well` prop at (0, 1) and three lit houses `lit_house_a/b/c`. The house scene is one room.
- Journey roads, wrong branches, lamps (`LAMPS`), lit houses (`VILLAGE2_LIT = v2_w_528, v2_e_596`, `fin_e_1034`), rain and fog zones, the bridge at (320..340, -650), and the river already exist. The story attaches to them.

---

## B1. Logline

A rainy Hollow Eve. A grandchild opens an old trunk and finds an unsigned letter, and an old map, after twelve years: *Please come to our village.* The map leads down a road of dying lamps to a village that listens for every sound you make. Under it lies something that speaks in the voices of the people you love, and the thing about the hero's grandmother that the letter says they need to know. *(The earlier logline said the letter came from the grandmother who vanished and that she "did not ask you there to save you". Who sent the letter is undecided: `[OWNER REVIEW 1]`.)*

## B2. The central mystery

**What is under Hollowdene, what has it done to the village, and why was the hero called into its path?** *(The earlier wording said Grandmother lured the hero. Who sent the letter is undecided: `[OWNER REVIEW 1]`.)*

Five questions run through the whole game. Each stage answers one and raises another.

1. Who is the small barefoot figure that goes ahead of you? (Stage 1 to 4)
2. Why are some windows lit, and what happens when a lamp goes out? (Stage 3 to 6)
3. Why does every voice know a name you do not recognise? (Stage 5 to 9)
4. What happened to the village twenty-four years ago? (Stage 5 to 7)
5. What does Grandmother want from you? (Stage 5 and 9) `[OWNER REVIEW 1, 4]`

## B3. The Hollow, its rules and its vocabulary

Players must be able to learn the rules by playing. Every rule has an early on-screen proof and a later payoff. The rules below are **final**. Every stage obeys them.

### What the Answer is (precisely)

- **1871.** Tam Tolliver, eight, an apprentice at the Varley tallow works, fell about twenty metres down the well shaft into the oil sump of the cavity beneath it. Both legs broke. He lay in the dark and called for three days. He **died of cold and injury on the night of 3 November 1871**. His body is still in the sump. His one remaining shoe is on a slab beside it.
- **After.** On 5 November the calling began again. The cavity is a brick-and-rock dome that holds sound. It kept his voice. Everyone who spoke into it afterwards, to tell it a name, to ask for a dead person, or to lie to it, added their voice to what it kept.
- **The Answer** is that kept sound: an echo that learned to answer back, using the voices it has been given. It has no body and no face. It is **not Tam's ghost**: Tam is one voice inside it, and the only one that is more than a copy (B3a). It is what a child's three days of calling became after 150 years of being fed.
- **Tam** is the oldest voice inside it, and the only one that still *asks* instead of *repeats*. He is not a replay: the other voices are copies of living people, but Tam is what is left of a real child's dying, which is why he is different. He is still eight. He is not hungry and not cruel. Most of the year he is only part of the echo. On Hollow Eve he is lent a small body by a lit lamp (B3a). That is the one night he can act.
- **Why it can imitate voices.** It is made of recorded voices. Anything said into its reach stays and can be replayed. With a name attached, a voice replays as that person.
- **What it hungers for.** Its hunger is Tam's need to be answered, grown without limit. A borrowed voice that is replied to feeds it, but never settles it. Only a true answer would.
- **Its reach.** It **repeats** only what is said, knocked or rung aloud *into* the well, the Keeper's Way and the chamber, or in the square on Hollow Eve (when the lid is thin), or a deliberate call made along the Lamp Road (a voice, a knock on the hollow tree, a bell). It cannot read. **Repeating is supernatural. It is not detection.** The Answer does not detect footsteps or movement anywhere. Detecting the hero's noise belongs only to **Listeners** (Quiet Ones, the Lamplighter, and the Tall One on the hill), under the rule in B14.

- **The bell.** On Hollow Eve the village bell (cast from the first bell, like the lid) tolls on its own. Each toll is a point at which the Answer completes whatever it has begun. The player hears it in the village and, faintly, from the hill.
- **The Tall One.** When the Answer wants to *see*, it shows a tall dark outline where its voices are strongest. It is not a body and cannot touch anyone. It only moves when it is not looked at (the existing `Shadow` behaviour: it appears behind you and vanishes when you turn). Every `shadow` reaction in the game is the Tall One. The **Lamplighter** (Marta) is different: she is a real, physical Quiet One. On the hill, and only there, the Tall One acts as a Listener for one short window (B14). Everywhere else it is an apparition and nothing more.

### The vocabulary the game uses (never mixed)

| Word | Meaning | Cost |
| --- | --- | --- |
| **Call** | A borrowed voice speaks to the hero. Being called, and walking toward the voice, cost nothing. | None. |
| **Hear** | A **Listener** detects a noise the hero makes, at the hero's own position. The full rule is in B14. | A strike (B14), except on the hill. |
| **Approach** | After hearing, the Listener moves toward the place where it heard the noise, and stops short. | None. |
| **Hush** | The hero reduces noise: stands still, creeps (hold `C`), hoods the lantern (`Q`), does not sprint. | None. It is how the hero avoids being heard. |
| **Repeat** | Supernatural, not detection. The Answer repeats a voice, knock or bell made into its reach (B3, "Its reach"). | Never a strike. |
| **Answer** | The hero **deliberately activates an interaction explicitly labelled "Answer"** (or "Answer the telephone"): the telephone, a Chorus voice. Never triggered by proximity or accident. | Yes (R3). |
| **Tell** | Speak to Tam, as yourself, with something true, at the pit. | None. It is the opposite of answering. |
| **Name** | A spoken name is a handle the Answer can hold. | See R2, R4. |

A **Listener** is anything that can hear the hero's noise: the Lamplighter, **every individual Quiet One** (in the Way, and each of the forty in the Chorus), and the Tall One during the hill's listening window. The Chorus is not one Listener. It is many, each under the same rule, and it adds voices, not rules (B14). Echoes and silence cues are atmosphere only.

The prompt "Answer" appears **only** on borrowed voices. The final choices use the words "Tell" and "Turn away". The Keeper's lie ("I'm here") counts as **answering**, because it replies in the Keeper's own borrowed authority and gives Tam nothing true.

### The rules

| # | Rule | First proof (where) | Payoff |
| --- | --- | --- | --- |
| R1 | **Echo.** It only returns what has been said aloud into its reach. It cannot read. What is only written is safe. | The knock is repeated back (Journey 3). A scripted late-footstep cue marks where the road's reach lies (Journey 3, 4). It is atmosphere, not detection. | "Little lamp" appears only in writing. A voice that says it is real (Stage 9). The Answer cannot read the letter or the page. |
| R2 | **It holds the names it was told.** Anyone who ever spoke into it ("Told") has their voice and name held, so it can imitate them. **It was never told the hero's name.** It was told a false one, a name that belongs to nobody. | The letter ("the name I gave you"). The torn page. Voices call a name the hero does not turn to. | The hero is the only person it can call but not hold. Subtitles show the false name as a blood smear. The hero never reacts. |
| R3 | **Answering costs.** For a Told person: the first answer takes their voice (hoarse, then mute), the second their name (they forget who they are), the third their self (a Quiet One). **For the hero nothing is kept**, because there is no true name to hold. Instead the Answer learns the hero's voice and its Quiet Ones turn toward the place where it was answered: the lantern is snuffed and, in Stages 8 and 9, the hero is returned to a safe point (the soft fail). The Stage 6 telephone is the lighter case (lantern snuffed, the Lamplighter's round starts nearer, no return). | The telephone (Stage 6). | Stages 8 and 9: the memory-room telephone and the Chorus prompts. |
| R4 | **Claiming.** A Keeper can claim a person while the Answer is taking them, by speaking their name with a lit lamp. A **claimed** person is alive, warm, still and unthinking: a lit window. The Keeper pays with her own voice (the Answer takes it). A name lasts as long as the voice behind it. **If a lamp goes out, the claim ends and the Answer takes the person fully by the next toll of the bell** (they become a Quiet One). | The lit house in Hollowdene goes dark (Stage 4). The lamps in the village (Stage 4 on). | Stage 6 stakes. The three endings. |
| R5 | **The Quiet Ones.** The fully taken. Voice, name and self are gone. What is left is **listening**: each is still waiting for a reply to the question they asked the dark. In the Chorus they are its mouths. Their hearing is their own: it does not extend the Answer's reach (B3, "Its reach"). **They stand where they were taken and turn toward sound and lamps. They do not walk far**, because while any Keeper's voice still speaks into the Way they are held in place. Two exceptions: Marta is held by the Varley seal instead (B4a), and if no Keeper's voice is left (ending C) nothing holds any of them. | The seated shapes in dark windows (Stage 4 on). The hill's bell and Tall One teach the same hear/approach/hush principle. | Hush in Stages 6, 8 and 9 (B14). Answer in Stages 6, 8 and 9. |
| R6 | **It wants a true answer.** For 150 years every Keeper lied to Tam ("I'm here, I'm coming"). A lie settles it for a night. It is never satisfied. A true answer, told to Tam **on Hollow Eve at the pit**, ends it. | The rhyme "Who'll answer Tam?". The Daybook. | The truth ending. |
| R7 | **The Lamp Road.** On Hollow Eve, and only then, a lamp lit for the dead is a door for the dead and lends a small body to anyone dead who has something unfinished (B3a). In practice that is Tam. He can carry small things: paper, chalk, a key. The hungry Answer cannot leave the hollow. It reaches along the road only through voices, the Tall One and Quiet Ones. | The prints at the doorstep that begin and end at the step jar. Chalk, the hood-lamp, the key. | How the letter reached the trunk (B7). |

### Why the hero is different

The Answer was told a false name. The hero's true name was never spoken into it. So it can call the hero, but it cannot **hold** them. It cannot take them, only mislead and herd them. It has called the false name for twenty-four years and the hero has never once turned. That makes the hero the one voice it has never had a reply from, and the one it wants most.

---

## B3a. Tam's body on Hollow Eve (how an echo can act)

**The apparent contradiction.** The Answer is a sound, and a sound has no hands. Tam is *inside* the Answer. He is the one voice that is not a replay: it is what is left of a child's real, unfinished dying. On every other night he is only that, a voice inside the echo. On Hollow Eve he is lent a small body. The rule is below.

**Why it is possible.** The Lamp Road was lit every Hollow Eve for 150 years so that the dead could come home. The custom was never idle: on that night, a lamp lit for the dead is a door, and the door lends a body to a dead person who still has something unfinished and whose voice is still being kept by the Hollow. The Hollow keeps exactly one such person: Tam. Everything else it holds is a copy of a voice recorded while its owner was alive and speaking, with nothing unfinished behind it. Nobody else's dead can use the door, which is why the village never saw a ghost on the road.

**Why Hollow Eve only.** The lid and the village bell were cast from the same first bell, and on the anniversary of the fall (31 October) the lid is at its thinnest. At dawn the lamps burn out and the body goes with them.

| What Tam can do on the Eve | What limits him |
| --- | --- |
| Stand in the light of any lit lamp (a pool of about four metres): a step jar, a sill jar, a trail lamp, a bridge lamp, the toll-hut lantern, a lit window, the gate lamp, a lamp indoors. | He cannot leave the light. Between lamps he does not walk. He **steps from one lit lamp to the next**, however far apart, anywhere on the Lamp Road. If the next lamp is dead he cannot go there. |
| Pass a closed door or a wall, because he does not cross the floor: he steps from a lamp outside to a lamp inside. | He needs a lit lamp on **both** sides. An unlit house is closed to him. |
| Carry small things: paper, a key, a stub of chalk. About what a child can carry in two hands. | Nothing heavy, and nothing that needs real strength: he can draw a bolt, he cannot force a lock or lift a plank. |
| Knock, make a mark in chalk, leave wet bare prints, draw a bolt, push a page. | He **cannot speak** except at the pit on the Eve. Everywhere else he communicates only by knocks, chalk, counting and being seen. |
| Be seen, briefly. | If the hero comes within about 8 m, or looks at him for three seconds, he steps into the lamp and is gone. He never touches the hero and never harms anyone. |
| Write in chalk on a surface inside the lamp's light. | He cannot read what the Answer cannot read, and the Answer cannot see his marks. A knock is a deliberate call, so the Answer **repeats** it (R1). It repeats the knock. It does not detect Tam. That is why the forest tree knocks back. |

A lamp he steps through **flickers or dies** (the desk lamp in Stage 1, the trail lamps in the forest, the house lamp in Stage 5). A lamp he merely stands in keeps burning. At the pit he is lit by the lantern at Oriel's feet and is the only place he speaks. He is **not a threat** in any scene. Every time the hero sees something small and barefoot, he is trying to make sure the hero keeps going.

---

## B4. Village history

**The Lamp Road.** Three places on one road, built so the dead could find their way home on Hollow Eve. The road ends at the hero's own front step in the town (the step jar, B6).

- **Tallow Green.** First village. Makes lamp tallow and jars. Normal, but wary. Villagers close their curtains when a Lamp Road traveller passes.
- **Dunmere.** Second village. Almost empty. The calling reaches here in sleep, so the last residents stay awake with every lamp lit.
- **Hollowdene.** The hidden village. Founded 1871 round a tallow works and an oil seep inside a hollow hill. A square with a well. The **Keeper's House** (the abandoned house) stands at the north end. The Hallams' own family home is the **house with the green door** (`lit_house_c`), across the square.

**The founding crime (1871).** Josiah Varley's tallow works sat over a cavity with an oil seep. On 31 October 1871 Tam fell down the shaft. A rescue would have flooded the sump the village fortune depended on. Varley ordered the shaft capped with a bolted bell-metal lid ("for the safety of the works"). Tam called for three days and died. The Varley housekeeper, **Hester Hallam**, heard him through the lid and answered: *"I'm here, Tam. I'm coming."* She never came. When the calling began again on the 5th, she answered again. That lie began the office of Keeper.

**The Lot and the Telling.** The village learned to feed the echo. Each Hollow Eve a name was drawn by the **Lot**, and a Keeper spoke it down the well. That person was **Told**, became a **Named** and was claimed by the Keeper (R4). A claimed person ages normally, so earlier Named lived out their years in their windows and died one by one. That is why the village once had many lit windows and the Eve's lamps became a custom. Every child was also **Told** at the well on the Hollow Eve after their first birthday (the **Telling**), a naming so the echo would "know" them. The village believed this was a kindness: a place where the dead could be answered.

**The Great Answering (31 October 2002).** Reeve **Silas Varley** rigged the Lot to fall on **Ines Hallam**, who had found the Varley ledger and meant to read it out in the square. Keeper **Oriel Hallam**, Ines's mother, refused to speak her daughter's name. The unfed Answer answered the whole village at once: voices of the dead, calling from the well. People walked into the square and replied. Those who answered three times were taken. Oriel, with voice for only three, **claimed** three people as they were being taken (R4): **Dorrit Pell** (the teacher, who had answered the voices to hold the children back from the shaft), **Silas Varley** (his lamp is the Varley seal that keeps the lid bolted and Marta in place, B4a), and **Ines**. The unanswering survivors fled. The authorities blamed a gas leak and closed the road.

**Why Hollowdene is deserted.** Everyone who had not answered fled in 2002. Those who had answered are the Quiet Ones, standing where they were taken, most of them in a ring round the pit below the square. Three people are claimed. That is all.

**Why Oriel cannot keep the lamps forever.** Every naming costs her voice (R4). In 2002 her voice was strong enough that a name held for a year. Each year it held for less, so she had to return more and more often (yearly, then monthly, then weekly). By 2014 a name held a night. She has spoken the three names every night for twelve years. She is eighty. Her voice is nearly gone. When it goes, the lamps go out.

**Why some houses still glow.** Hollowdene: three claimed lamps. Dunmere: two residents awake against the calling. The gatehouse lamp on the final street: the Keeper's signal that a Hallam is expected. From the hill the valley shows every window lit like a festival. That is the Answer showing the village as it wishes it still were. It collapses when the hero lights the gate lamp.

**What happens tonight** is set out step by step in B4a: why Silas's lamp goes out, why that frees Marta, and why Oriel allows it.

## B4a. Silas, the seal, Marta and Oriel's choice (the exact chain)

**Marta Varley, who she is and what she is.** Marta was Silas's wife, born 1957, 45 on the night of the Great Answering, and the village's lamplighter: she lit the street lamps every dusk with a long brass snuffer. She was the **first** to be taken. At the pit she answered a voice that sounded like her stillborn son, three times (R3). She became a Quiet One. The Answer keeps the bodies of the fully taken as it keeps their sound: **unchanged since the night they were taken**. So Marta is 45, grey and cold as old wax, does not breathe, her eyes open and unseeing, in the mourning cowl she wore that night (the hooded figure). Her voice, name and self are gone. What is left is listening, and the habit of her trade.

**The Varley seal.** Josiah Varley's order bolted the lid. The bolts are bound to the Varley household: as long as a member of that household is *held*, in the life or in the claim, the bolts stay shut and **that household's taken stay where they stand**. For twenty-four years the only member of the household that was held in a lamp was Silas. Marta, a Varley by marriage and a taken woman, stood at the front of the ring and did not move. Every other Quiet One is held in place only by Oriel's voice in the Way (R5).

**What Silas's claim is.** Oriel claimed Silas in 2002 for two reasons. His lamp is the **seal**: it keeps the bolts, the lid, and Marta in place. And she wanted him alive, though unthinking, to answer for the Lot.

**The chain, in order.**

1. The hero lights the gate lamp (`j7_lamp`). A traveller who lights the gate lamp is calling the Keeper.
2. By the old office, **the Keeper must answer the gate**: she must speak the traveller's welcome into the Way. A Keeper cannot refuse the gate. That is how the Lamp Road has worked for 150 years. The compulsion is a rule of the office, not a choice.
3. The welcome costs voice. Oriel's voice is rationed to exactly three names a night, with nothing to spare. A fourth speaking means one name goes unspoken tonight. **She cannot stop the welcome. She can choose which name to drop.**
4. **She drops Silas's.** It is deliberate: she will not drop Ines (her daughter) or Dorrit (who saved the children). Silas's loss costs her the seal, and she knows it. She judges that survivable: Marta is slow, she only listens and goes toward lamps, and the hero is being guided (chalk, key). She expects the hero to be inside the Keeper's House before Marta moves. She is wrong about the timing.
5. The welcome travels down the Way and up through the well. It reaches the square as the hero finishes exploring the village (the existing `explored_village` reaction, which needs the three zones `zone_lit`, `zone_square` and `zone_road`). Silas's lamp goes out. His claim ends. By the next toll of the bell he is a Quiet One, seated in his own window.
6. With no held Varley left, the bolts loosen (the lid slides slightly open and the well hums louder) and **Marta is no longer held**. She does what the rest of her is: she listens, and she goes to lamps, with the snuffer she carried all her working life. She is **the Lamplighter**. She does not hunt the hero. She walks to lamps and to noise.
7. Every other Quiet One stays where it stands, because Oriel's voice, spent on two names and a welcome, is still speaking.

**Two different releases, which must not be confused.**

| | Released from **Silas's anchor** | Released from **the Answer** |
| --- | --- | --- |
| What it is | The Varley seal stops holding Marta in place. | The Answer stops holding Marta at all. Her name, voice and self are returned. |
| When | Stage 4, when Silas's lamp goes out. | Only in Ending A, when Tam is told the truth. |
| What it changes | She can move. She is still a Quiet One: taken, nameless, only listening, cold and unbreathing. | She wakes for one breath, hears her name, and lies down in peace. |
| Is she free? | No. She moves because nothing holds her still, not because she is free. | Yes, and she dies, because 24 years arrive at once. |

In Ending B the seal is gone for good, so the hero's voice holds Marta still in the ring like the others (anchored again, not freed). In Ending C nothing holds her at all.

So: **Oriel's act is half compelled, half chosen. The welcome is compelled. Which lamp to drop is chosen.** It is consistent with her goal of protecting three people: she protects the two she owes most, and accepts the loss of the one whose death she can survive.

**What identifies Marta for the player.** In Stage 7, Silas's study holds a photograph of Marta in the street, lighting a lamp, with the date and *"Marta Varley, Lamplighter of Hollowdene, 1999"*. This is the same hooded figure the player has been hiding from.

## B5. Characters

Ages are at 2026 (the story's present). Birth years are given so the arithmetic can be checked.

| Character | Born | Who they are | Want | Role |
| --- | --- | --- | --- | --- |
| **The Hero** (girl or boy, unnamed) | Mar 2001 (25) | Born in the house with the green door. Taken out at 19 months. Raised by Oriel, then Greta. | To learn why Grandmother left and why the letter came. | The only person the Answer cannot hold. |
| **Oriel Hallam, "Grandmother"** | 1946 (80) | Ninth Keeper. Loves the hero. Lied by omission. | To stop being the Keeper without losing Ines. | Final confrontation. Whether she wrote the letter is undecided. `[OWNER REVIEW 1]` |
| **Ines Hallam** | 1976 (50) | The hero's mother. Found the Varley ledger. Claimed at 26. | Unknown. She hums the true tune. | The lamp in the green-door house. |
| **Greta Hallam** | 1950 to 2019 | Oriel's sister. Left Hollowdene in 1975 after a quarrel about the Lot. Lived in the town house. Raised the hero from age 13 to 18. Died in 2019, leaving the hero the house. | None now. | Explains the house, the trunk and the step jar. Her voice is in the Chorus (she spoke into the well as a child). |
| **Tam Tolliver** | 1863 to 3 Nov 1871 | The boy in the well. The oldest voice in the Answer. | To be answered truthfully. | The barefoot guide on Hollow Eve. |
| **The Answer** | | Kept sound that learned to answer back (B3). | To be answered. | Antagonist. Never seen. |
| **Marta Varley, the Lamplighter** | 1957 | Silas's wife, the first taken. Tall, hooded. A physical Quiet One (45, unchanged since 2002, cold, unbreathing), held in place by the Varley seal until Silas's lamp fails (B4a). | None. | Stage 6 encounter. Uses the hooded figure (built in code). |
| **The Tall One** | | The Answer's tall outline. Not a body. | None. | Every `shadow` reaction. |
| **Silas Varley** | 1955 (71) | Reeve. Rigged the Lot. Claimed as the seal. | Unknown. | Confession, ledger. Lamp fails at Stage 4. |
| **Dorrit Pell** | 1960 (66) | Teacher. Answered the voices to hold the children back. Claimed. | Unknown. | Register of the Lot. The rhyme. |
| **Old Wynne** | 1940 (86) | Hollowdene's former photographer. Fled to Dunmere in 2002. Stays awake. | To warn travellers. | Note, photograph. |
| **The Quiet Ones** | | The fully taken. | None. They listen. | Stealth threat, Stages 6 to 9. |

The hero's father, an outsider, left before the hero was a year old and has no part in the story.

## B6. Grandmother's backstory and how the hero was raised

Oriel Hallam was born in Hollowdene and became the ninth Keeper in 1990. She learned the work from her mother: speak the names, answer the dark, never say a true thing down the well. She believed, like every Keeper, that the lie was a kindness.

**2002.** The hero was due to be Told on Hollow Eve, as every child was on the Eve after their first birthday. Oriel knew Silas meant harm and knew what the Telling would cost. **That afternoon, before the Telling, she carried the nineteen-month-old out of the village** and left the child with her sister Greta in the town. On her way out she stopped at the well and whispered a **false name** down the lid, a name that belongs to nobody, so that the Answer would believe the Telling done. She went back for the night. The Lot was rigged. The Great Answering followed.

**2002 to 2014.** Oriel lived in the town house with Greta and the child, and raised the hero. She went back to renew the three names: once a year at first (always on Hollow Eve), then every month, then every week, because every year a naming held for less. She lit a lamp jar on the town house step every Hollow Eve ("one for the road") and taught the hero to do it.

**2014.** The hero was thirteen. Oriel said she was going to visit and did not return. She moved permanently into the Keeper's Way and spoke the names nightly. She left the old trunk and her belongings behind.

**2014 to 2019.** Greta raised the hero. Greta died in 2019, when the hero was eighteen. The hero has lived alone in the house since, and has kept lighting the step jar on Hollow Eve.

**The past year.** Oriel's voice failed. Dunmere emptied. The Quiet Ones began to stir. Oriel learned something no Keeper had: that Tam listens only to what is true, and that every Keeper before her had lied. She tried once to tell him and lost her nerve (Daybook). She is ashamed. She also fears that if the truth ends the Answer, all the lamps may go out with it, including Ines's. *(The sentence that followed here said Oriel "called the hero" by writing the letter. It is removed: whether she sent the letter is undecided, `[OWNER REVIEW 1]`.)*

**The letter.** `[ON HOLD: OWNER REVIEW 1, 4]` The earlier paragraph here described a two-part letter written by Oriel: a kind top half, and a confession she tore off and hid in the Keeper's House. Slice 14 replaced the letter with a one-page, unsigned letter with no torn edge, so that account no longer holds and is removed. This paragraph does not say who wrote the letter or where the torn page came from.

## B7. How the letter was delivered (exactly)

**Status: partly on hold (Slice 14).** Slice 14 replaced the letter with a one-page, unsigned letter and nothing on its back. Steps 1 and 2 are retired, as Slice 14 says. They described who wrote the letter, how it was torn in two, what was written on its back, and who gave Tam the key. None of that is current. Who wrote the letter and how Tam came to have it are undecided: `[OWNER REVIEW 1, 2, 3]`. Steps 3 to 6 are kept, as built, with the marked changes.

1. *(Retired by Slice 14. `[OWNER REVIEW 1, 2]`)*
2. *(Retired by Slice 14. `[OWNER REVIEW 1, 3]`)*
3. **Before he left Hollowdene** Tam put the rusty key where the road ends, in the light of the lamp post at the village entrance (`key_spot`). Who gave him the key is undecided: `[OWNER REVIEW 3]`. He then took the letter. Where he got it is undecided: `[OWNER REVIEW 2]`.
4. **On Hollow Eve at dusk**, the hero lit the step jar, as the house has every Hollow Eve since 2002 (Oriel, then Greta, then the hero). The Lamp Road's jars and lamps are lit from Tallow Green onward by the same custom. Under the Eve rule (B3a) Tam can step from any lit lamp on the road to the next, whatever the distance. He stepped from lamp to lamp to the hero's step jar.
5. He stood in the jar's light, walked the few steps to the doormat and back (his bare prints end at the jar), then **stepped from the jar into the lit desk lamp in the bedroom**. A closed door does not stop him, because he does not cross the floor between lamps. In the bedroom, within the desk lamp's light, **he put the letter in the trunk and knocked three times on the lid** (three knocks and a pause). The old map lies in the trunk beside the letter (Slice 14). Whether Tam brought the map too is undecided: `[OWNER REVIEW 2]`. The hero heard the knocks and began searching. That is the first scene of the game.
6. He stepped back into the lamp and was gone. He walks ahead of the hero from lamp to lamp for as long as the lamps burn.

He did not "travel" in daylight and he is not a forger. The knock pattern in the bedroom is the same pattern the hero hears from the hollow tree in the forest. It is how Tam says *this way*.

## B8. Complete chronological timeline

| When | Event |
| --- | --- |
| 31 Oct 1871 | Tam falls down the shaft. Josiah Varley orders the lid. |
| 3 Nov 1871 | Tam dies in the sump. |
| 5 Nov 1871 | The calling begins again. Hester Hallam answers it with a lie. |
| 1872 to 2001 | The Lamp Road is kept. The Lot is drawn yearly. Children are Told. Keepers pass down the lie. |
| 1946 / 1950 / 1976 | Oriel, Greta and Ines are born. |
| 1975 | Greta leaves Hollowdene after a quarrel about the Lot. |
| 1990 | Oriel becomes Keeper. |
| 1999 | Ines finds the Varley ledger. She intends to expose it. |
| Mar 2001 | The hero is born in the house with the green door. |
| Mar 2002 | The hero's first birthday. The Telling is set for the next Hollow Eve. |
| 31 Oct 2002, afternoon | Oriel takes the 19-month-old to Greta in the town, and whispers a false name down the lid. |
| 31 Oct 2002, night | The Great Answering. Silas rigs the Lot. Oriel claims Dorrit, Silas and Ines. The village is taken. The road is closed. |
| 2002 to 2014 | Oriel raises the hero with Greta. She returns to Hollowdene to renew the names, yearly at first, then monthly, then weekly, as each naming holds for less. |
| 2014 | Oriel "goes to visit" and does not return. Greta raises the hero (13 to 18). |
| 2019 | Greta dies. The hero inherits the house. |
| Past year | Oriel's voice fails. Dunmere empties. The Quiet Ones stir. (The letter is written some time before tonight. Who writes it is undecided: `[OWNER REVIEW 1]`.) |
| Tonight, Hollow Eve 2026, dusk | The hero (25) lights the step jar. Tam delivers the letter and knocks. `[OWNER REVIEW 2]` |
| Tonight | The journey. The hero lights the gate lamp. Oriel must speak the welcome and drops Silas's name. Silas's lamp fails as the hero finishes exploring the village. The Lamplighter walks. The hero goes below. |

## B8a. How letter, map, torn page and passage connect

```
Step jar lit on Hollow Eve -> Tam walks the road lamp to lamp -> LETTER (one page, unsigned) in the trunk, OLD MAP beside it
  Letter says "follow the lights along the road"; the map's pencil note says "keep to the lamps, never the short way"
OLD MAP --> TALLOW GREEN board --> DUNMERE note and photograph --> Hill overlook
  every wrong branch on the map is "the short way": the Answer's lure
Road ends: GATE -> light gate lamp -> village dims -> RUSTY KEY (left by Tam)
KEY -> Keeper's House (abandoned) -> three searches --> TORN PAGE slid from under the hearth by Tam
TORN PAGE (the confession; origin and relation to the letter undecided) --> "The way is under the hearth. The stone turns for three names, in the order I cl[torn]"
   -> REGISTER OF THE LOT (Schoolhouse) gives the order: Pell, Varley, Hallam
   -> HEARTH STONE turns -> KEEPER'S WAY -> the chamber under the well in the square
WAY items: Daybook (rules), true tune (bells), lid inscription, Tam's shoe -> THE TRUTH
```

**The letter and the torn page are not linked.** The letter is complete: it has no torn edge and no writing on its back. The torn page is not its missing half and does not come from it. Where the page came from, who wrote it, who left it under the hearth, and whether it relates to the letter at all are undecided: `[OWNER REVIEW 4, 5]`. The diagram's "slid from under the hearth by Tam" and the line "FIRST MAJOR REVELATION" in B9 Stage 5 are the earlier proposal for the page's placement and are kept only until the owner decides. The key's arrival at the gate (B7 step 3, B11) is also unresolved: `[OWNER REVIEW 3]`.

---

## B9. Stages 1 to 5 (implemented gameplay kept; story added)

Stages 1 to 5 keep their gameplay, interactables, flags, positions and order. Only DRAFT strings are replaced (listed in B17) and a few optional text-only details are added.

### Stage 1: Home [IMPL gameplay, NEW-STORY meaning]

- **Opening.** Rainy night, old bedroom. Rain on the window, one desk lamp. At dusk the hero lit the jar on the front step, as every Hollow Eve since Grandmother taught them ("one for the road"). Now, from the trunk, **three soft knocks and a pause**. That is why the hero starts searching. (Audio only, [NEW-SYS]. The hero does not know the knocks are a boy.)
- **Atmosphere.** Wallpaper, floorboards, wardrobe, desk, shelf, trunk, bed. The trunk and its old belongings are Grandmother's, left behind twelve years ago. The trunk looks that old. The letter and the old map lie in it (Slice 14); who put them there is undecided (`[OWNER REVIEW 2]`). The house was Great-Aunt Greta's. She raised the hero from thirteen to eighteen and died in 2019. The hero has lived here alone since.
- **Sees.** Four searchable pieces and the trunk. A photograph on the shelf: a young woman holding a baby in front of a house with a green door and a lamp jar on the step. The young woman's face is turned away. The hero was told she was "an aunt". (Story detail only; the photo already falls flat on search.)
- **Objective.** Find the Letter. **Tasks [IMPL].** `searched_all` (wardrobe, desk, shelf), `found_letter` (trunk, then `letter_pick`), `read_letter`.
- **Clues.** Grandmother's coats. A hat box. The green-door photograph. An unlabelled tin of chalk stubs in the desk drawer (the same chalk Tam uses later).
- **Revelation.** The letter exists. It is one page and is not signed. It begins "It has been twelve years." and asks the hero to come to "our village", because there is something the hero needs to know about their grandmother. It was not in the trunk this morning. (The earlier line said the letter was in Grandmother's hand and called the hero "my little lamp". Both are removed: `[OWNER REVIEW 1, 7]`.)
- **Horror.** The three knocks. Nothing loud. After `task1_done` (existing flicker + sting), the rain stops for two seconds (silence beat, [NEW-SYS] `silence` Fx). It resumes.
- **Sound and light.** Rain, low drone, lamp flicker.
- **Transition.** The old map lies in the trunk beside the letter. That leads to Stage 2.

### Stage 2: The Map [IMPL gameplay, NEW-STORY meaning]

- **Opening.** The letter asks the hero to come to "our village" and does not name it. The hero looks in the trunk again.
- **Sees.** The letter, one page, with nothing on its back. The old map lies in the trunk beside it (found at `old_map`, Slice 14).
- **Objective.** The Letter. **Tasks [IMPL].** `found_map`, `located_village` (`inspected_letter` was removed in Slice 14).
- **Map content [NEW-STORY].** Titled THE LAMP ROAD. The route is red. Three villages are named: Tallow Green, Dunmere, Hollowdene. Small lamp symbols mark the route. In pencil: *"Keep to the lamps. Never the short way."* (Slice 11 put the note on the face of the map; who wrote it is undecided: `[OWNER REVIEW 8]`.)
- **Clues.** The short ways are every wrong branch on the map. The letter no longer says "never the short way": it says only to follow the lights along the road.
- **Revelation.** The destination is a real, named place. The hero knows the name and does not know why.
- **Horror.** Thunder and sting at `task2_done` [IMPL].
- **Transition.** Task 3 starts. The hero picks the destination on the map.

### Stage 3 transition and Stage 4 are described in B10 and B11.

### Stage 5: The Abandoned House (Keeper's House) [IMPL gameplay, DRAFT-REPLACE text]

- **Opening.** Through the opened door (`enterHouse`). One lamp. Rain on the roof.
- **Atmosphere.** The Keeper's House. One room: table, cabinet, hearth, bed. It looks abandoned for years. It is not.
- **Objective.** Search for clues. **Tasks [IMPL].** `entered_house`, `searched_house` (cabinet, table, hearth), `found_clue`.
- **Interactables [IMPL] with proposed text.**
  - `house_cabinet`: *"Plates, every one split down the middle. Nothing fell. They cracked all at once, by something loud."*
  - `house_table`: *"Two chairs. One cup, still full. It is warm."*
  - `house_hearth`: *"The ashes are cold. The stones behind them are warm, and the floor in front is scraped in a curve."*
  - `clue_pick`: label *"Pick up the torn page"* (unchanged). Text after pickup is the page itself (B15).
- **Clues.** The warm cup means someone was here minutes ago (Oriel, by the Way). The scraped arc means the hearth moves. Oriel left the page on the Way side of the hearth stone, and set the cup, plates and ash as a sign that the hero had come. Tam, who was told to push it through once all three are disturbed, slides it out as the lamp goes out [IMPL reaction `searched_house`]. *(This sentence is the earlier proposal for where the page came from and who placed it. It assumed Oriel wrote the letter and tore this page from it. The page is no longer part of the letter, so its origin and its placement are undecided and the sentence is kept only until the owner decides: `[OWNER REVIEW 1, 4]`.)*
- **Horror [IMPL].** `searched_house`: lamp out (Tam stepped through it into the Way, B3a), shadow behind. Proposed: the shadow is the Tall One, standing behind the hero. As the hero turns, it is gone, and small fingers withdraw under the hearth stone (visual only: Tam).
- **FIRST MAJOR REVELATION.** The torn page (B15), which is dated "eight days before the Eve", so its "Three are left" is true as of when it was written (Silas's lamp fails later, tonight): the letter was a lure, Grandmother is the Keeper, the hero was born here and was taken out before the naming, and the way down is under the hearth. *(`[OWNER REVIEW 1, 4, 5]` "The letter was a lure" and "Grandmother is the Keeper" are what the earlier proposal drew from a page that read as the letter's second half. Nothing in the one-page letter says either. Kept unchanged until the owner decides what the page tells the player about the letter.)*
- **Sound and light.** Lamp dies. Page scrapes across stone. A single bell far off.
- **Transition.** Today `task6_done` plays sting, thunder, flicker, then `end` ("To be continued"). **Change needed in Stage 6:** replace the `end` Fx with `n_read` (reading the page) and the phone. See B12.

---

## B10. Stage 3: The Journey, in seven playable sections

### Design of the journey task

- The seven existing steps and flags stay: `j_leave`, `j_village1`, `j_forest`, `j_village2`, `j_river`, `j_hill`, `j_arrive`.
- Each existing step becomes **one section**. Under each step the panel lists **sub-objectives** [NEW-SYS: `Step.subs`, shown only under the first undone step].
- A step flag is still set by its existing zone in `STEP_ZONES`. New optional field `requires: string[]` on a zone: it only fires when every listed sub-flag is set. [NEW-SYS]
- To stop the player walking past an unready section, the path can be blocked by a diegetic blocker until the section is complete [NEW-SYS: `blockedUntil`]. If this is cut, the zone simply does not fire and a caption says what is missing.
- **Mandatory** sub-objectives carry story. **Optional** ones are collectibles with a fallback elsewhere, so no clue is lost.
- Positions are approximate (metres, from `journey.ts`). Final placement is tuned in the scene.
- **Every sub-step has a world reaction.** Existing step reactions are kept and re-explained.
- **Essential versus optional.** Essential clues are mandatory sub-flags that gate the section zone. Optional collectibles have a fallback (B18) and never gate anything.
- **A lamp going out on the journey is not a death.** R4 applies only to **claimed** lamps in Hollowdene. A resident of Dunmere or Tallow Green who puts out a lamp is hiding, not dying.

### The hush ramp: stealth is taught, not sprung

B14 is the **only** definition of the rule. This table does not describe a different rule. It only says where each step of the ramp is met, using B14's words (hear, approach, hush, answer).

| Where | What the player meets | Anything that can hear the hero? | Can the hero fail? |
| --- | --- | --- | --- |
| Journey 3 (forest) | Atmosphere only: the knock is repeated (R1) and the late footsteps are a scripted cue. Nothing is asked of the player. | No. Echoes are not Listeners. | No. |
| Journey 4 (Dunmere) | Wynne's note says to stand still. The optional hum and the watcher invite the player to try. Atmosphere only. | No. | No. |
| Journey 6 (hill) | **The first hush.** The signpost says the word first ("hush when it rings"). The bell tolls. After a 3 s grace a 10 s listening window opens in which the Tall One hears walking and sprinting **at any distance** (an intentional exception to distance-based detection, B14) but not standing still or creeping (hold `C`). If it hears, it **approaches**: it steps 5 m nearer and never closer than 12 m, and the window restarts. | The Tall One, for the window only. | **No.** No strikes. It repeats until the player hushes. |
| Stage 6 (night) | **The same rule, now with strikes.** The Lamplighter hears, approaches the spot where she heard, stops at 2.5 m and listens. Her first pass is at ×0.7. The well bell is a decoy that draws her to the well. | The Lamplighter. | Soft fail on the third live strike. |
| Stage 8 (underground) | **The same rule at a different scale** (×0.4, a narrow corridor). The figures hear, take one step of at most 0.6 m, and stop at 1.2 m. Passable by creeping or by hooded walking. | The eight Quiet Ones in niches. | Soft fail on the third live strike. |
| Stage 9 (chamber) | **The same rule at the Gallery's scale** (×0.4). The forty Quiet Ones of the Chorus are each an ordinary Listener, with the same strikes and stopping distance as the Gallery. The Chorus also speaks (voice only), and pressing "Answer" on a voice is the only other failure. | Each Quiet One of the Chorus, individually. | Soft fail on the third live strike, or on pressing "Answer". |

### Reading the journey: the Lamp Road is the Answer's reach

The further along the road, the more the Answer has taken. Because it can only reach along the road by voice and by the Tall One (an outline it shows where its voices are strongest, B3), what the hero meets is **sound and glimpses**, never a body, until Stage 6. Tallow Green is whole. The forest listens. Dunmere is half-taken. The river is the last barrier. The hill is where it lets the hero see what it wants. The final street is its door. The red route is the road the dead used. Every green side road is "the short way", and each dead end holds a roadside shrine with one lamp jar and a faint voice calling the false name (optional micro-event, uses the `voice` cue).

---

### Section 1: Leaving Home (`j_leave`, zone (0, -30))

**Main objective.** Close the door behind you, find what was left at the threshold, and check the route.

| Sub-flag | Kind | What the player does | Object (ID, ≈ position) |
| --- | --- | --- | --- |
| `j1_door` | mandatory | Pull the front door shut. | `j1_door`, east face of the house ≈ (-6.5, -8) |
| `j1_prints` | mandatory | Examine the small bare footprints. | `j1_prints`, doorstep ≈ (-4, -6) |
| `j1_map` | mandatory | Open the map outdoors and check the red route. | map key [IMPL]. Flag set when the map is opened in the journey scene [NEW-SYS: store hook] |

- **The unusual thing.** Bare child's prints in the mud, wet and sharp despite the rain. They start at the lamp jar on the step (the existing `home_lamp`, lit at dusk), go to the door and back, and **end at the jar** (he stepped into the lamp, B3a). A chalk arrow, drawn low on the gatepost beside the jar ≈ (-3.5, -5.5), inside the jar's light, points up the road. (This is how Tam arrived and left, B7.)
- **Caption (prints).** *"Small. Bare. They start at the lamp I lit, go to the door, come back to the lamp, and stop. The rain has not touched them."*
- **Clue.** `clue_prints`. Something small came out of the step lamp and left the letter (how it came to have it: `[OWNER REVIEW 2]`). The hero thinks "a child", then "that is not possible", then walks on.
- **Completion.** `j1_door`, `j1_prints`, `j1_map` set, then the player reaches the `j_leave` zone.
- **Reactions.** `j1_door`: the house lamp (`home_lamp`) flickers and the windows go dark; a single far bell. `j1_prints`: sting (soft). `j1_map`: the route on the map draws once in red from the house. Existing `j_leave` has no reaction. Proposed: the rain eases for two seconds (silence beat) as the hero steps onto the road.
- **Audio and visual.** Rain, door creak and latch, one bell, lamp flicker.
- **Mystery link.** The prints and the chalk are Tam. The hero is told, without being told, that they are being guided.

### Section 2: The First Village, Tallow Green (`j_village1`, zone (41, -252))

**Main objective.** Walk the street and find out what the Lamp Road is.

| Sub-flag | Kind | What the player does | Object (ID, ≈ position) |
| --- | --- | --- | --- |
| `j2_board` | mandatory | Read the notice board. | `j2_board` ≈ (23.5, -170) |
| `j2_matches` | mandatory | Take a box of matches from a chandler's step. | `j2_matches` ≈ (41, -204) |
| `j2_chime` | optional | Listen to the wind chime outside the chandler's. | `j2_chime` ≈ (24, -216) |
| `j2_man` | optional | Speak to the old man at the gate of the last house. | `j2_man` ≈ (36, -246) (dialogue, N11) |
| `j2_lane` | optional | Follow the side lane to the roadside shrine (the first "short way"). | `j2_shrine` ≈ (-6, -196) on `w_town_west` |

- **Setting.** A normal village. Lit windows, dogs, a radio. Every sill has a lamp jar. As the hero walks past, curtains close one by one. Nobody greets them. Nobody is unkind.
- **Clue (board).** The Lamp Road, three villages, "lamps lit by dusk on the Eve, by order of the Keeper's House." It also lists the road's distance: Tallow Green to Hollowdene. See B15 for the text. This tells the hero the map's red route is a named, kept road and that the Keeper's House is the destination.
- **The insignificant detail.** The wind chime plays six notes. The hero hums the next line without choosing to: *"Gran used to hum this. She never said what it was."* This is the **true tune** (B14). It is a village tune, and the hero knows it as a lullaby. It pays off in Dunmere (a wrong version), the nursery (the true one) and the bell puzzle in Stage 8.
- **More to explore.** The old man at the gate of the last house says, in four lines, what the village will not put on the board: *"Don't answer if you're called after the last lamp. And keep quiet on the hill."* The side lane west ends at a roadside shrine with one lamp jar and a faint voice calling a name that is not the hero's. The player can walk away. This is the first "short way". It teaches that dead ends are lures without punishing anyone for visiting.
- **Completion.** `j2_board` and `j2_matches` set, then the `j_village1` zone.
- **Reactions.** `j2_board`: the lamps on the street ahead go out one by one, then the curtains close. `j2_matches`: sting (soft). `j2_chime`: the chime stops mid-note when the hero turns away. Existing `j_village1`: none. Proposed: all lit windows behind the hero go dark. People are afraid of the road behind you.
- **Audio and visual.** Radio hiss cut off, dogs silent, chime, curtains.
- **Mystery link.** Introduces the Lamp Road, the Keeper's House, the tune, and the first sign that ordinary people know and fear what the hero is walking into. Matches are needed later.

### Section 3: The Forest Road (`j_forest`, zone (190, -500))

**Main objective.** Follow the narrow road, find the hood-lamp, and find out who is knocking.

| Sub-flag | Kind | What the player does | Object (ID, ≈ position) |
| --- | --- | --- | --- |
| `j3_lamp` | mandatory | Take the abandoned hood-lamp from the fork. | `j3_lamp` ≈ (95, -328) |
| `j3_trail` | mandatory (auto) | Follow the small prints to the bend. | zone ≈ (92, -378) |
| `j3_knock` | mandatory | Knock on the hollow tree where the tapping comes from. | `j3_tree` ≈ (90, -381) |
| `j3_slate` | optional | Search the hollow for a child's slate. | `j3_hollow` ≈ (90, -381) |

- **The useful object.** A **hood-lamp**: an old hooded tin lamp left lit at the fork, pointed down the correct branch. [NEW-SYS] Picking it up gives the player a **shutter**: hold a key (e.g. `Q`) to hood the lantern. Hooded means a dim glow and a smaller heard-radius (B14, stealth). The lamp replaces the lantern's behaviour; the hero's lantern model stays.
- **The unusual sound.** From the bend comes slow tapping, **three knocks and a pause**: the same pattern the hero heard from the trunk at home. The player follows it to a hollow oak. This is Tam saying *this way*.
- **Evidence of a recent traveller.** Fresh bare prints on the mud shoulder, chalk arrows on the trunks (visible near the hood-lamp), a dropped slate pencil.
- **Horror event, "The Answering Wood".** When the player knocks, the knock is returned from every direction, circling: the Answer returning what it was given (R1). Tam's own knocks stop. Then every forest sound cuts out. For eight seconds there is only the hero's own breathing. Then steps in the leaves, one beat behind the hero's, stopping when the hero stops. No figure is seen. The knock coming back is the Answer **repeating** a deliberate call (R1). The late footsteps and the silence are **scripted atmosphere** (B14, "Repeat is not hear"): the Answer is not detecting the hero's steps, they are not a Listener, they cannot strike the hero, and the player is asked to do nothing. The trail lamps ahead flicker in turn, one by one, as the hero walks, as if something were stepping through each (it is: Tam, B3a).
- **Hollow contents (optional).** A slate with tally marks and a small drawn square, and a child's chalk stub: Tam counts the travellers.
- **Completion.** `j3_lamp`, `j3_trail`, `j3_knock`, then the `j_forest` zone [IMPL].
- **Reactions.** `j3_lamp`: the hero's light steadies and warms. `j3_knock`: the knock-back and silence event, then trail lamps flicker out ahead. Existing `j_forest`: thunder + sting [IMPL], and now the rain falls hardest here because the Answer's reach is thick.
- **Audio and visual.** Knocking (generated), delayed echo on the knock, rain cut and returned, leaf steps, fog closing in.
- **Mystery link.** First demonstration of R1: it returns what you give it. Introduces the hood-lamp.

### Section 4: The Second Village, Dunmere (`j_village2`, zone (214, -616))

**Main objective.** Learn who is following, and get out.

| Sub-flag | Kind | What the player does | Object (ID, ≈ position) |
| --- | --- | --- | --- |
| `j4_note` | mandatory | Read the note in the lit window of `v2_w_528`. | `j4_window` ≈ (185, -528) |
| `j4_seen` | mandatory (look) | Notice the small figure in the light of a lit window. | look-trigger ≈ (205, -575) |
| `j4_photo` | optional | Take the photograph from the sill. | `j4_photo` ≈ (185, -528) |
| `j4_hum` | optional | Listen at the lit window of `v2_e_596`. | `j4_listen` ≈ (216, -596) |

- **Setting.** Houses dark but for two. Dead lamps at z -520, -548, -590. Doors ajar. A kettle still warm in the lit house.
- **The lit house.** The window of `v2_w_528` shows a table set for two, steam on a cup, a blanket on a chair, and on the sill a note and a photograph (B15). Old Wynne is not visible. She has stayed awake for three nights.
- **The photograph.** Taken by Wynne on the morning of the Eve, 2002: Oriel, Ines and a baby beside the well in the square. Ines's face is clear. On the back: *"Telling-day, Hollowdene. Morning."* and, in pencil in a different hand: *"This one is not to be Told."* The bedroom photograph at home was taken on the same morning, a few minutes earlier, in front of the house with the green door.
- **Optional: the hum.** In the lit window of `v2_e_596` a woman sits by a lamp, her back to the glass, humming the six-note tune with **the last note wrong** (B14). She is a Quiet One taken from her sleep. The lit lamp is a lure, not a claim. She does not turn.
- **The watcher.** At z ≈ -575 a small figure stands in the spill of light from a lit window, facing the hero. It is child-height. When the hero comes within 8 m or looks for three seconds, it is gone and wet small prints lead on. Twice more it stands farther on. Each time, as it leaves, the lit window or lamp it stood in flickers (it has stepped through, B3a). Tam cannot go anywhere in Dunmere that is not lit.
- **The escalation (what makes Dunmere worse than the forest).** (1) Doors ajar. (2) A warm kettle and nobody home. (3) The hero's footsteps echo, one beat late, then **two** echoes (a scripted cue, not detection). (4) The first hum. (5) The watcher, closer each time. (6) Wynne's note, which names what is happening. (7) As the hero leaves, the shadow appears behind (the Tall One).
- **The follower.** Existing `j_village2` reaction [IMPL]: the lit house `v2_w_528` goes dark and the `Shadow` appears behind. Re-explained: Wynne **puts out her own lamp** when the Tall One comes, because a lit lamp is what the Answer follows. She is not hurt. The note has already told the player: *the small one walks ahead, the tall one behind.* The tall one is the **Tall One**, an outline the Answer shows where its voices are strongest. It is not a body and it cannot touch anyone. It only moves when you do not look.
- **Completion.** `j4_note` and `j4_seen` set, then the `j_village2` zone.
- **Reactions.** `j4_note`: the lit window's curtain falls shut. `j4_seen`: the lit window the figure stood in flickers once. `j4_photo`: sting, a wet small print appears on the sill. Existing `j_village2`: lightOut `v2_w_528` + shadow [IMPL].
- **Audio and visual.** Echo steps, a far bell, the hum, silence broken by one bark that is cut off.
- **Mystery link.** Delivers the first full rule set (follower, tall one, small one), shows the hero's own past in a photograph, and plants the false tune.

### Section 5: The River Crossing, Aske Bridge (`j_river`, zone (341, -650))

**Main objective.** The old bridge is broken. Find a way across.

| Sub-flag | Kind | What the player does | Object (ID, ≈ position) |
| --- | --- | --- | --- |
| `j5_gap` | mandatory | Examine the gap in the middle of the bridge. | `j5_gap` ≈ (330, -650) |
| `j5_planks` | mandatory (composite) | Test the six planks in the toll hut by knocking on each. Three ring true and can be taken; three are rotten and crumble. | `j5_plank_1` … `j5_plank_6` ≈ (297, -655). The three sound planks set `j5_pt1`, `j5_pt2`, `j5_pt3` |
| `j5_bridge` | mandatory | Lay the three sound planks across the gap (uses item `planks`). | `j5_gap` after `j5_planks` |
| `j5_ledger` | optional | Read the toll ledger in the hut. | `j5_ledger` ≈ (297, -656) |
| `j5_boat` | optional | Pick up a drifted paper lamp-boat from the bank. | `j5_boat` ≈ (326, -664) |

- **Damage.** Three planks are missing from the middle of the deck. The Varleys pulled them in 2002 to close the road. The water below is black and still. A rope barrier hangs half-cut.
- **The puzzle (an actual obstacle).** The toll hut holds six planks, stacked together. The player **knocks on each one** (the knock is the hero's tool): a sound plank rings true and can be taken, a rotten one gives a dull thud and crumbles. Three are sound. This teaches the player to **listen** before the hill does. Then the player lays the three at the gap. [NEW-SYS: removable blocker on the deck; item consumed once; sound-based interactables.] There is no way to fail: a crumbled plank just stays crumbled.
- **The ledger (optional).** Each Hollow Eve until 2013: "O. Hallam, returning." After that, nothing. And, at the bottom, in a child's block letters in white chalk: **COMING.** Tam wrote it, standing in the light of the hut's lantern, which is lit on the Eve by the old toll-keeper's custom (B3a).
- **The mysterious event.** From the middle of the bridge the river goes perfectly still and reflects a clear sky though it is raining. Downstream, paper lamp-boats drift **upstream**, each with a name inked on its prow: D. PELL, S. VARLEY, I. HALLAM, and one blank. Oriel floats the three names down the underflow each night so the river will know them; the Answer turns them round. The hero's blank boat touches the bank and stops. (Oriel did not float the fourth, blank boat. The Answer did, calling for the one name it was never given. Blank because the hero was never Told.)
- **Completion.** `j5_gap`, `j5_planks` (all three sound planks), `j5_bridge`, then the `j_river` zone [IMPL].
- **Reactions.** `j5_gap`: sting (soft), a plank creaks. `j5_planks`: lamp on the bridge flickers. Each knock is answered, once, from under the water, until the player stops knocking. `j5_bridge`: the bridge lamps come on; the river goes still. Existing `j_river`: thunder [IMPL]; proposed addition: all the drifting boats' lights go out.
- **Audio and visual.** Water, creaking boards, a reflection that does not match the sky, the boats' faint lights.
- **Mystery link.** Names the three claimed (optional; fallback in B18). Shows the Answer can bend what the hero sees.

### Section 6: The Hill Path, Hollow Rise (`j_hill`, zone (598, -962))

**Main objective.** Climb through the fog, learn what the bell means, and look down on the village.

| Sub-flag | Kind | What the player does | Object (ID, ≈ position) |
| --- | --- | --- | --- |
| `j6_post` | mandatory | Read the old signpost at the first switchback. | `j6_post` ≈ (400, -745) |
| `j6_hush` | mandatory (auto) | Hush (stand still, or creep by holding `C`) through the bell's 10 s listening window. | zone ≈ (468, -850) |
| `j6_view` | mandatory | Reach the overlook and open the map to confirm Hollowdene. | `j6_view` ≈ (520, -932) |
| `j6_rest` | optional | Read the carvings in the pilgrims' shelter. | `j6_rest` ≈ (418, -832) |

- **The signpost.** One arm reads HOLLOWDENE 2 MI. A second arm has been sawn off recently. Chalked below: *"WALK WHEN THE BELL IS STILL. HUSH WHEN IT RINGS."* (Tam's hand.)
- **The resting place.** A roofed bench with a dead brazier. Hundreds of names are carved into it. The oldest are crossed out. The last three are not: *O. HALLAM, I. HALLAM*, and a small *T.* (Oriel carved hers each Eve on her way. Ines carved hers at 23. The *T* is fresh.)
- **The frightening moment.** Fog closes to 8 m. The bell tolls once, from the valley. Behind the hero steps begin, one beat late. Ahead, 30 m up the path, a tall silhouette stands in the fog. The bell's echo takes ten seconds to die. The silhouette is the Tall One. This is the **first hush**, and it is exactly the rule in B14 with four stated differences (grace, a whole-scene window, no strikes, repeats until success): the bell tolls; after a 3 s grace a 10 s listening window opens; **if the hero hushes, the Tall One does not hear and the steps stop; if the hero walks or sprints, it hears and approaches** (steps 5 m nearer, never within 12 m, and the window restarts). Nothing can fail the hero. The signpost has already said the word, and the hint after a first failure says the rest.
- **The overlook.** The fog parts. The whole valley below is lit: hundreds of windows, like a festival. It is beautiful and wrong. Opening the map confirms the marker is at the destination.
- **Completion.** `j6_post`, `j6_hush`, `j6_view`, then the `j_hill` zone [IMPL].
- **Reactions.** `j6_post`: fog tightens. `j6_hush`: the silhouette vanishes, footsteps stop, the lantern relights. `j6_view`: the valley glows, then flickers. Existing `j_hill`: flicker + sting [IMPL].
- **Audio and visual.** Bell, fog pulse, delayed steps, the valley glow, wind.
- **Mystery link.** Teaches Hush. Shows the festival illusion that collapses at the gate.

### Section 7: Arrival at the Hidden Village (`j_arrive`, zone (608, -1072))

- **[IMPL] Layout, DRAFT (no story added).** The street no longer ends at the foot of a hill. Hollowdene stands on a flat floor south of the gate: the final street runs on to z -1152 between two rows of dark houses (the `hd_` houses and the `fin_` houses) and ends at the Keeper's House (north end of the village, B12). `j_arrive` is now completed at (608, -1140) at the end of that street, not at (608, -1072). The valley's festival lights are now the front windows of those houses. Three claimed windows stay lit (`CLAIMED_HOUSES` in `src/core/journey.ts`). Which houses, and every position, are the implementation's choice: owner to confirm.
- **[IMPL] Soft gates, DRAFT (no story added).** So the hero cannot walk past a leg and end at "0 m to go" with a mandatory sub-objective still undone, an invisible gate holds her at the end of each of the first five legs (and just inside the gate of Hollowdene until the gate lamp is lit). It opens when the leg's step is complete, and the existing caption "Not yet: ..." names what is missing. No fail, no damage. See `LEG_GATES` in `src/core/journey.ts`.

**Main objective.** Reach the gate, see the village for what it is, and announce yourself.

| Sub-flag | Kind | What the player does | Object (ID, ≈ position) |
| --- | --- | --- | --- |
| `j7_gate` | mandatory | Read the gate board. | `j7_gate` ≈ (601, -998) |
| `j7_lamp` | mandatory | Light the gate lamp with the matches. | `j7_lamp` ≈ (605, -1001) (needs item `matches`) |
| `j7_ash` | optional | Examine the broken ash line across the road. | `j7_ash` ≈ (606, -1020) |

- **Setting.** The final street. Rain stops dead at an invisible line a few metres before the gate: the ground beyond is dry. No birds. Every chimney cold. A lamp jar on every lintel. A line of ash across the road, broken by footprints, the old boundary.
- **The gate board.** HOLLOWDENE. KEEP A LAMP. A hook for a traveller's light. The lit gatehouse lamp on the final street is the Keeper's signal that an heir is expected (the existing lit house `fin_e_1034`).
- **The action.** Light the gate lamp with the matches (not consumed). The valley's glow dies as the lamp catches, house by house, until only the three claimed windows and the gatehouse remain. This is the real village. Far below, a bell tolls once: the gate has been lit, and Oriel, in the Way, is obliged to speak the welcome. It costs her a name for the night (B4a). The player crosses the line where the rain stops, and the gate closes behind them without a hand on it.
- **Completion.** `j7_gate`, `j7_lamp`, then the `j_arrive` zone.
- **Reactions.** `j7_gate`: sting. `j7_lamp`: the bell tolls once, the festival lights die. Existing `task4_done`: sting, thunder, `arrive` after 3 s [IMPL].
- **Audio and visual.** Rain stops, bell, windows dying, silence.
- **Transition.** The `arrive` Fx fades into the village scene. The village is Stage 4.

---

## B11. Stage 4: The Hidden Village [IMPL gameplay, NEW-STORY meaning]

- **Opening.** The hero steps in through the gate. The valley is dark and dry.
- **Atmosphere.** Quiet. No wind. Three lit windows. Dead trees, cart, fences, lamp posts (existing dressing).
- **Sees.** Three lit houses: `lit_house_a` (a slate in the window: the schoolhouse), `lit_house_b` (a portrait on the wall: the Reeve), `lit_house_c` (a green door). A well in the square. At the north end, the abandoned house.
- **Objective.** Explore and find a house. **Tasks [IMPL].** `explored_village` (`zone_lit`, `zone_square`, `zone_road`), `found_house`, `door_unlocked`.
- **Interactables [IMPL].** `key_spot` (key), `house_door`.
- **Key [DRAFT-REPLACE].** Label "Pick up the rusty key". Proposed text: *"A rusty key on a string. The tag reads: KEEPER'S HOUSE. The string is wet."* Tam left it where the road ends (B7). Who gave it to him is undecided, and the letter no longer says it is waiting: `[OWNER REVIEW 3]`.
- **Reactions [IMPL, re-explained].** `explored_village`: `lit_house_b` goes dark. That is Silas Varley's lamp, the seal, failing because Oriel must answer the gate and can only speak two of her three names (B4a). His claim ends. `found_house`: shadow + sting: the Tall One, first sight in the village. The Lamplighter (Marta) is not seen until Stage 6. `task5_done`: door opens, flicker, sting, `enterHouse`.
- **Horror.** Silence and one lamp dying with no explanation. That is the point.
- **Transition.** Door opens by itself. The hero walks in.

---

## B12. Stages 6 to 9 (new)

All four stages are **[NEW-STORY]** and need **[NEW-SYS]** work (section B16). New task IDs are added after `task6` in `TASKS`: `task7`, `task8`, `task9`, `task10`. The task panel already shows the first task with an undone step, so no change to `activeTaskIndex` is needed.

### Stage 6: The Night (`task7`)

Panel. Title **The Night**. Brief *Do not answer.* Hint *The lamps are people.*

| Step text | Flag | Completed by |
| --- | --- | --- |
| Read the torn page | `n_read` | Opening the page (reader modal). |
| Let the telephone ring out | `n_phone` | Not pressing "Answer the telephone" for 12 s while it rings, or pressing it (see below). |
| Leave the house | `n_out` | Entering the exit zone inside the house (needs `n_phone`). |
| Look in the lit windows | `n_windows` (composite of `n_win_a`, `n_win_c`) | The two window interactables. |
| Keep the lamps lit | `n_survive` | The Lamplighter is drawn away to the well and the lamps are still burning. Lamp C always is (see below). Lamp A is, if the hero was quiet or quick (`dorrit_saved`). |

- **Opening scene.** The hero reads the page in the Keeper's House, lamp out, rain on the roof. A black telephone on the cabinet, which was there all along and never noticed, begins to ring. (Its cord is unplugged. The Answer is repeating the sound the Keeper's phone made in 2002, R1.)
- **Environment and atmosphere.** The house, then the village at midnight. Dry air, no wind. The well hums. Lit windows A and C. B is dark.
- **What the player sees.** The phone. The unplugged cord (after). Two seated figures behind glass, one in each lit house, facing their lamps. A tall hooded woman walking up the street with a long brass snuffer.
- **Main objective.** Keep the lamps lit.
- **Why the player survives and cares.** The player has just read that every lit window is a person. The two in front of them are breathing. The hooded woman is walking toward the nearer one. The player is the only one who can draw her away.
- **Objects.** `h_phone` (house, on the cabinet), the house door (exit zone), `n_win_a` ≈ (-6.8, 12), `n_win_c` ≈ (6.8, -16), `well_bell` at the well (0, 1), cover: cart, dead trees, fences.
- **The phone (first lesson of R3).** It rings. If the hero lets it ring out, the line goes dead and the cord is seen to be unplugged. The prompt is labelled "Answer the telephone" so the rule is clear. If the hero answers (picks up the receiver), a voice that is Ines's, as the Answer holds it, says the false name: *"Come to the door, I'm cold."* This is answering (R3). It cannot hold the hero, but it **learns the hero's voice and its Quiet Ones turn toward the house**. **The special consequence, stated plainly:** the hero's lantern is snuffed (relight with the matches), and the Lamplighter's round **starts nearer the schoolhouse**, so saving Dorrit is harder. **The stage does not restart, no strike is registered, and the hero is not moved.** This is an Answer, not a hearing, so it sits outside the three-strike rule (B14, exceptions table). The player is told in three ways: the word "Answer" on the prompt, the page's earlier "do not answer", and a one-time line afterwards: *"It heard you. Hush."* The strike tick marks do not change, which shows it was not a strike. Either way `n_phone` is set. `n_answered` is also set when answered. There is no dead end, and no one dies for it.
- **The windows.** Through each window: a person in a chair facing a small lamp, breathing, fogging the glass. A card on each door: **D. PELL** and **I. HALLAM**. The hero sees the family name. A hand moves slowly toward the lamp, every few seconds.
- **The first genuinely frightening encounter: the Lamplighter.** When both windows are seen, a bell tolls once. The street lamps die from the south. A tall hooded woman (the existing hooded model) walks in from the south end carrying a long snuffer, at walking pace. This is **Marta Varley** (B4a): a taken woman, unchanged since 2002, no longer held in place by the Varley seal now that Silas's lamp is out. She is not hunting the hero. She listens and goes to lamps and to noise. She goes to house A (its door is open, as the schoolhouse door always was), snuffs the lamp (a small exhale), and the claim on Dorrit ends. She then comes up the street toward C. She does not run and she does not see. She **listens**. **She only goes through open doors.** C's green door is bolted from inside, so she stands at it with her head against the wood, listening. The hero can never open it while she is near (the prompt is not offered), so Ines cannot be lost in play.
  - **Gameplay [NEW-SYS: Walker, Hush].** She follows a patrol path. She hears by the radii, strikes and feedback in B14 (the same rule as the hill, with strikes). Her first pass has radii ×0.7. She only goes through **open** doors. She walks at walking pace and never beyond the last place she heard the hero.
  - **Cover and hush.** Hide behind the cart, trees and fences and hush while she passes: stand still, creep (hold `C`), or hood the lantern (`Q`). Patrol paths keep at least 3 m from every hiding place.
  - **The bell.** The player can run to the well and ring `well_bell`. This is a **decoy**: the bell is heard at the well and registers no strike (B14). She **approaches the well**, stops 2.5 m from it, and listens for 20 s, which draws her away from A and C. It also wakes the well (it hums louder).
  - **If she hears the hero.** One strike is registered (after 0.5 s inside her radius, or at once for a door or a pickup). She **approaches** the spot where she heard, stops 2.5 m short, and listens for 5 s. A hero who hushes there is outside her still radius and is not heard again. Strikes are forgiven one per 20 s of quiet. The **third live strike** is the soft fail (lantern snuffed, hero returned to the house door, encounter restarts). There is no death, and no lamp is lost by the hero being heard.
  - **What the player's choices decide.** A fast, quiet player rings the bell **before** she reaches A: Dorrit's lamp survives and `dorrit_saved` is set. If the Lamplighter snuffs A, Dorrit's claim ends and by the next toll she is a Quiet One: in Stage 7 she is found still seated in her chair, cold and unresponsive, her lamp dead. The answered phone makes this harder. Nothing else is lost. The cost is carried to the endings (B13).
  - **Why a fail resets and does not strand the story.** Three strikes turn the hero back (soft fail, B14) and the round restarts from before the Lamplighter reached A. Dorrit's fate depends on how fast and quiet the hero is, never on an unavoidable event.
- **Clues.** Cards A and C. The Quiet Ones in the dark windows (see below). The Lamplighter's hood: the same hooded figure as the loading-screen ghost, so players who saw the title already know her.
- **Revelations.** The lamps are people (R4). A Hallam is alive in the lit house. The tall hooded figure is a person, not a ghost: a taken villager. She is not the same thing as the Tall One, which is only an outline.
- **Horror events.** Phone (voice). The windows. The Lamplighter's walk with the lamps dying one by one behind her. The seated silhouettes in dark windows appear one by one: **`sitters`**, [NEW-SYS Fx]. After `n_survive` every dark window briefly lights to show a seated Quiet One, then goes dark.
- **Sound and light.** Phone ring (generated), dead line hiss, bell, snuffer scrape, a faint exhale on each lamp death, the hum of the well, the tune hummed once from window C (true version, quiet).
- **Reactions.**
  - `n_read`: telephone rings.
  - `n_phone`: dead line, flicker, sting (soft). If answered: lantern snuffed, and the patrol starts nearer A.
  - `n_out`: house door slams behind the hero. Thunder.
  - `n_windows`: the bell tolls once, street lamps die, `spawnWalker`.
  - `n_survive`: dark windows flash, and the bolt of house C's green door draws back (Tam, stepping from a window lit by the flash into Ines's lamp, R7). `openDoor` for a named door [NEW-SYS]. `dorrit_saved` is set if A still burns.
  - `task7_done`: sting. The hero is drawn to house C.
- **Transition.** The green door of C swings open. Light spills out.

### Stage 7: The Investigation (`task8`)

Panel. Title **The Investigation**. Brief *Learn what happened.* Hint *Every house tells it differently.*

| Step text | Flag | Composite parts |
| --- | --- | --- |
| Search the Schoolhouse | `i_school` | `s_slate`, `s_register`, `s_desk` |
| Search the Reeve's house | `i_reeve` | `r_ledger`, `r_box`, `r_portrait` |
| Go into the house with the green door | `i_hallam` | `c_box`, `c_drawing`, `c_ines` |
| Open the way under the hearth | `i_stone` | Combination puzzle |

- **Opening scene.** The hero enters C. A small front room, a bed, a child's drawings. Ines is in a chair by the window, her lamp in front of her.
- **Environment and atmosphere.** Three one-room interiors reusing the house interior component [NEW-SYS: data-driven interiors, scene IDs `school`, `reeve`, `hallam`]. Each has three searchable pieces and one document. The village outside grows quieter with each.
- **What the player sees.** Chalk on a slate. A rhyme. A leather register. A ledger. A box of Lot cards. A portrait. A music box. A child's drawing. A woman who has not moved in 24 years.
- **Main objective.** Learn what happened, and find the order of the three names.
- **Interactables and clues.**
  - **Schoolhouse (house A).** `school_slate`: the skipping rhyme "Who'll answer Tam?". `school_register`: the **Register of the Lot** (the order: Pell, Varley, Hallam; Silas's rigging noted). `school_desk`: Dorrit's attendance book, last entry 31 Oct 2002, a list of children with a single line, *"all present, none answered."* If Dorrit was lost, she sits in her chair as a Quiet One, cold and unresponsive, her lamp dead and the room cold. If `dorrit_saved`, her lamp still burns and she is in her chair, breathing.
  - **Reeve's house (house B).** `reeve_ledger`: the **Varley ledger** (the oil seep, the lid, "for the safety of the works"). `reeve_box`: the **Lot box**, with cards: the draw was rigged (every card for 2002 reads HALLAM in the same hand). `reeve_portrait`: Josiah Varley, and beside it a framed photograph: *Marta Varley, Lamplighter of Hollowdene, 1999*, a tall woman in a hooded cowl with a brass snuffer, lighting a street lamp. The player recognises the Lamplighter. After the other two houses are done, the portrait's eyes look toward the square (portrait **changes**). Silas sits in his chair by the window, facing out, a Quiet One now (his lamp went out in Stage 4).
  - **Green-door house (house C).** `hallam_box`: the **music box**. It plays the **true tune**. The hero hums along without choosing to. `hallam_drawing`: Ines's sketchbook, last page, dated October 2002: a young woman, an older woman, a baby with a lamp, and a small barefoot boy at the edge, with a note in pencil: *"Tam. Not a monster. A boy. He only wants someone to say."* Ines saw him, and it is how she knew the ledger was true. `hallam_ines`: the woman in the chair. Interact: take her hand. It is warm. Her lips move: *"little"*. The lamp flares. Nothing more. She is the hero's mother.
- **Revelations.** (1) The Lot was rigged. (2) The lid was a crime, not a custom. (3) The hero is a Hallam, born here, and the hero's mother is alive. (4) The barefoot child who has been guiding the hero is Tam, and Ines already knew he was a boy. (5) The true tune. (6) The name order.
- **Horror events.** None are jump scares. The bell tolls once after each interior (1, 2, 3). Each dark window gains a seated silhouette (`sitters` 2, 4, 6). The Lamplighter stands at the well turned toward whichever house the hero is in. The portrait's eyes move. If the hero examines the well, it calls the false name once. There is no "Answer" prompt there, so nothing is answered and nothing is lost.
- **Hearth puzzle (`i_stone`).** In the Keeper's House: three slots, names to choose from (Pell, Varley, Hallam; the player may know each from the boats, the cards and the register). The page says *"in the order I cl[torn]"* (the order Oriel claimed them). Dorrit's register gives the order, written the night of the Great Answering: **Pell, Varley, Hallam**. A wrong order: the stone shudders and the lamp dies for 6 s. [NEW-SYS: combination UI].
- **Sound and light.** Music box, the bell, the well's hum, a slate being scratched, Ines's lamp.
- **Reactions.** `s_register`: bell. `r_ledger`: the window glass cracks across. `r_portrait`: the portrait changes. `i_school`, `i_reeve`, `i_hallam`: bell + `sitters`. `c_ines`: Ines's lamp flares. `i_stone`: the hearth turns.
- **Transition.** The stone grinds aside on a stair going down. Cold air. Dripping. Far below, a child counting.

### Stage 8: The Underground (`task9`)

Panel. Title **The Underground**. Brief *Go down.* Hint *Light travels. So does sound.*

| Step text | Flag | Composite parts / how |
| --- | --- | --- |
| Go down the Keeper's Way | `u_descend` | Zone at the bottom of the stair. |
| Search the Keeper's cellar | `u_cellar` | `u_daybook`, `u_ckey`, `u_jars` |
| Leave the room that is not yours | `u_memory` | Reach the far door without answering. |
| Pass the Quiet Ones | `u_gallery` | Reach the end of the corridor. |
| Play the true tune | `u_bells` | Combination puzzle. |
| Cross the black water | `u_truth` | `u_lid`, `u_shoe` |
| Open the last door | `u_door` | Zone at the door. |

**The Keeper's Way is the passage that leads from the house hearth to the well chamber. It was dug for the first Keeper so she could reach the lid by night without crossing the square.**

- **8.1 The stair and the cellar.** Hearth stone turns shut behind (no way back). A cellar with a cot, a table with a warm meal, a wall of 4,380 chalk tallies, a shelf of lamp jars with names: two lit (Ines's, and Dorrit's if she was saved), Silas's dead, many older ones dead, each tagged. A pile of Keeper's Daybooks. An iron key (`u_ckey`). Nobody is here. Oriel is farther down.
  - **Daybook (B15).** Rules R1 to R7 in Oriel's hand, her confession about trying once and losing her nerve, and the line about the pet name: *"It cannot know what I never said aloud. Only the page is safe."* `[OWNER REVIEW 7]`
- **8.2 The memory room.** A door opens onto a replica of the hero's bedroom in the town house: rain on the glass, the same desk lamp, the trunk, the bed. It is built from twelve years of what Oriel said aloud, down here, about the hero (R1). The details are right and slightly off. A phone rings. Mother's voice (false) calls the false name from the corridor: *"Come to bed, come to bed."* The room has no door but the one behind the wardrobe. The player must leave without answering. The prompt is labelled "Answer the telephone". Answering the phone here (R3) is the **harsher** consequence, unlike Stage 6: it snuffs the lantern and sends the hero back to the stair (a soft fail). A second picture on the wall: the green-door photograph from the shelf, its faces now clear, with the hero's face where the baby's should be.
- **8.3 The Gallery of the Quiet Ones.** A 30 m brick corridor. Eight Quiet Ones in niches, faces to the wall: villagers who followed Oriel's voice down in 2002 and never went back. They stand where they are and turn toward noise (R5). This is the same hear, approach and hush rule as everywhere else (B14), at scale ×0.4 because the corridor is narrow. The centre line is 1.8 m from the niches: **walking is heard (2 m); creeping by holding `C` (1.2 m) is not; walking with the lantern hooded (1.2 m) is not; sprinting is heard (4.8 m).** A figure that hears **approaches** by one step of at most 0.6 m and stops 1.2 m from the hero, so a hero who then hushes is not heard again. Three live strikes: the corridor "walks the hero in circles" and returns them to its start (soft fail). The jars along the wall die one by one as the hero passes, so there is no retreat.
- **8.4 The Bell Gallery.** A sluice door with six hanging bells. From behind it, a woman's voice hums the six-note tune: wrong. A hand-lettered card: *"Say it as it was said."* The hero must strike the bells in the true order (B14). A wrong note: all jars go out for 6 s and the Quiet Ones in the previous corridor can be heard shifting. The true tune: the door unseals.
- **8.5 The black water.** A chamber floored with oil-dark water: the seep. Stepping slabs. Under the black surface, where the light does not reach, something small lies still (never shown). The roof is a dark shaft; far overhead a grey disc of light. On the shaft wall is the **lid's inscription** (`u_lid`, B15). On a slab: a small laced leather shoe (`u_shoe`): Tam's. The counting is close: *"...forty-one. Forty-two..."* It stops when the hero picks up the shoe.
- **8.6 The last door.** Iron, cold. The key opens it (needs `u_ckey`). Behind it, rain falling in a column. The counting stops.
- **Escalation.** Stair: quiet. Cellar: human, warm. Memory room: voices. Gallery: stealth. Bells: puzzle under pressure. Black water: the history. Door: silence.
- **Sound and light.** Dripping, the counting (child's voice, generated), tunnel echo with a **delay that increases** each time the hero walks (a scripted cue, not detection: first one echo, then two, then three), jar lamps dying, bell tones.
- **Reactions.** `u_descend`: stone seals. `u_cellar`: the lit jars flare. `u_memory`: the replica dissolves into brick. `u_gallery`: the Quiet Ones turn back to the wall together. `u_bells`: sluice opens, water rushes. `u_truth`: the counting stops. `u_door`: the last jars go out, only the hero's lamp remains. `task9_done`: the iron door opens, rain falls.
- **Transition.** The hero steps into the well chamber.

### Stage 9: The Final Area, The Hollow (`task10`)

Panel. Title **The Hollow**. Brief *Do not answer them. Tell him.* Hint *Only the borrowed voices ask to be answered.* (Hint shown only to the first undone step.) The words "answer" and "tell" are never mixed (B3).

| Step text | Flag | Completed by |
| --- | --- | --- |
| Go to the Keeper | `f_enter` | Zone at the door. |
| Let her speak | `f_oriel` | The dialogue ends. |
| Cross to the pit without answering | `f_voices` | Reach the pit's edge by the authored lane (three live strikes or pressing "Answer" is a soft fail). |
| Speak to the boy | `f_choice` | One of three endings (below). |

- **Opening.** The well chamber: a brick bell-shaped cistern, a column of rain falling from the open lid far above, the pit in the centre. Oriel sits in a chair at the pit's rim, a lantern at her feet, and beside it one or two jars (Ines's, and Dorrit's if she was saved). Around the pit stand the Chorus, forty Quiet Ones facing inward, mouths slightly open. Silas is among them.
- **What the player sees.** An old woman who looks like the photograph, and like the hero. The lantern at her feet is nearly out.
- **Horror.** The Answer does not appear. It is the Chorus. When the hero crosses toward the pit, each of them speaks in a borrowed voice: Ines, Oriel, Greta, Dorrit, Silas (everyone who ever spoke into the well). All use the false name. The prompt `E: Answer` appears on them in blood. **Pressing it is answering a borrowed voice** (R3): an immediate soft fail. It never kills: the lantern goes out and the hero is returned to the chamber door. Being **called** and **walking toward** the voices cost nothing. **Each figure of the Chorus is also an ordinary Quiet One, so it can hear the hero's noise under the same rule as the Gallery (B14): scale ×0.4, three live strikes, the same stopping distance, with no separate detection radius and no new movement.** The authored lane to the pit is at least 1.8 m from every figure, so creeping (hold `C`) or walking with the lantern hooded passes unheard. The Chorus's layered voices are voice only. They do not change who can hear the hero, and they are not one large Listener.
- **Reading the voices (R1, R2).** Oriel's real voice is the only one that says *"little lamp"*. It is also the only one that does not move toward you. `[OWNER REVIEW 7: the one-page letter no longer plants this phrase.]`
- **Dialogue with Oriel (B15).** She tells the hero the truth about the lie of omission and asks: *"Take the chair. Tell him you are here. Every Keeper has. It is easy, and the lamps stay lit."* The hero can ask questions. She is not a villain. She is afraid.
- **The Answer's hunger.** The hero reaches the pit. A boy's voice: *"Is somebody there?"* No name. He is not borrowing anyone.
- **The real horror.** The Answer was never a monster. For 150 years the village has lied to a child it left to die, and fed him its own people to keep him quiet. The terrible thing is how small and ordinary the lie was.
- **The climax (`f_choice`). Three interactables at the pit. None of them is a reply to a borrowed voice. They are things said to Tam.**
  - `end_truth` **"Tell him the truth."** Needs the `u_shoe` and `u_lid` flags (both mandatory in Stage 8, so no player can arrive without them). Spoken as a caption: *"No one came for you, Tam. They chose the oil. I'm sorry it took so long. You can stop calling."* This is the opposite of answering: nothing is borrowed, nothing is pretended, and the hero speaks as themselves.
  - `end_lie` **"Tell him you are here."** Oriel's lie ("I'm here, I'm coming"). It is an answer in the old sense and it feeds the echo. Always available.
  - `end_leave` **"Turn away."** Always available.
  - The consequences of all three are in the table in B13.
- **Sound and light.** Rain column, the Chorus's overlapping voices fading as the hero chooses, Tam's voice (a single unprocessed tone), the bell, a long silence.
- **Reactions.** `f_enter`: the iron door closes. `f_oriel`: her lamp flares. `f_voices`: the Chorus falls quiet in a ripple from near to far. `end_*`: see B13. `task10_done`: the ending.

---

## B13. Plot twists, final revelation and endings

### The twists, and where each is planted

| # | Twist | Planted | Revealed |
| --- | --- | --- | --- |
| T1 `[ON HOLD: OWNER REVIEW 1, 6]` | **The letter is a lure by someone who loves you.** | Map note "never the short way". (The earlier plants, "too-careful tone" and "ragged bottom edge", belonged to the old letter and are removed. Whether the one-page letter plants this twist is undecided.) | The torn page (Stage 5), if the owner keeps this twist. |
| T2 | **The route is the Answer's reach.** The red road is the Lamp Road. The wrong branches are "the short ways". | Map note. Dead-end shrines with a voice. Tallow Green board. | Journey 4 to 7: Dunmere half-taken, the valley glow. |
| T3 | **The "follower" is a guide, and the real follower is the tall one.** | The step jar, the prints and chalk (S1 to 3). The watcher in the window light (S4). Wynne's note. | Stage 7 (Ines's sketch) and Stage 8 (the shoe): the barefoot boy is Tam. |
| T4 | **The festival valley is a lie.** | The hill overlook (S6). | Lighting the gate lamp (S7). |
| T5 | **You were never Told.** Your name was never given to the Answer. | The tune you know from Gran. Wynne's photo ("not to be Told"). | The torn page; then the voices (R2). |
| T6 | **The lamp in the green-door house is your mother.** | The card I. HALLAM (S6). The green door in the photograph. | Stage 7. |
| T7 | **The founding was a crime, and the Lot was rigged.** | The skipping rhyme. Oil on the ledger. | Stage 7. |
| T8 | **The Answer does not want names. It wants a true answer.** | "Who'll answer Tam?" The hunger returns after every lie. | Stage 9. |
| T9 `[OWNER REVIEW 1, 5]` | **Grandmother's call was to continue the lie.** | The page's last line. | Stage 9 dialogue. |
| T10 `[ON HOLD: OWNER REVIEW 7]` | **"Little lamp" is the only true voice.** | None now. (The earlier plant, the old letter's salutation, is removed. The one-page letter has no salutation.) | Stage 9. |

### The final revelation

Everything the village believed was a kindness was a lie told to a dying child. The grandmother is not a rescuer but the last in a line who could not say the true thing. The hero is the only person the Answer cannot hold, and so the only one who can speak to Tam as a stranger.

### Why the final confrontation happens

Tonight is Hollow Eve, the one night Tam is awake and the lid is thin enough that a spoken thing reaches him. Silas's lamp, the seal, has failed. Oriel's voice has nearly gone, so the lamps are about to fail. Oriel needs someone to take over. Tam needs someone to end it. The hero is the only person who can do either.

### What happens to each person under each ending

| Person | A. Tell him the truth | B. Tell him you are here (the Keeper) | C. Turn away |
| --- | --- | --- | --- |
| **Tam** | Told the truth by a stranger, he is answered at last. He rests, and the echo goes silent for good. | Told a lie in the Keeper's own words. Quiet for a night, asking again tomorrow. | Told nothing. He keeps calling, and the Answer keeps calling the false name. |
| **Oriel** | The lie ends. Her voice has nothing left to pay. She dies at peace. | Released: the hero's voice pays instead. She dies at peace and relieved. | Her voice fails. She becomes a Quiet One in her chair. |
| **Ines** (claimed) | **Wakes.** Her claim is released, not ended. She has lost twenty-four years. | Stays claimed. A lit window who never wakes. The hero speaks her name every night. | Her lamp goes out. She is taken fully. |
| **Dorrit** | If `dorrit_saved`, wakes. If lost, she rests with the Quiet Ones. | If saved, stays claimed. If lost, a Quiet One. | If saved, taken. If lost, a Quiet One. |
| **Silas** (already a Quiet One, seated in his window since Stage 4) | His name and voice come back for one breath: *"It was only meant to be one night."* He lies down and dies in peace. | Remains a Quiet One, held still by the hero's voice. | Remains a Quiet One with nothing holding him. He moves only toward noise and lit lamps, like the others. |
| **Marta** (the Lamplighter) | Hears her name once, sets down the snuffer, and lies down in peace. | The Varley seal is gone for good, so the hero's voice has to hold her. She stands at the pit again, at the front of the ring. | Nothing holds her (no seal, no Keeper). She goes toward the first lit lamps she can reach, with her snuffer, and puts them out. |
| **The other Quiet Ones** | Names and voices come back for one breath. They lie down and die in peace. | Stand where they were taken, held still by the hero's voice in the Way. | Nothing holds them. They are still only listeners: each moves only toward a noise or a lit lamp, at walking pace. They leave the village slowly, over days, toward the lamps still lit in Dunmere and Tallow Green. |
| **The hero** | Alive. Reunited with Ines. | Alive, but is the new Keeper. The Answer can call them but cannot hold them. They pay with their voice. | Alive. The Answer keeps calling the false name forever. |
| **The village and the road** | Quiet. Dawn. The lamps go out and the valley is only a valley. The lid closes. | The festival valley returns. The hero's own letter goes out on a later Eve. A new traveller is called. | The lamps all go out, the road goes dark, and the Quiet Ones leave the village along it. |

### The three endings

- **Ending A, The Truth (canon).** The hero kneels at the pit and **tells** Tam, plainly and as themselves: *"No one came for you, Tam. They chose the oil. I'm sorry it took so long. You can stop calling."* This is not a reply to any borrowed voice. It is the first true thing said into the Hollow in 150 years. The Chorus's voices fall silent in the order they were taken. Tam's voice: *"Is that all it was? I thought it would be longer."* Oriel closes her eyes: *"Is that all it ever was?"* The lantern at her feet goes out gently. What the Answer held is released: Ines wakes, and so does Dorrit if she was saved. The Quiet Ones lie down. The lid closes of itself. Dawn: the rain stops. In the doorway of the house with the green door, Ines says the hero's true name aloud for the first time. It is never shown.
- **Ending B, The Keeper.** The hero says *"I'm here."* It is the old lie, and it works for a night. The Chorus quiets. Oriel smiles and dies. The hero takes the chair and, from that night, speaks Ines's name, and Dorrit's if she lives, with their own voice. Their lamps burn. They never wake. The village's windows light, and the hero's own letter goes out in the next Lamp Road dusk. The last frame is the festival valley, seen from the hill by a new traveller. It is beautiful. It is the Lamp Road waiting for the next heir.
- **Ending C, The Road.** The hero walks out through the Chorus without answering anyone, and does not tell Tam anything. Oriel's voice fails behind them. The lamps go out one by one. Ines. Dorrit. Oriel. The hero reaches the hill at dawn. **What happens to the Quiet Ones, exactly.** Oriel's voice was the only thing holding them in place, and now it has ended. Every claimed lamp has gone out, so Ines, Dorrit (if she was saved) and Oriel become Quiet Ones too, and nothing holds any of them. They are still only listeners: a Quiet One moves only toward a **noise** or a **lit lamp**, at walking pace, and stops short (the same approach as B14). With the village dark and silent they stand where they are until something gives them a reason to move. The first noise is the hero walking out of the square. The first lights are the windows still burning in Dunmere and Tallow Green, and the jars on their sills. So the Quiet Ones leave the village slowly, over days, drawn along the Lamp Road toward the villages that keep lamps lit. They never run, and they do not catch a hero who keeps walking. From the valley, very faintly, a child asks if anybody is there.

Epilogue text for each is in B15.

### Why the three choices are consistent with the rules

- **A** ends the Answer's hunger (R6). A claim is a loan the Keeper took from the Answer. When the Answer is satisfied it has no debts to call, so the loan becomes a gift: the claimed wake (R4). The taken, who were only waiting for a reply (R5), are finally answered and can die in peace. The hero is not "answering" a borrowed voice. The words are plain, true and addressed to Tam (B3 vocabulary).
- **B** is an answer in the old sense (R3, R6). It quiets Tam for a night and feeds the echo, so the Keeper is needed again tomorrow. The hero becomes the Keeper: their voice, not Oriel's, now pays for the claims and for holding the taken in place, and the Answer cannot hold the hero but can wear them down. Claims persist (R4) but nothing releases them, so the claimed never wake.
- **C** leaves Tam unanswered and Oriel's voice finished. With no Keeper's voice left, the claims have nothing behind them and every lamp goes out (R4), the claimed become Quiet Ones, and nothing holds any of the taken (R5). The hero is safe because the Answer cannot hold them, and nobody else is.

---

## B14. Mechanics that carry the story

### Hush: one rule, one vocabulary, used the same way in every stage [NEW-SYS]

This section is the **only** definition of the stealth rule. Every other section, including the ramp table in B10, only says where it is used.

**Vocabulary (the same words everywhere).**

| Word | Meaning | Costs the hero something? |
| --- | --- | --- |
| **Hear** | A **Listener** detects a physical noise the hero makes, at the hero's own position. | Yes, a strike (below), except on the hill. |
| **Approach** | After hearing, the Listener moves toward the place where it heard the noise, and stops short. | No. It only moves. |
| **Hush** | The hero reduces noise: stands still, creeps (hold **C**), hoods the lantern (`Q`), does not sprint. | No. It is how the hero avoids being heard. |
| **Answer** | The hero deliberately activates an interaction explicitly labelled **"Answer"** (or "Answer the telephone"). Never triggered by proximity or accident. | Yes (R3 and the exceptions table below). |
| **Repeat** | **Supernatural, not detection.** The Answer repeats a voice, knock or bell that was made *into its reach* (the well, the Keeper's Way, the chamber, the square on Hollow Eve, or a deliberate call along the Lamp Road such as knocking on the hollow tree). | Never a strike. It only gives atmosphere. |

**Who is a Listener.** The Lamplighter. **Every individual Quiet One**, whether it stands in a niche in the Way or is one of the forty in the chamber's Chorus. The Tall One, during the hill's listening window only. Each Listener runs the rules below on its own. **A Quiet One is a Listener only inside an encounter configured in table 7.** The other Quiet Ones (seated in windows or rooms in Stages 4 to 7, and the woman at the lit window in Dunmere) are capable of hearing, but they sit behind glass or in closed rooms where no encounter is configured: they turn their heads to follow the hero and **never register a strike**.

**The Chorus is many Listeners, not one.** The Chorus is forty Quiet Ones standing where they were taken. **Each is an ordinary Listener** with the same detection, approach, stopping-distance and strike rules as any other Quiet One. The Chorus adds only **voices**: it repeats and layers borrowed voices (Call). It has **no radius of its own, no movement of its own and no combined strike**, and it is never a single large Listener. A noise heard by several Chorus members at once is one strike.

**Repeat is not hear.** The Answer does **not** detect footsteps or movement anywhere. It repeats only what is said, knocked or rung into its reach (B3). The late footsteps in the forest and in Dunmere are a **scripted cue** that shows where the road's reach lies. They do not mean the Answer is detecting the hero, and they never register a strike. **Silence** cues (the rain stopping, the forest cutting out) are atmosphere. None of these is a Listener or a rule.

**The rule in one line.** *A Listener that hears you approaches the place where it heard you. Hush so that it does not. The only things that can cost the hero anything are three live strikes at once, or pressing "Answer".*

Pure TypeScript (`src/core/hush.ts`), tested. Per-frame values live in refs (`live`), not React state.

**How far the hero is heard.** Radius = base × lantern × scale.

| Hero state | Base radius |
| --- | --- |
| Standing still (no movement input) | 1.5 m |
| Creeping (movement while **C** is held, speed 40%) | 3 m |
| Walking | 5 m |
| Sprinting | 12 m |
| A one-off noise at the hero: door, pickup | 8 m, heard once, immediately |

Lantern factor: open (the default) ×1, hooded (`Q`) ×0.6. There is no louder state, so every radius in the tables below is the **default** radius, and hooding the lantern only ever makes the hero quieter. The **scale** belongs to the encounter (table below). "Inside the radius" means a distance **strictly less than** the radius.

**The creep control.** **Left Ctrl was rejected** as the default because holding it while pressing W, A, S or D triggers browser shortcuts (Ctrl+W closes the tab, Ctrl+D bookmarks, Ctrl+S saves, Ctrl+A selects all). **Hold `C`** instead. It does not clash with any existing control (W A S D, Shift run, E interact, Tab belongings, M map, J objectives, Esc pause) or with `Q` (hood the lantern). The same key creeps in **every** stage that has Listeners (the hill, Stage 6, Stage 8, Stage 9). The hint line reads *"Stand still. Or hold C to creep."* The controls screen and README list `C` creep and `Q` hood the lantern. The control must work with reduce-motion on and off.

**1. When a strike is registered.** Each Listener has a presence timer. It runs only while the hero is inside that Listener's current radius and the Listener is not in cooldown. When it reaches **0.5 s**, the Listener **hears** the hero and **one strike is registered at that instant**. A one-off noise at the hero (a door, a pickup) registers a strike immediately if the hero is inside the radius, with no timer. A **decoy** noise is heard at its own position, not at the hero's, and registers **no strike**: ringing the well bell is the only decoy.

**2. When another strike can occur.** After registering a strike a Listener is in **cooldown for 2 s**: its timer stays at 0 and nothing registers. When several Listeners hear the same noise in the same frame it is **one** strike. After the cooldown a new strike needs a fresh 0.5 s inside the radius. There is also a **global gap of 1 s**: two strikes are never registered within 1 s of each other, whichever Listeners hear. Three strikes can therefore never land in under 2 s overall, and from one Listener never in under 5 s.

**3. Live strikes and the 20-second recovery.** The hero has 0 to 3 **live strikes**. A **quiet timer** counts up only while the hero is outside every Listener's radius. A new strike resets it to 0. Each time it reaches 20 s it forgives the **oldest** live strike and restarts from 0. Example: a strike at t=0 and none after is forgiven at t=20 s. Strikes at t=0 and t=6 are forgiven at t=26 s and t=46 s. The **third live strike is the soft fail**, at the moment it registers. All strikes clear when the soft fail happens and when the encounter restarts.

**4. The HUD: the "Hush." line and the strike tick marks.**
- The line **"Hush."** is written in the same blood handwriting as the rest of the HUD, lower-left of centre, at about 70% opacity, so it is quiet but readable (it keeps the 4.5:1 contrast the HUD requires).
- Beside it are up to **three small blood tick marks**, one per live strike, drawn as hand-scratched strokes. They show **only the live strike count**, nothing more.
- A strike adds a tick at once. While the quiet timer runs, the **oldest** tick **dims steadily from full to 40% over the 20 s** and is removed when the strike is forgiven, so the player can see recovery happening. A new strike restores the dimming tick to full (the timer reset).
- The line and ticks stay while there is at least one live strike, and fade 2 s after the count returns to 0. With **reduce-motion** on, ticks appear and disappear instantly and the dimming is shown in two steps.
- The marks update only when the count or the timer's step changes (a DOM update from the `hush.ts` state, never per frame). A screen reader announces *"Hush. 2 of 3."*

**5. Success and failure feedback.**
- *On a strike:* the Listener's head turns, a low drone rises, and the "Hush." line and tick marks appear.
- *On success (the Listener stops and turns away):* the drone falls. The line fades once the strikes are forgiven.
- *On the soft fail:* the lantern is snuffed and the hero returns to a safe point within 20 m (the start of the encounter), keeping every flag and item. The hero relights the lantern with the matches (a 3 s hold). Nothing else is lost.
- *The first strike in each stage* shows the hint line.

**6. Approach and the stopping distance.**
- After a strike, the Listener **approaches** the **spot where it heard** the hero, fixed at the moment of the strike (it does not track the hero), at walking pace.
- It stops at the encounter's **stopping distance** from that spot, listens for 5 s (20 s after a decoy), and then resumes its route.
- **The stopping distance is always larger than the still radius of that encounter**, so a hero who stands still where they were heard is outside the stopped Listener's radius and cannot be struck again simply by standing still.
- A Listener never overlaps the hero. If the hero blocks its path it stops at the stopping distance, waits 10 s, and turns back to its next waypoint. Patrol paths and Chorus lanes are authored at least the stopping distance plus 0.5 m away from every place the hero must hush.
- There is no touch, grab or contact damage. Contact does not exist.

**7. Where the rule is used (encounter tuning).**

| Encounter | Listeners | Scale | Still / creep / walk / sprint (m) | Stopping distance |
| --- | --- | --- | --- | --- |
| **Stage 6, the street, first pass** | Lamplighter | ×0.7 | 1.05 / 2.1 / 3.5 / 8.4 | 2.5 m |
| **Stage 6, the street, later passes** | Lamplighter | ×1 | 1.5 / 3 / 5 / 12 | 2.5 m |
| **Stage 8, the Gallery** | Eight Quiet Ones in niches (each approaches by one step of at most 0.6 m out of its niche) | ×0.4 (sleepers; narrow corridor) | 0.6 / 1.2 / 2 / 4.8 | 1.2 m |
| **Stage 9, the chamber** | The forty Quiet Ones of the Chorus, **each on its own** (each approaches by one step of at most 0.6 m, and none leaves the ring) | ×0.4, the same as the Gallery | 0.6 / 1.2 / 2 / 4.8 | 1.2 m |
| **Journey 6, the hill** | The Tall One, during its listening window only | the hill exception, below | the hill exception, below | 12 m |

**The Gallery in practice.** The corridor centre line is 1.8 m from the niches. Walking is heard (2 m). Creeping (1.2 m) is not. Hooded walking (2 × 0.6 = 1.2 m) is not. Sprinting is heard (4.8 m). So the corridor is passable two ways: creep (hold C), or hood the lantern and walk.

**The chamber in practice.** The ring of Chorus figures has an authored lane from the door to the pit, at least 1.8 m from every figure, so creeping or hooded walking passes unheard and walking or sprinting is heard by the figures it is within range of. When the hero enters the lane the Chorus begins to speak (Call): each Quiet One repeats and layers a borrowed voice. This is voice only. Speaking does not change who can hear the hero.

**The Stage 6 bell.** The well bell is a decoy: a one-off noise of 40 m, heard **at the bell**. It registers no strike. The Lamplighter approaches the well and stops at 2.5 m from it, and listens for 20 s. If the hero is also within her radius, that is a separate strike as above.

**Exceptions to the rule, stated once.**

| Exception | What is different | Why it does not contradict the three-strike rule |
| --- | --- | --- |
| **The Stage 6 telephone** | Pressing "Answer the telephone" snuffs the lantern and makes the Lamplighter's round **start nearer the schoolhouse**. **It does not restart the stage, registers no strike and returns the hero nowhere.** | It is an **Answer**, not a hearing. Answering is its own category with its own costs. The player is told before and after (below). |
| **Answer in Stages 8 and 9** (the memory-room telephone, a Chorus prompt) | An immediate **soft fail**. | Same: an Answer, never a strike. Strikes are only for hearing. |
| **The hill window** | A **whole-scene** detection window, an intentional exception to distance-based detection (below). | It is a tutorial. It registers no strike and cannot fail the hero. |
| **The well bell** | A decoy: heard at the bell, no strike. | It is a use of the rule, not a failure. |

**How the telephone is communicated to the player.**
1. The prompt is labelled **"Answer the telephone"**, using the word the torn page has already used ("do not answer").
2. The torn page said it before: *"If a voice speaks to you as your mother, do not answer."*
3. If the hero answers, the screen shows once: *"It heard you. Hush."* The lantern snuffs, and the HUD hint explains: *"Hold a match to relight."* The strike tick marks do **not** change, so the player can see it was not a strike.
4. Nothing restarts and the player keeps all progress.

**The hill: the same principle, as an intentional exception to distance-based detection.** The hill teaches the exact rule above. It differs in four ways, and only these:
1. **Bell.** A bell tolls at ≈ (468, -850). The signpost chalk (*"WALK WHEN THE BELL IS STILL. HUSH WHEN IT RINGS."*) has already told the player. The "Hush." line appears at the toll and stays for the whole window.
2. **Grace.** The first **3 s** after the toll are never heard.
3. **Window and movement condition.** Then a **10 s listening window** opens. During it the Tall One hears **walking and sprinting at any distance** (the intentional exception: the whole scene, not a radius). It does **not** hear standing still or creeping (hold C). This is the same hierarchy as everywhere else: still and creeping are quiet, walking and sprinting are loud.
4. **No strikes, and it repeats.** Hearing registers no strike and can never fail the hero. If the Tall One hears the hero, it **approaches** (steps 5 m nearer along the path, never closer than its 12 m stopping distance), the lantern gutters for 2 s, the window resets, and a fresh bell tolls after 5 s. After the first failure the hint line appears: *"Stand still. Or hold C to creep."*

*Success condition:* a full 10 s with no hearing. The steps behind stop, the Tall One fades, the lantern steadies, the "Hush." line fades, and `j6_hush` is set.

### Voices and captions [NEW-SYS]

Voices are generated in `audio.ts` (formant-shaped noise murmurs; no speech samples). The words appear as captions through the existing `say` mechanism. **The false name is always shown as a smeared blood mark and never as text.** A voice that uses it is the Answer. A voice that says "little lamp" is Oriel.

### The Lamp Song (the tune) [NEW-SYS, audio generated in code]

Six notes. Scale degrees 3 3 5 3 2 1 in the key of C: E E G E D C. Its last note returns home. The false version ends on B (a 7th): it sounds like a question and never resolves.

| Where heard | Version |
| --- | --- |
| Tallow Green wind chime (optional) | True |
| Dunmere hum (optional) | False |
| Nursery music box (mandatory) | True |
| Ines's window and the memory room | True and False |
| Bell Gallery | The hero must play the true one |

### The soft fail

Used for three live strikes or for pressing "Answer" in Stages 8 and 9 (R3, hush section above). The Stage 6 telephone is **not** a soft fail (see the exceptions table). The Answer cannot keep the hero, so it learns their voice and its Quiet Ones turn toward the place where it was answered: the lantern is snuffed and the hero is returned to a safe point (the start of the scene or encounter) and relights it. It never ends the game and it never costs a claimed lamp. [NEW-SYS: simple `softFail` Fx.]

---

## B15. Sample content: letters, documents, clues, dialogue

All lines are written for the torn-paper panel (short lines). Replace or edit freely.

### The letter, one page (owner-approved, B21 Slice 14; `LETTER.lines`)

The text below is the owner's, word for word. It replaces the earlier two-sided letter (front and back), which is removed from the active story. The letter:
- is a single page, with no writing on the back and no torn bottom edge;
- is not signed and does not say who sent it (`[OWNER REVIEW 1]`);
- does not mention a key, a house, "the last house" or avoiding a short way;
- is found in the old trunk, beside the old map.

```
It has been twelve years. I am sorry to write to you like this.

Please come to our village. There is something you need to know about your grandmother.

I know you may have many questions. You will find the answers here.

When you come, follow the lights along the road. They will show you the way.

Please come before it gets too late.

I will be waiting.
```

### Back of the old map (pencil)

`[OWNER REVIEW 8]` Slice 11 built this note on the face of the map, because the map in the room has no back. Who wrote it is undecided. The one-page letter does not repeat it.

```
Keep to the lamps.
Never the short way.
```

### Tallow Green notice board (`j2_board`)

```
THE LAMP ROAD
Tallow Green - Dunmere - Hollowdene

Lamps to be lit by dusk on the Eve.
Jars at every sill. Curtains drawn after.
Travellers on the road after dark are the
Keeper's business. Do not speak to them.

By order of the Keeper's House.
```

### Slate in the hollow tree (`j3_slate`, optional)

```
| | | | | | | | | | | |
(small tally marks, in chalk)
and underneath, in a child's letters:
ONE MORE
```

### Old Wynne's note (`j4_note`)

```
Don't sleep. If it speaks, say nothing.
Keep the lamp lit.

If you are the Keeper's own, read this twice.
(I took the pictures in Hollowdene once. I know the face.)
If steps behind you copy yours, stand still.
They stop.
There are two on this road.
The small one walks ahead. The tall one behind.

The tall one only moves when you do not look.
Never wait for the small one.
I have never decided if it leads or lures.

The voices will use a name. It is not yours.
Do not turn your head.
                                  W.
```

### Back of the Dunmere photograph (`j4_photo`)

```
Telling-day, Hollowdene. Morning.
(a second line in pencil, not the same hand)
This one is not to be Told.
```

### Toll ledger (`j5_ledger`)

```
Hollow Eve  O. Hallam, returning.
Hollow Eve  O. Hallam, returning.
(eleven more lines the same)
(then nothing, for twelve years)
(then, in a child's white chalk letters:)
COMING.
```

### Signpost chalk (`j6_post`)

```
HOLLOWDENE 2 MI
(an arm has been sawn off)
below, in white chalk:
WALK WHEN THE BELL IS STILL.
HUSH WHEN IT RINGS.
```

### Gate board (`j7_gate`)

```
HOLLOWDENE
KEEP A LAMP

Hang your light so the Keeper knows you have come.
```

### The torn page [the first major revelation]

**`[OWNER REVIEW 4, 5]` Status: the text below is unchanged, word for word, and is not approved as final.** The page is **not** the missing half of the letter and does not come from it. Where it came from, who wrote it (it is signed "O."), who left it under the hearth, and whether it relates to the letter at all are undecided. Four passages assume a letter the reader has already read, or tie the page to whoever sent the letter: "so you will have read the first half, and thought it kind. It was kind. It was also a lie of leaving out."; "I did not ask you here to see me. I asked you here because the village needs a Keeper and I am nearly out of voice."; "I hid this where you would only find it after you came in. I wanted you here more than I wanted you safe."; and "Forgive me, or leave." They are kept as written because rewriting them would mean deciding the page's origin. The opening line "(the top is torn off)" describes the page itself and does not refer to the letter.

```
(the top is torn off)

...so you will have read the first half,
and thought it kind. It was kind.
It was also a lie of leaving out.

I did not ask you here to see me.
I asked you here because the village needs a Keeper
and I am nearly out of voice.

Under the square there is a hollow,
and in the hollow there is something that answers.
It answers in the voice of anyone you have lost,
and it keeps whatever it answers.
Every lamp still lit in Hollowdene is a person I
claimed from it the night it took the village.
A claimed name holds only while the Keeper's voice
stands behind it, and every naming costs her some.
Three are left. I have spoken them for twenty-four years.
My voice is going.   [stain]

You were born in the house with the green door.
You were to be Told at the well on the Eve, as
every child here is. I took you out that afternoon,
before the Telling, and left you with Greta.
On my way I whispered a different name down the lid,
one that belongs to nobody, so it would think
the Telling done. It has been calling that name
ever since, and you have never once turned your head.
It cannot hold what it has no name for.
That is why you can do what I cannot.

[burn: three lines unreadable]

If a voice speaks to you as me, do not answer.
If a voice speaks to you as your mother, do not
answer. [torn through]

The way is under the hearth. The stone turns
for three names, in the order I cl[torn]

I hid this where you would only find it
after you came in. I wanted you here
more than I wanted you safe.

Forgive me, or leave.            O.

(below the signature, in smaller writing:)
Written eight days before the Eve.
```

The date line is deliberate. It is how the player understands "Three are left" later: the page was written before Silas's lamp failed tonight, so the player will see two lit windows in Stage 6 and can work out why.

### Door cards and window captions (Stage 6)

```
D. PELL     (house A)
I. HALLAM   (house C)
```

Captions on looking in: *"She is breathing. The glass fogs and clears."* / *"Her hand is on the table. It moves toward the lamp, and stops."*

### The skipping rhyme (`school_slate`)

```
Tam in the well, who'll answer Tam?
Not I, said the bell.
Not I, said the lamp.
Not I, said the Reeve,
and not I, said the damp.
```

### Register of the Lot, 2002 (`school_register`)

```
Register of the village. 31 Oct 2002.

Lot of the Eve, drawn by the Reeve: I. Hallam.
(in pencil, not the Reeve's hand:
the card was in his sleeve)

Later, in a shaking hand, the ink still wet at the end:
It has started. The Keeper will claim three.
She has told me the order. I am first.

  1. D. Pell     (school)
  2. S. Varley   (the Reeve's house)
  3. I. Hallam   (the house with the green door)

I held the children back from the shaft. All present.
Nobody answered. Nobody answer
```

### Varley ledger (`reeve_ledger`)

```
31 Oct 1871. The Tolliver boy has gone down the
shaft into the sump. We have heard him since noon.
The works cannot be drained to reach him without
flooding the seep. A boy against a village.
Ordered cast: one lid, bell-metal, bolted.
"For the safety of the works."

2 Nov. He has stopped calling.
5 Nov. He has started again.
```

### Silas's confession (`reeve_box`)

```
I drew the third card myself.
She was going to read the ledger out in the square.
I thought it would only be one night.
God forgive me, let it be me next.
                                  S.
```

### Keeper's Daybook (`u_daybook`, three pages)

```
The rules, as I have learned them.
1. It returns only what is said aloud. It cannot read.
2. It holds the names it was told. I told it a false one
   for the child. It has no hold on the child.
3. It keeps what answers it. Being called costs nothing.
   Walking toward the voice costs nothing. Answering costs.
4. A lit window is a person I have claimed. The name
   holds as long as my voice stands behind it. If the
   lamp goes out, it has them by the next toll.
5. The ones it has taken listen. They do not see.
   They are waiting for a reply.
6. It does not want names. It wants an answer
   that is true. Every Keeper lied to the boy.
7. On the Eve, a lamp lit for the dead is a door.
   The boy can walk it. He carries what I give him.

I tried once. I got as far as "Tam, nobody" and
every lamp in the cellar guttered. I do not know
whether they guttered because the truth ends them,
or because it fought me. I lost my nerve. I said
"I'm here." It was easy. That is what is terrible.

I pay for every name with my voice. A name used to
hold a year. Now it holds a night. I am eighty,
and I have been paying for twenty-four years.

It cannot know what I never said aloud. Only the
page is safe. I call you my little lamp in writing,
and nowhere else.
```

`[OWNER REVIEW 7]` The last paragraph says "my little lamp" is written, which pointed at the old letter. The one-page letter does not use the phrase. Kept word for word until the owner decides where the phrase is first written.

### The lid, from below (`u_lid`)

```
Cast 1871 from the first bell.
COVERED BY ORDER OF J. VARLEY
FOR THE SAFETY OF THE WORKS.
THE CHILD IS NOT TO BE SOUGHT.
```

### Dialogue with Oriel (Stage 9, `f_oriel`)

```
ORIEL   You came the slow way. Good. Say nothing to the
        rest of them. They only want a reply. I only
        want you to listen. Little lamp.
HERO    [choices: "Why did you lie?" / "Where is my mother?" /
         "Who is the boy?" / "The boy brought the letter."]

Why did you lie?
ORIEL   I did not lie. I left it out. It is the same thing
        and I have told myself otherwise for twelve years.

Where is my mother?
ORIEL   In the window. The lamp is for her. I claimed her
        the night it took the village, and I have spoken
        her name every night since. If you tell him the
        truth, I do not know what becomes of her lamp.
        I was afraid. I am still afraid.

The boy brought the letter.
ORIEL   He wanted to. On the Eve the lamps are doors,
        and he can carry what I give him. He wrote a word
        on the toll ledger. I did not ask him to.

Who is the boy?
ORIEL   Tam. Eight years old. Nobody came for him.
        Every Keeper told him they would.

(after all the questions she wishes to answer)
ORIEL   Take the chair, little lamp. Tell him you are here.
        Every Keeper has. It is easy, and the lamps stay lit.

HERO    [choices: "No." / "Is that all?" / "..."]

ORIEL   (if "No") Then you are braver than I am.
        (if "Is that all?") It is all it ever was.
```

`[OWNER REVIEW 1, 2, 7]` Oriel's replies to "The boy brought the letter." ("...he can carry what I give him...") and her "little lamp" lines assume Oriel gave Tam the letter and wrote the old one. The one-page letter does not say who sent it, and Slice 14 does not change this dialogue. Kept word for word until the owner decides who sent the letter and how Tam came to carry it.

### Voices of the Answer (captions, all use the false name smear)

```
MOTHER   "Come here, ▒▒▒▒. You're cold."
GRAND    "▒▒▒▒, it's Gran. Take my hand."
GRETA    "Come in out of the rain, ▒▒▒▒."
DORRIT   "All present. ▒▒▒▒? All present."
SILAS    "It was only meant to be one night."
```

### Tam

```
"Is somebody there?"
(after the truth) "...Is that all?"
              "I thought it would be longer."
              "Thank you."
```

### Epilogue cards

```
A. The Answer
   Dawn. The rain has stopped.
   In the doorway of the house with the green door,
   someone says your name.
   ____

B. The Keeper
   The lamps are lit. Ines sleeps in her window.
   Every night you say her name.
   The road is open. Someone is coming, slowly,
   keeping to the lamps.

C. The Road
   You never answered. You never told him.
   It never stopped asking.
```

---

## B16. New systems and mechanics required

All of N1 to N15 are now built (see B21, slices 1 to 10). This table is kept as the original plan. All pure logic goes in `src/core/` and is tested. Rendering stays in `src/scene/`.

| # | System | Why | Size |
| --- | --- | --- | --- |
| N1 | **Document reader modal** (`modal: 'doc'`) and a `DOCUMENTS` table (id, title, lines) in `src/core/` data | Every letter, note and page above | S |
| N2 | **Interactables outside the room/village/house** (journey props with `interact`, non-solid positions in `INTERACT_POS`), including sound-based ones (the knock-test planks, the knock on the tree) | The whole journey is currently without interactables | S |
| N3 | `Step.subs` and zone `requires` | Journey sub-objectives without changing the seven flags | S |
| N4 | **Dynamic blockers** (removed by a flag) | Bridge gap, section gates, hearth | S-M |
| N5 | **New Fx kinds:** `lightOn`, `silence`, `bell`, `voice`, `sitters`, `openDoor{id}`, `spawnWalker`, `softFail`, `fogPulse`, `exitHouse`, `enterScene{id}`, `footEcho` | Reactions listed in B10 to B12 | M |
| N6 | **Walker** (pure TS state machine with three named behaviours: `patrol`, `investigate`, `listen`) + `Walker.tsx` using the hooded model | Lamplighter, Quiet Ones | M-L |
| N7 | **Hush/detection**: radii, strikes with decay, the `C` creep key (listed on the controls screen and README; no clash with W A S D, Shift, E, Tab, M, J, Esc, Q), the "Hush." line with strike tick marks, the hill window, soft-fail trigger (B14) | Stages 3.6, 6, 8, 9 | M |
| N8 | **Hood-lamp shutter** (key `Q` scales `lantern.intensity` and the heard radius) | The "useful object" | S |
| N9 | **New scenes:** `school`, `reeve`, `hallam`, `cellar`, `way`, `hollow`. Extend `SceneId`, `WORLD`, `audio.setScene`, and generalise `HouseInterior` to data | Stages 7 to 9 | L |
| N10 | **Voice, tune, knock and bell audio** (generated) and a captions entry per voice | R1 to R7 | M |
| N11 | **Dialogue modal** (choices) | Oriel (Stage 9) | S-M |
| N12 | **Combination UI** (hearth names, bells) | `i_stone`, `u_bells` | M |
| N13 | **Look-triggers** (requirement 9.1) | `j4_seen` | S |
| N14 | **Ending screens** driven by flags (`ending_truth`, `ending_lie`, `ending_leave`) | B13 | S |
| N15 | **Checkpoint snapshot** for soft fails | Stages 6 to 9 | M |

Needs the owner's approval first: requirement 9.7 says *pursuit behaviour is not in the first milestone*. The Lamplighter and the Quiet Ones are slow Listeners (they hear and approach, then stop short), not pursuers, but they are moving entities. Confirm before building N6.

**Suggested build order.** (1) Content data and N1, N2, N3: the journey and documents play without new scenes. (2) N5, N7, N8, N10 and Stage 6 in the existing village scene. (3) N9 and N12 for Stage 7. (4) Stage 8. (5) Stage 9 and N11, N14. **Cut list if time runs short** (in order): optional collectibles; Ending B and C art (keep text cards); the memory room; the Bell Gallery (use a flag); `sitters`; Dorrit's saved/lost branch.

**Tests to add (`tests/`).** Every new flag appears in a `REACTIONS` entry or a parent composite; every document ID used by an interactable exists; P6 extended to Stages 6 to 9 (all steps completable in any order of independent actions); tune constants (true ends on 1, false ends on 7); `requires` zones never fire early; hush radius is monotonic in speed; a strike registers only after 0.5 s inside the radius (or at once for a one-off noise); the 2 s cooldown holds; the 20 s forgiveness removes the oldest strike and resets on a new one; the third live strike is the only soft fail from hearing; the stopping distance is always greater than the still radius, so a still hero is never struck by a stopped Listener; a decoy registers no strike; the hill registers no strike.

---

## B17. Register of existing DRAFT items and new IDs

### DRAFT items this proposal replaces or extends (IDs unchanged)

| Item | Current text | Proposed |
| --- | --- | --- |
| `LETTER.lines` (was `LETTER.front` and `LETTER.back`) | The owner's one-page letter (Slice 14). No back. | Done in Slice 14. Text in B15, "The letter, one page". The front and back wording this row used to propose is removed. |
| `ITEMS.key` name/description | "Rusty key" / "A rusty key." | Keep name. Description: "A rusty key on a wet string. The tag reads: KEEPER'S HOUSE." |
| `key_spot` label | "Pick up the rusty key" | Keep |
| `house_cabinet` text | "Broken plates and dust." | B9 |
| `house_table` text | "Two chairs. One cup, still full." | Add "It is warm." |
| `house_hearth` text | "The ashes are cold." | B9 |
| `ITEMS.clue` description | "A torn page. Most of the writing is gone." | Keep |
| `task6_done` reaction | sting, thunder, flicker, `end` | Replace `end` with the Stage 6 opening (read the page, phone) |
| Stage 5 end card | "Stage 6: The Night" | Keep until Stage 6 is built |

### New IDs and flags (all additive)

| Group | IDs / flags |
| --- | --- |
| Journey sub-flags | `j1_door`, `j1_prints`, `j1_map`; `j2_board`, `j2_matches`, `j2_chime`, `j2_man`, `j2_lane`; `j3_lamp`, `j3_trail`, `j3_knock`, `j3_slate`; `j4_note`, `j4_seen`, `j4_photo`, `j4_hum`; `j5_gap`, `j5_pt1`, `j5_pt2`, `j5_pt3`, `j5_planks` (composite of the three), `j5_bridge`, `j5_ledger`, `j5_boat`; `j6_post`, `j6_hush`, `j6_view`, `j6_rest`; `j7_gate`, `j7_lamp`, `j7_ash` |
| Interactables, Stages 7 to 9 (new) | `school_slate`, `school_register`, `school_desk`, `reeve_ledger`, `reeve_box`, `reeve_portrait`, `hallam_box`, `hallam_drawing`, `hallam_ines`, `house_stone` (the hearth names, a new interactable alongside the existing `house_hearth`), the Stage 8 objects (`u_daybook`, `u_ckey`, `u_bell_1` to `u_bell_6`, `u_lid`, `u_shoe`, the memory-room telephone), `end_truth`, `end_lie`, `end_leave` |
| Journey interactables | `j1_door`, `j1_prints`, `j2_board`, `j2_matches`, `j2_chime`, `j2_man`, `j2_shrine`, `j3_lamp`, `j3_tree`, `j3_hollow`, `j4_window`, `j4_photo`, `j4_listen`, `j5_gap`, `j5_plank_1` to `j5_plank_6`, `j5_ledger`, `j5_boat`, `j6_post`, `j6_view`, `j6_rest`, `j7_gate`, `j7_lamp`, `j7_ash` |
| Items | `matches`, `hoodlamp`, `planks`, `photo`, `shoe`, `ckey` |
| Task 7 (The Night) | `n_read`, `n_phone`, `n_answered`, `n_out`, `n_win_a`, `n_win_c`, `n_windows`, `n_survive`, `dorrit_saved`, `task7_done`; interactables `h_phone`, `n_win_a`, `n_win_c`, `well_bell` |
| Task 8 (Investigation) | `s_slate`, `s_register`, `s_desk`, `i_school`, `r_ledger`, `r_box`, `r_portrait`, `i_reeve`, `c_box`, `c_drawing`, `c_ines`, `i_hallam`, `i_stone`, `task8_done` |
| Task 9 (Underground) | `u_descend`, `u_daybook`, `u_ckey`, `u_jars`, `u_cellar`, `u_memory`, `u_gallery`, `u_bells`, `u_lid`, `u_shoe`, `u_truth`, `u_door`, `task9_done` |
| Task 10 (The Hollow) | `f_enter`, `f_oriel`, `f_voices`, `f_choice` ("Speak to the boy"), `ending_truth`, `ending_lie`, `ending_leave`, `task10_done` |
| New scenes | `school`, `reeve`, `hallam`, `cellar`, `way`, `hollow` |

---

## B18. Clue list: where each clue is, and its fallback

| Clue | Where | Stage | Required? | Fallback if missed | Pays off |
| --- | --- | --- | --- | --- | --- |
| Green-door photograph | Bedroom shelf | 1 | no | The Dunmere photo and the I. HALLAM door card | T5, T6 |
| Small bare prints, chalk arrow | Doorstep, gatepost | 3.1 | yes | Prints continue in the forest | T3 |
| "Keep to the lamps. Never the short way." | Map (pencil note) `[OWNER REVIEW 8]` | 2 | no | Letter says only "follow the lights along the road" (the "never the short way" half has no fallback now; the old man and the shrine in Tallow Green still teach the short ways) | T2 |
| The Lamp Road, the Keeper's House | Tallow Green board | 3.2 | yes | Hill signpost | T2 |
| The wind chime (true tune) | Tallow Green | 3.2 | no | Nursery music box | Bells |
| Hood-lamp | Forest fork | 3.3 | yes | None (gate) | Hush, stealth |
| Knock-back, steps behind | Hollow tree | 3.3 | yes | None | R1 |
| Two followers | Wynne's note | 3.4 | yes | The `Shadow` appearing behind | T3 |
| Telling-day photograph ("not to be Told") | Dunmere sill | 3.4 | no | Torn page says it | T5 |
| False tune hummed | Dunmere window | 3.4 | no | Bell Gallery | Bells |
| Six planks (knock to test), toll ledger "COMING" | Toll hut | 3.5 | planks yes, ledger no | None for planks | A child wrote it. Tam is waiting |
| Old man at the gate; roadside shrine | Tallow Green | 3.2 | no | Wynne's note | The listening rule; the "short way" |
| Drifting boats with names | River | 3.5 | no | Door cards, register | Hearth puzzle |
| Pilgrims' carvings (O., I., T.) | Hill rest | 3.6 | no | The torn page | T6 |
| Festival valley | Hill overlook | 3.6 | yes | None | T4 |
| Hush rule | Hill fog | 3.6 | yes | Stage 6 reteaches it | R5 |
| Gate lamp | Gate | 3.7 | yes | None | T4 |
| Rusty key | Village | 4 | yes [IMPL] | None | The house |
| Warm cup, scraped arc | Keeper's House | 5 | yes [IMPL] | None | Hearth |
| **Torn page** | Keeper's House | 5 | yes [IMPL] | None | T1, T5, T9 |
| Cards D. PELL / I. HALLAM | Village windows | 6 | yes | Boats | T6 |
| The phone's unplugged cord | House | 6 | yes | None | R1, R3 |
| Skipping rhyme | Schoolhouse | 7 | yes | Daybook | T8 |
| Register of the Lot | Schoolhouse | 7 | yes (needed for order) | Brute force (6 orders) | Hearth |
| Varley ledger, Lot box, confession | Reeve's house | 7 | yes | Lid inscription | T7 |
| Music box (true tune) | Green-door house | 7 | yes | Chime | Bells |
| Child's drawing with a barefoot boy | Green-door house | 7 | yes | Photo | T3 |
| Ines | Green-door house | 7 | yes | None | T6 |
| Daybook (the seven rules) | Cellar | 8 | yes | Page | R1 to R7 |
| Lid inscription | Black water | 8 | yes | Ledger | T7, truth ending |
| Tam's shoe | Black water | 8 | yes (truth ending) | None | T3, truth ending |
| "Little lamp" `[OWNER REVIEW 7]` | Oriel (Stage 9), the Daybook. Not the letter (Slice 14). | 8, 9 | yes | None | T10 |

---

## B19. Gameplay progression table: tasks, discoveries, world reactions

`[IMPL]` rows exist today. Others are proposed.

| Task / flag | Player does | Discovery | World reaction | Unlocks |
| --- | --- | --- | --- | --- |
| `task1_done` [IMPL] | Search room, trunk, read letter | The letter | Lamp flickers, sting. Proposed: rain stops 2 s | Task 2 |
| `task2_done` [IMPL] | Take the old map from the trunk, locate village | The map (Slice 14: no letter flip, no torn edge) | Thunder, sting | Task 3 |
| `task3_done` [IMPL] | Examine map, mark, travel | The Lamp Road | Sting, fade to journey | Journey |
| `j1_door` | Close the door | The house goes dark | Lamp flickers, far bell | Section 1 |
| `j1_prints` | Examine prints | Something small came out of the step lamp | Soft sting | |
| `j_leave` [IMPL] | Leave | | Proposed: rain eases | Section 2 |
| `j2_board` | Read board | The Lamp Road, Keeper's House | Lamps ahead go out, curtains close | |
| `j_village1` [IMPL] | Pass Tallow Green | | Proposed: lit windows behind go dark | Section 3 |
| `j3_lamp` | Take hood-lamp | The shutter | Light steadies | |
| `j3_knock` | Knock on the tree | R1 | Knock repeated, silence cue, trail lamps ahead flicker | |
| `j_forest` [IMPL] | End of forest | | Thunder, sting | Section 4 |
| `j4_note` | Read the note | Two followers | Curtain falls | |
| `j4_seen` | See the small figure | The guide | The lit window it stood in flickers once | |
| `j_village2` [IMPL] | Leave Dunmere | | `v2_w_528` goes dark, shadow behind | Section 5 |
| `j5_planks` / `j5_bridge` | Knock-test the six planks, lay the three sound ones | The claimed three's boats | Bridge lamps on, river goes still | |
| `j_river` [IMPL] | Cross | | Thunder. Proposed: boat lights die | Section 6 |
| `j6_hush` | Hush through the 10 s window | The hear / approach / hush rule (B14) | Fog pulses, silhouette fades | |
| `j6_view` | Overlook, confirm map | The festival valley | Valley glows, flickers | |
| `j_hill` [IMPL] | Top of hill | | Flicker, sting | Section 7 |
| `j7_lamp` | Light the gate lamp | The illusion collapses | Bell, festival dies | |
| `task4_done` [IMPL] | Arrive | | Sting, thunder, fade to village | Stage 4 |
| `explored_village` [IMPL] | Explore three zones | Three lit windows | `lit_house_b` goes dark | |
| `found_house` [IMPL] | Reach the abandoned house | | Shadow, sting | |
| `task5_done` [IMPL] | Unlock door | | Door opens, flicker, sting, enter | Stage 5 |
| `searched_house` [IMPL] | Search three places | Warm cup, scraped arc | Lamp out, shadow, page appears | |
| `found_clue` | Take page | **The confession** | | |
| `n_read` | Read page | The lure | Phone rings | |
| `n_phone` | Let it ring out, or press "Answer the telephone" | R3 | Dead line (or, if answered: lantern snuffed and the patrol starts nearer A; no restart, no strike) | `n_out` |
| `n_windows` | Look in two windows | The lamps are people | Bell, street lamps die, Lamplighter | |
| `n_survive` | Keep the lamps lit (hush, or ring the bell) | The lamps are people | Dark windows flash, the bolt of door C draws back | Stage 7 |
| `i_school` | Search the Schoolhouse | The rhyme, the register | Bell, `sitters` | |
| `i_reeve` | Search the Reeve's | The rigged Lot, the lie | Glass cracks, portrait changes, bell | |
| `i_hallam` | Go into the green door | The tune, the drawing, Ines | Ines's lamp flares, bell | |
| `i_stone` | Names in order | | Hearth turns | Stage 8 |
| `u_descend` | Go down | | Stone seals | |
| `u_cellar` | Search the cellar | The seven rules | Jars flare | |
| `u_memory` | Leave without answering | | Replica dissolves | |
| `u_gallery` | Pass the Quiet Ones | | Figures turn together | |
| `u_bells` | True tune | | Sluice opens | |
| `u_truth` | Lid, shoe | The crime | Counting stops | |
| `u_door` | Open the last door | | Last jars go out | Stage 9 |
| `f_oriel` | Let her speak | The request | Her lamp flares | |
| `f_voices` | Cross without answering | | Chorus falls quiet in a ripple | |
| `f_choice` | Choose | | One of three endings | End |

---

## B20. Continuity check (ages, dates, relationships)

| Check | Result |
| --- | --- |
| Hero age | Born Mar 2001. Age 25 in 2026. 19 months on 31 Oct 2002. 13 in 2014. 18 in 2019. |
| Hero never Told | Oriel removed the child on the afternoon of 31 Oct 2002, before the Telling, and whispered a false name down the lid. The torn page, Wynne's photo and the Daybook all say this. |
| Who raised the hero | Oriel and Greta (2002 to 2014). Greta alone (2014 to 2019). Alone since 2019. The trunk is Oriel's. The house is Greta's, then the hero's. |
| Letter delivery | Tam, on Hollow Eve at dusk, through the step jar, by R7 (B7 steps 3 to 6). Who wrote the letter and how Tam had it: `[OWNER REVIEW 1, 2]`. |
| Ines | Born 1976. Claimed at 26. Age 50. The hero's mother. |
| Silas | Rigged the Lot. Claimed as the seal. His lamp fails at Stage 4 because the gate lamp obliges Oriel to speak a fourth name's worth of welcome and she drops his (B4a). |
| Marta | A taken woman (45, unchanged since 2002), held in place by the Varley seal. Free when Silas's lamp fails. She is the Lamplighter. |
| Oriel and the lamp that goes out | The welcome is compelled. Which lamp to drop is her choice. |
| Dorrit | Claimed because she answered the voices to hold the children back. Can be saved in Stage 6. |
| Lamps | R4. A name lasts as long as the voice behind it. |
| Ines in Stage 6 | The Lamplighter only goes through **open** doors. The green door is bolted from inside. Ines cannot be lost in play. While the Lamplighter is near, the prompt to open the green door is not offered. |
| Terms | **Hear**: a Listener detects the hero's noise. **Approach**: the Listener moves to where it heard, and stops short. **Hush**: the hero reduces noise. **Answer**: a deliberate press on an interaction labelled "Answer". **Tell**: the truth, to Tam. **Call**: a borrowed voice speaks to the hero. Never mixed. The Tall One is an apparition (a Listener only in the hill window); the Lamplighter and every individual Quiet One (in the Way and in the Chorus) are Listeners; the Chorus is many Listeners, never one. **Repeat** is the Answer's supernatural repetition of what is said into its reach, and is never detection. |
| Tam | Died 3 Nov 1871. The Answer is not his ghost. He is its oldest voice, and is the only copy that is more than a copy (B3a). On the Eve a lit lamp lends him a body. |
| Hush | One rule, in one place (B14): radii (lantern open ×1, hooded ×0.6), strikes with a 0.5 s timer, a 2 s cooldown per Listener and a 1 s global gap, forgiveness of the oldest strike every 20 s of quiet, three live strikes for a soft fail. The hill has no strikes. "Answer" is always a deliberate press. Default creep key `C`. The Stage 9 lane clearance is 1.8 m. The Stage 8 telephone is the harsher consequence, distinct from Stage 6. |
| Quiet Ones as Listeners | A Quiet One is a Listener only inside an encounter configured in B14 table 7 (the Gallery and the Chorus). Elsewhere (windows, rooms, Dunmere) they are scenery and never register a strike. |
| Quiet Ones | Stand where they were taken. Held by Oriel's voice. Marta alone is held by the Varley seal (B4a). |
| Keeper's House vs green-door house | The Keeper's House is the abandoned house with the Way. The Hallams' home is the green-door house. |
| Journey sections | Seven. All seven existing flags are kept. |
| Endings | Three. Consequences in B13 table. |

---

## B21. Implementation log

### Slice 1 (B16 build order item 1): documents, journey interactables, sub-objectives. Status: built, unit-tested, not yet walked in a browser.

**Built.** N1 document reader (`modal: 'doc'`, `src/core/documents.ts`). N2 journey interactables (16, placed beside the road edges with `roadside()`). N3 `Step.subs` and zone `requires` (a step's zone waits for its mandatory subs and captions the first missing one, once per visit).

**Deferred to later slices, so their steps are not gated yet (no soft-lock):** `j4_seen` (needs look-triggers, N13), Section 5 planks and bridge (N4), Section 6 signpost, hush and overlook (N7). `j_river` and `j_hill` complete by their zones as before. `task6_done` is unchanged; it is replaced in the Stage 6 slice.

**Deviation from B10.** `j1_door` is the garden gate, not the front door: the hero walks only on roads, and the house's door is out of reach. Label "Shut the garden gate".

**DRAFT text added in this slice (owner to confirm or replace).**
- `j1_door` caption: "The latch drops. Behind you the windows go dark."
- `j3_tree` caption: "The knock comes back. From every side."
- `j7_lamp` caption: "The wick catches. Far below, a bell tolls once." and refusal "You need something to light it."
- Zone caption: "Not yet: <missing sub-objective>."
- Sub-objective wordings in `TASKS[task4].steps[].subs`, and the "(if you wish)" marker on optional ones.
- Document titles in `src/core/documents.ts` ("Notice board", "A child's slate", "A note on the sill", "The back of the photograph", "The gate board").
- `house_cabinet` caption shortened from B9 to fit a caption line.
- Reactions for the sub-objectives use only existing effects (flicker, sting, thunder, lightOut). The bell, knock-back and silence sounds in B10 arrive with the audio slice.

### Slice 2 (B16 build order item 2): Stage 6, the hush rule, the Lamplighter. Status: built, unit-tested, production build passes, not yet walked in a browser.

**Built.** N5 new reaction effects (`bell`, `knock`, `phone`, `phoneStop`, `voice`, `snuff`, `say`, `setFlag`, `lanternOut`, `exitHouse`, `spawnWalker`, `decoy`). N7 the hush rule exactly as B14 (`src/core/hush.ts`): 0.5 s presence, 2 s cooldown per Listener, 1 s global gap, 20 s forgiveness of the oldest strike, soft fail on the third. N6 the Lamplighter (`src/core/walker.ts`) within the approved 9.7 limits: walking speed 1.2 m/s, approaches only the last heard spot or the decoy, stops at 2.5 m, never closer than 2.5 m to the hero, solid to the hero, no teleport, no random detection, no attack. N8 hood the lamp (`Q`, with the hooded lamp). Creep (`C`). Strike a match (`R`, hold 3 s). N10 generated sounds. The "Hush." line with three strike ticks. Stage 6 (`task7`) end to end.

**The approved `task6_done` change.** Its `end` reaction is removed and `end` now belongs only to `task7_done` (a test checks no other reaction ends the game). Picking up the torn page opens it. Closing it sets `n_read` and the telephone rings. The end card now says "Stage 7: The Investigation".

**Deferred to a later slice.** The hill tutorial (Section 6), the river planks (Section 5) and the Dunmere look-trigger (Section 4). `sitters` (dark windows showing seated figures, on the cut list). Opening the green door (Stage 7 starts there).

**Deviations from B12 / B14 (owner to confirm).**
- A soft fail restarts the Lamplighter from her start. If she had already snuffed lamp A, it stays out: lamps never relight (flags never revert, P12). B12 says the round restarts "from before the Lamplighter reached A". The outcome for Dorrit is still decided only by the player's speed and quiet.
- If the hero stands within 2.5 m of her path, she waits 10 s and moves on to her next point. Standing at house A's window can therefore guard lamp A. This follows from the approved "never closer than the stopping distance" rule.
- The relight key `R` is new (B14 said "a 3 s hold" but named no key). `R` does not clash with any existing control.
- "Answer the telephone" registers no strike, as B14's exceptions table says. It snuffs the lantern and starts her round nearer the schoolhouse.

**DRAFT text added in this slice (owner to confirm or replace).**
- `well_bell` caption: "The bell rings out over the square."
- `n_survive` caption: "Across the square, a bolt draws back."
- Window captions are B15's, shortened for one caption line.
- Lantern hint: "Hold R to strike a match" and "Your lantern is out."
- New IDs: task `task7`; flags `n_read`, `n_phone`, `n_answered`, `n_out`, `n_win_a`, `n_win_c`, `n_windows`, `n_lamp_a_out` (new, not in B17), `dorrit_saved`, `n_survive`, `task7_done`; interactables `h_phone`, `house_exit`, `n_win_a`, `n_win_c`, `well_bell`; document `torn_page`. B17 listed `n_win_a`, `n_win_c` and `well_bell` already; `house_exit` replaces B12's exit zone (a deliberate prompt, so the hero cannot leave by standing near the door while the phone rings).

### Slice 3 (B16 build order item 3): Stage 7, the interiors, the hearth stone. Status: built, unit-tested, not yet walked in a browser.

**Built.** N9 data-driven interiors: three new scenes `school`, `reeve`, `hallam` (one shared shell in `src/scene/Interiors.tsx`, furniture from `WORLD`). Doors from the village into each house and into the Keeper's House again, and a way back out of each to the street in front of its door. N12 the hearth-stone panel (choose three names in order). Stage 7 (`task8`) end to end: the rhyme, the register, the attendance book, the Varley ledger, the Lot box with Silas's confession, the portraits, the music box (the Lamp Song, true version, generated), Ines's sketchbook, Ines herself. Dorrit appears claimed or taken depending on `dorrit_saved`. The portrait's eyes turn toward the square after the other two houses (B12). The well can be examined. The end card now follows `task8_done` and names "Stage 8: The Underground". `task7_done` no longer ends the game.

**Deviations from B12 (owner to confirm).**
- The three houses and the Keeper's House open only after `n_survive` (Stage 6), so Stage 7 cannot be started early.
- The hearth stone is available as soon as the night is over, not only after the register is read. B18 already lists brute force (six orders) as the fallback; a wrong order only makes the stone shudder.
- `sitters` (seated figures appearing in dark windows) and the Lamplighter turning to face the hero's house are still deferred (cut list).
- `n_win_a` and `n_win_c` (slice 2 positions) moved 1.6 m along the porch, so they do not overlap the new doors. IDs unchanged.

**DRAFT text added in this slice (owner to confirm or replace).**
- `task7_done` caption: "The green door stands open."
- `well_look` caption: "From far below, a voice calls a name. It is not yours."
- Hearth-stone panel: "Three names are cut into the stone. It turns for three names, in an order." Buttons "Start again", "Turn the stone", "Leave it". Wrong order: "The stone shudders, and stops."
- Door labels: "Go into the Schoolhouse", "Go into the Reeve's house", "Go in through the green door", "Go into the Keeper's House", "Go back outside".
- Clue labels: "Read the slate", "Read the register", "Open the attendance book", "Read the ledger", "Open the Lot box", "Look at the portraits", "Open the music box", "Open the sketchbook", "Take her hand", "Turn the hearth stone".
- Document titles: "Chalk on the slate", "Register of the village", "The Varley ledger", "The Lot box" (B12's all-HALLAM cards plus B15's confession on one page), "Ines's sketchbook".
- Interior layouts.

**New IDs.** Scenes `school`, `reeve`, `hallam` (as B17). Task `task8`. Flags `s_slate`, `s_register`, `s_desk`, `i_school`, `r_ledger`, `r_box`, `r_portrait`, `i_reeve`, `c_box`, `c_drawing`, `c_ines`, `i_hallam`, `i_stone`, `task8_done` (as B17). Interactables `school_slate`, `school_register`, `school_desk`, `reeve_ledger`, `reeve_box`, `reeve_portrait`, `hallam_box`, `hallam_drawing`, `hallam_ines`, `house_stone` (as B17), plus the doors `school_door`, `reeve_door`, `hallam_door`, `keeper_door`, the exits `school_exit`, `reeve_exit`, `hallam_exit`, `keeper_exit`, and `well_look` (new). Documents `rhyme`, `register`, `ledger`, `lot_box`, `sketchbook`.

### Slice 4 (B16 build order item 4): Stage 8, the Keeper's Way. Status: built, unit-tested, production build passes, not yet walked in a browser.

**Built.** One long scene `way` walked north: the cellar (cot, jar shelf, tally wall, the Daybook, the iron key), the memory room (the hero's bedroom replica; the telephone rings while the hero is in the room), the Gallery of the Quiet Ones (eight figures in niches, B14 at scale x0.4, kerbed lane 1.8 m from the niches), the Bell Gallery (six bells, the true tune opens the sluice), the black water (the lid inscription, Tam's shoe, the counting), and the iron door (opened with the iron key). N4 dynamic blockers: each room's door is a prop with `until`, solid until that room's objective is done. The Gallery has its own strike count. The memory-room telephone is the harsher case you approved: "Answer the telephone" is a soft fail back to the foot of the stair. The end card now follows `task9_done` and names "Stage 9: The Hollow". `task8_done` no longer ends the game; the hearth opens onto a "Go down the stair" prompt.

**Deviations from B12 / B17 (owner to confirm).**
- B17's separate scenes `cellar` and `way` are one scene, `way`. `hollow` (Stage 9) is not built.
- "Leave the room that is not yours" is a deliberate "Go through the wardrobe" prompt, not a zone at the far door.
- The bells are numbered 1 to 6 (ascending pitch C D E F G B), not named, so the puzzle is played by ear. A wrong tune flickers every light for 6 s and changes nothing else.
- The jars along the Gallery wall dying one by one, the escalating footstep echo and the second photograph in the memory room are not built.
- The Quiet Ones only listen while the hero is in the corridor and before `u_gallery`; after it they stand still.

**DRAFT text added in this slice (owner to confirm or replace).**
- Captions: "Above you, the hearth stone grinds shut." / "Behind the wardrobe, the room is only brick." / "Behind you, the Quiet Ones turn back to the wall together." / "The sluice door unseals. Water rushes." / "The iron door opens. Beyond it, rain falls in a column." / "You are at the foot of the stair again." / "The corridor walks you in circles." / "The jars go out. Behind you, in the corridor, something shifts."
- Clue texts: the jars ("Lamp jars, each with a name on a tag. Nearly all are dead. I. HALLAM still burns."), the tally wall ("Chalk tallies, thousands of them. Twelve years of nights.").
- Iron door refusal: "It is locked. The lock is iron, and cold."
- Labels: "Go down the stair", "Read the Keeper's Daybook", "Take the iron key", "Look at the lamp jars", "Look at the wall", "Go through the wardrobe", "Strike the bells", "Read the words on the shaft wall", "Pick up the small shoe", "Unlock the iron door". Bells panel: "Let them ring", "Step back".
- The whole layout of the Keeper's Way.

**New IDs.** Scene `way`. Task `task9`. Flags `u_descend`, `u_daybook`, `u_ckey`, `u_jars`, `u_cellar`, `u_memory`, `u_gallery`, `u_bells`, `u_lid`, `u_shoe`, `u_truth`, `u_door`, `task9_done` (as B17), plus `u_count` (new, the counting caption). Items `ckey`, `shoe` (as B17). Interactables `house_stair`, `u_daybook`, `u_ckey`, `u_jars`, `u_tallies`, `u_phone`, `u_wardrobe`, `u_sluice`, `u_lid`, `u_shoe`, `u_irondoor`. Documents `daybook`, `lid`.

### Slice 5 (B16 build order item 5): Stage 9, The Hollow; N11 dialogue; N14 endings. Status: built, unit-tested, production build passes, not yet walked in a browser.

**Built.** Scene `hollow`, the well chamber: a round brick cistern with a bell-shaped roof open at the lid, a column of rain falling into the pit, Oriel in her chair at the pit's rim with her lantern nearly out, Ines's jar (and Dorrit's if `dorrit_saved`), and the Chorus. `task9_done` now leads into the chamber (`enterScene hollow`) instead of the end card. Stage 9 (`task10`) end to end:
- **Go to the Keeper (`f_enter`).** A zone at the door. The iron door closes and Oriel's dialogue opens (N11, `TalkModal`). A chain across the lane holds the hero at the door until she has finished. If the player steps back (Esc), the chain offers "Listen to the Keeper" again.
- **Let her speak (`f_oriel`).** B15 word for word: the opening, the four questions in any order, the closing ("Take the chair, little lamp..."), and the three replies with her answers. Ending the dialogue sets `f_oriel`; her lamp flares.
- **Cross to the pit without answering (`f_voices`).** The Chorus is forty individual Listeners (`src/core/chorus.ts`), two rings round the pit, with the Gallery's tuning (x0.4, a step of at most 0.6 m, stopping 1.2 m from the heard spot), run by the same `stepGallery`. The Chorus has its own strike count. While the hero is on the lane the Chorus calls in the five borrowed voices of B15 (caption plus generated murmur; voice only, it changes nothing about hearing). Five "Answer" prompts hang at the lane's edge; pressing one is an immediate soft fail to the chamber door, never a strike. Three live strikes are the same soft fail. The pit's edge sets `f_voices`: the Chorus falls quiet and Tam asks "Is somebody there?" (a single sine tone, generated).
- **Speak to the boy (`f_choice`).** "Speak to the boy" at the pit opens a panel with the three things the hero can say (`end_truth`, `end_lie`, `end_leave`). "Tell him the truth." needs `u_truth` (the shoe and the lid). Each sets its ending flag, plays that ending's captions from B13/B15, then sets `f_choice`; `task10_done` shows the epilogue card for that ending (N14, B15 text). A: the Quiet Ones lie down and Oriel's lamp goes out. C: Ines's jar, Dorrit's and Oriel's lamp go out one by one.

**Stage 9 geometry (owner decision 5).** Checked in tests against the same collision code the player uses, not only the authored coordinates: random walks never leave the lane; every Chorus figure is at least 1.8 m from the lane's centre line and at least 1.5 m from any place the hero can stand; creeping or hooded walking crosses with no strike anywhere on the lane; walking open and sprinting are heard; a figure that hears moves at most 0.6 m and stops 1.2 m short; a noise heard by many is one strike. **Not yet verified:** the camera over the lane and the look of the ring in a browser. Stage 9 should not be marked complete until it has been walked.

**Deviations from B12 / B16 / B17 (owner to confirm).**
- The three endings are chosen on a panel at the pit, opened by a "Speak to the boy" prompt (`f_pit`, new), not three separate prompts in the world. Three prompts at the pit's edge sat too close together to be targeted one at a time. They remain three interactables (`panel: true`).
- Oriel speaks from across the chamber as the hero enters, before the crossing (B12's step order puts "Let her speak" before "Cross to the pit"). The chain across the lane (`h_chain`) is new dressing to hold that order.
- The "Answer" prompts are five fixed points at the lane's edge (`f_answer_1` to `f_answer_5`, one per B15 voice), not one on each of the forty figures.
- The oil either side of the lane cannot be walked on (it is what keeps the hero on the lane).
- Silas is not shown separately among the Chorus. The ripple of the Chorus falling quiet is a caption, not animated.
- Ending C's departure of the Quiet Ones is narration only (owner decision 4).
- The epilogue card A uses B15's card title "The Answer" (B13 calls the ending "The Truth").
- The hill hush tutorial (N7 hill window), the river planks (N4) and the Dunmere look-trigger (N13) remain unbuilt.

**DRAFT text added in this slice (owner to confirm or replace).**
- Captions: "Behind you, the iron door closes." / "The Chorus falls quiet, from the nearest to the farthest." / "You are at the chamber door again." / "The voices fall silent, in the order they were taken." / "Oriel closes her eyes." (before her B13 line) / "Oriel smiles, and is still." / "You turn away, and answer no one." / "Behind you, Oriel's voice fails." / "The lamps go out one by one."
- The hero's line in ending A is split over two captions; ending B's line is B13's "I'm here."
- Labels and buttons: "Listen to the Keeper", "Let her finish", "Turn to the pit", "Step back", "Not yet".
- `f_choice` reaction (a short flicker before the epilogue).
- The whole layout of the well chamber, the chain, and the two Chorus rings.

**New IDs.** Scene `hollow` (as B17). Task `task10`. Flags `f_enter`, `f_oriel`, `f_voices`, `f_choice`, `ending_truth`, `ending_lie`, `ending_leave`, `task10_done` (as B17). Interactables `end_truth`, `end_lie`, `end_leave` (as B17), plus `f_listen`, `f_answer_1` to `f_answer_5`, `f_pit` (new). Soft-fail point `chamber`. Fx kinds `after`, `talk`, `tam`, `ending`. Modals `talk`, `choice`. Sound `tam` (generated).

### Slice 6: the journey's remaining pieces (B10 sections 4 to 6; N4, N7 hill window, N13). Status: built, unit-tested, production build passes, not yet walked in a browser.

**Built.** The three journey steps slice 1 left ungated now have their B10 sub-objectives, and their zones wait for the mandatory ones (the seven step flags and their order are unchanged).
- **Section 4, the watcher (`j4_seen`, N13 look-trigger, `src/core/watcher.ts`).** A child-height figure stands in a pool of light in Dunmere's street at about (205, -575), facing the hero. It is gone when the hero comes within 8 m or looks at it for 3 s (camera within about 15 degrees, within 35 m). Twice more it stands farther on. The first time it goes sets `j4_seen`; each time, the light flickers.
- **Section 5, Aske Bridge (N4).** Three planks are missing from the middle of the deck: a blocker (`j5_deck_gap`, solid until `j5_bridge`). "Examine the gap" (`j5_gap`). Six planks lean by the toll hut; "Knock on the plank": three ring true and are taken (`j5_pt1` to `j5_pt3`, the item `planks`), three give a dull thud and crumble. Nothing can fail. "Lay the planks across the gap" (`j5_lay`, uses up `planks`) sets `j5_bridge` and opens the deck. The toll ledger (B15, optional) and the blank paper boat (optional).
- **Section 6, Hollow Rise (N7 hill window, `src/core/hill.ts`).** The signpost (B15 chalk; its reaction closes the fog for 6 s). The pilgrims' shelter (optional). The hill's bell exactly as B14's four differences: it tolls when the hero reaches (468, -850); 3 s of grace; a 10 s window in which the Tall One hears walking and sprinting at any distance, never standing still or creeping; no strikes; if it hears, it stands 5 m nearer up the path (never within 12 m), the lantern gutters for 2 s and the bell tolls again 5 s later; after the first hearing the hint "Stand still. Or hold C to creep."; a full quiet window sets `j6_hush`. The "Hush." line shows for the whole window with no ticks, and the fog closes to 8 m. Walking 60 m away abandons the round; it starts again on return. "Look down on the valley" at the overlook opens the map (`j6_view`). From the hill the valley beyond the gate is lit like a festival; the lights die when the gate lamp is lit (`j7_lamp`).

**Deviations from B10 / B17 (owner to confirm).**
- `j5_lay` (new ID) is the "lay the planks" prompt. B17 has it as the second use of `j5_gap`; an interactable cannot change what it does by flag, so it is a second prompt at the same spot. Rotten planks set `j5_rot1`.. flags (new) so a crumbled plank stays crumbled.
- **Which planks are sound (2, 4 and 5) is the implementation's choice.** B10 says only "three of six". It is played by ear, not deduced.
- A pickup with its own caption now shows that caption instead of "<item> added" (only the sound planks have both).
- Not built: the steps one beat late behind the hero on the hill, the knock answered from under the water, the river going still and the boats drifting upstream (a caption only: "The river goes still."), the wet small prints after the watcher, the curtain falling in Wynne's window, the plank creak. The festival glow is a scatter of lights, not houses.

**DRAFT text added in this slice (owner to confirm or replace).**
- Sub-objective wordings: "Notice who is watching", "Examine the gap in the bridge", "Find three sound planks", "Lay the planks across the gap", "Read the toll ledger", "Pick up the paper boat", "Read the old signpost", "Hush when the bell rings", "Look down on the village", "Read the carvings in the pilgrims' shelter".
- Captions: "Three planks are missing from the middle. The water below is black and still." / "It rings true. You take it." / "A dull thud. It crumbles." / "The three planks fit. The bridge holds." / "You have nothing to cross it with." / "A paper lamp-boat, drifted against the bank. There is no name on its prow." / "The river goes still."
- Labels: "Examine the gap", "Lay the planks across the gap", "Knock on the plank", "Read the toll ledger", "Pick up the paper boat", "Read the old signpost", "Read the carvings", "Look down on the valley".
- Document titles "The toll ledger", "The old signpost", "The pilgrims' shelter", and the shelter's lines (B15 has no text for it; they are B10's description).
- Item `planks` description. The second and third watcher spots. The layout of the toll hut, the shelter, the overlook cairn and the festival lights.

**New IDs.** Flags `j4_seen`, `j5_gap`, `j5_pt1`, `j5_pt2`, `j5_pt3`, `j5_planks`, `j5_bridge`, `j5_ledger`, `j5_boat`, `j6_post`, `j6_hush`, `j6_view`, `j6_rest` (as B17), plus `j5_rot1` .. `j5_rot6` (new). Item `planks` (as B17). Interactables `j5_gap`, `j5_plank_1` to `j5_plank_6`, `j5_ledger`, `j5_boat`, `j6_post`, `j6_view`, `j6_rest` (as B17), plus `j5_lay` (new). Prop `j5_deck_gap`. Documents `toll_ledger`, `signpost`, `shelter`. Fx kinds `ring`, `thud`, `fogPulse`. Sounds `ring`, `thud` (generated).

### Slice 7: deferred Stage 8 details (B12 8.2, 8.3). Status: built, unit-tested, not yet walked in a browser.

**Built.**
- **The Gallery jars (8.3).** Eight lamp jars on alternating walls of the corridor. Each goes out once the hero has been 1 m past it, and walking back does not relight it ("so there is no retreat"). Visual only: it changes nothing about hearing.
- **The tunnel echo (8.3).** Each time the hero starts to walk or sprint in the Keeper's Way, the footsteps come back once, then twice, then three times (at most one echo every 4 s). A scripted cue, not detection: it never registers a strike. Generated sound (`echo1` to `echo3`).
- **The second photograph (8.2).** A framed picture on the memory room's west wall, "Look at the photograph", available once the cellar is done. It sets no flag and gates nothing.

**Deviations (owner to confirm).**
- After a soft fail in the Gallery the jars relight and the echo starts again from one: the corridor "walks you in circles", so the round starts over.
- Creeping does not start an echo (B12: "each time the hero walks").
- The photograph is only a frame and a caption; there is no image of the faces.

**DRAFT text.** Label "Look at the photograph". Caption "The green-door photograph. The faces are clear now. Where the baby should be, it is your face." (B12 wording, shortened). The jar and frame positions.

**New IDs.** Interactable `u_photo`. Sounds `echo1`, `echo2`, `echo3` (generated). No flags.

### Slice 8: deferred journey details (B10 sections 4 to 6). Status: built, unit-tested, not yet walked in a browser.

**Built.**
- **Hill (Section 6): steps one beat late.** While the bell is listening (from the toll until the hero hushes), any movement is followed by a footstep behind, 0.45 s late, at most every 0.9 s. They stop when the hero stands still, and for good once `j6_hush` is set. A scripted cue, not detection: it changes nothing about hearing.
- **Dunmere (Section 4).** Each time the watcher goes, a short trail of small wet prints leads from where it stood toward where it stands next. Reading Wynne's note draws a curtain across both front windows of her house (`v2_w_528`). Taking the photograph leaves a small wet print on the sill.
- **Aske Bridge (Section 5).** Every plank knock is answered once, about a second later, by a muffled knock from under the water. After the gap is examined, three paper lamp-boats drift **upstream** along the river, under the bridge, and loop. When the planks are laid the caption names them (D. PELL, S. VARLEY, I. HALLAM). B10's proposed addition is in: completing `j_river` puts the boats' lights out. The blank fourth boat is the existing `j5_boat` on the bank.

**Deviations (owner to confirm).**
- The boats' names are a caption, not lettering on the prows.
- "Upstream" is toward the start of the river line (`RIVER_PTS`); the river has no flow of its own in the game.
- The river going still and reflecting a clear sky is still only the caption "The river goes still.".
- The plank creak on `j5_gap` is not built.

**DRAFT text.** Caption "Paper boats drift against the current. On their prows: D. PELL, S. VARLEY, I. HALLAM." (B10 wording). The positions of the prints, the curtain and the boats.

**New IDs.** Fx kind `underKnock`. Light id `river_boats`. Sounds `underKnock`, `lateStep` (generated). No flags.

### Slice 9: the seated Quiet Ones in the dark windows (`sitters`, B12 Stages 6 and 7, R5). Status: built, unit-tested, not yet walked in a browser.

**Built.**
- Six dark windows (the two front windows of each dark house) can show a seated Quiet One: a dark head and shoulders against a faint cold light behind the glass.
- **Stage 6:** after `n_survive` every dark window lights for 1.5 s to show a seated Quiet One, then goes dark (`windowFlash`).
- **Stage 7:** `i_school`, `i_reeve` and `i_hallam` each add two (B12: "sitters 2, 4, 6"), in whatever order the houses are searched. They stay.
- **Silas** sits in a window of his own house once its light has gone out (B4a, B13: "seated in his window since Stage 4").
- Each head leans a little after the hero as they cross the square. They never hear: no encounter is configured for them (B14), so they never register a strike.

**Deviations (owner to confirm).**
- The heads lean toward the hero rather than turn: the window glass is opaque, so the figures are flat silhouettes against it, and a turn would not show.
- The order the windows fill (dark house A, then B, then C) is the implementation's choice.
- B12 Stage 6 also says the silhouettes "appear one by one" during the night. Only the flash after the night is built; the one-by-one filling is Stage 7's.
- Dorrit (if lost) is not shown in a window: Stage 7 finds her in her chair indoors.

**New IDs.** Fx kinds `sitters`, `windowFlash`. No flags.

**Owner decisions on slice 9 (approved).**
1. The heads lean toward the hero; they do not turn.
2. Opaque glass and flat silhouettes stay.
3. The windows fill in the order dark house A, then B, then C.
4. If Dorrit is lost she is not shown in a window; she remains in her chair indoors.

**Correction (owner): the B12 Stage 6 sequence.** The silhouettes now appear one by one during the night, as B12 says. When the Lamplighter starts walking (`n_windows`), one more dark window shows a seated Quiet One every 8 s, six in all (first at 4 s; the timing is a DRAFT choice, `NIGHT_SITTER_MS`). They stay until the night ends. At `n_survive` every dark window flashes for 1.5 s and goes dark; the night's silhouettes are then gone. A late appearance after `n_survive` changes nothing. Stage 7's two permanent figures per searched house are unchanged. New Fx kind `nightSitter`. No flags, IDs or progression changed.

### Slice 10: completion pass (world reactions B9 to B13 left as captions or unbuilt; system requirements). Status: built, unit-tested (277 tests), production build passes, not yet walked in a browser.

**Corrections to earlier notes.** These items listed as deferred or not built in slices 1 to 6 were built later: the Dunmere look-trigger, the planks and bridge, the hill hush, the signpost and overlook (slice 6); `sitters` and the green door (slices 3 and 9); the `hollow` scene (slice 5); the Gallery jars, the tunnel echo and the second photograph (slice 7); the late steps on the hill, the knock under the water, the boats, the wet prints and Wynne's curtain (slice 8).

**Built, journey and Stages 1 to 5 (B9, B10, B11, B19).**
- Journey lamps now have state. Lamps have groups (`home`, `v1_street`, `v2_street`, `bridge`, `final_street`, `forest_trail`, `hill_trail`) and can go out, come on, flicker or flare (`src/core/lamps.ts`). `flicker` takes an optional light id. Before this, every journey "the window/lamp flickers" reaction only flickered the hero's lantern.
- New effect `silence`, which cuts the rain and ambient sound. Used by `task1_done` (rain stops for 2 s), `j_leave` (rain eases for 2 s) and the forest event.
- `j1_map`: the red route draws itself once on the live map. `j1_door`: the step lamp flickers, and a latch sound plays. The prints now run from the step jar to the door and back, plus the chalk arrow on the gatepost. The prints caption is B10's, word for word.
- `j2_board`: the street lamps ahead go out one by one, then the curtains close. `j2_chime`: the chime plays the true tune and stops mid-note when the hero turns away. `j_village1`: the lit windows behind go dark. Every wrong branch now ends at a roadside shrine with a lamp jar and a faint voice.
- Forest: three knocks and a pause near the hollow tree. `j3_knock` gives the knock-back, then 8 s of silence with breathing, then leaf steps one beat late that stop when the hero stops, while the trail lamps ahead go out one by one (`src/core/forest.ts`). These are scripted cues only and never cause a strike. `j3_lamp` steadies and warms the lantern. The rain is heaviest in the forest.
- Dunmere: when the hero enters (`j4_enter`, new) a far bell rings, then a bark is cut off. Doors stand ajar. The echo steps come back once, then twice. `j4_seen` flickers the light the watcher stood in. `j4_hum` hums the false Lamp Song (E E G E D B).
- Aske Bridge: `j5_gap` plays a plank creak. `j5_planks` flickers the bridge lamp. The bridge lamps start dark and come on at `j5_bridge`, and the river turns still and shows stars.
- Hill: at `j6_view` the fog parts and the valley glow flares, then flickers.
- Gate: the rain stops at a dry line before the gate. A gate on the final street shuts behind the hero (`j7_through`, new, waits for `j7_lamp`). The lintels carry lamp jars and the ash line is broken. At `j7_lamp` the festival dies house by house, leaving the three claimed windows and the gatehouse. A street lamp that stood 1 m from the gate lamp moved to z -1012.
- Stage 1: three knocks from the trunk until it is opened. Stage 4: the village is dry (B11, B12 "dry air"). Stage 5 (`searched_house`): a page scrape. Key pickup: B11's text, word for word.

**Built, Stages 6 to 9 and the endings (B12, B13, B14, B15).**
- Stage 6: a seated figure faces a small lamp behind lit windows A and C, breathing, its hand reaching toward the lamp. The street lamps die one by one from the south, each with an exhale. A snuffer scrape plays at lamp A. `n_phone`: a sting and a dead-line hiss. `n_out`: the door slams. The well hums, louder after the bell. The green door unbolts and swings open with light spilling out (`openDoor` with an id). After an answered phone the window figures lean toward the Keeper's House.
- The Lamplighter's patrol now keeps at least 3 m from every hiding place (B12), and a test checks it. In Stage 7 she turns to face the house the hero is in.
- Stage 7: the slate scratches, and the village grows quieter after each house. A wrong hearth order kills the lamp for 6 s (B12).
- Stage 8: set dressing (drawings in house C, the meal and the Daybooks, a chalk tally wall, rain on the memory-room glass, a desk lamp, the grey disc over the black water). The mother's false voice calls from the corridor whether or not the hero answers. The replica fades to brick at `u_memory`. At `u_gallery` the Quiet Ones turn back to the wall. The jars flare at `u_cellar`, and the last jars go out at `u_door`. Behind the Bell Gallery door a woman hums the false tune. A wrong tune makes a shifting sound. The counting, the rushing water and the dripping all play as generated sound.
- B14: the false name is drawn as a blood smear, not text (screen readers hear "a name you do not know"). The false Lamp Song is generated.
- Endings: ending A adds Silas's breath line (B13, B15), Marta lying down, Ines and Dorrit (if saved) waking, the rain column stopping and dawn. In ending B Marta stands at the front of the ring and the jars burn bright. Ending C no longer snuffs Dorrit's jar when she was lost. Oriel's line in B15 is now exact.

**Built, systems (requirements 2, 3, 7, 10 to 14).** A pause menu opens on Esc, on loss of the mouse, and when the tab is hidden. It stops the frame loop, the audio and the story timers (`src/core/scheduler.ts`). A Settings panel holds sound, volume, subtitles, mouse sensitivity, invert-Y, motion, light flicker, text size and quality. A shared controls list is shown on the start screen and in the pause menu. "New game" asks for confirmation before erasing a save. Added: a WebGL2 check, a lost-context screen, and an error boundary with Try again. Reduce-motion now applies to the HUD's CSS animations. The hidden task panel shows a mark when something changes, and a live region announces changes. Tab moves focus inside panels. A dev-only performance overlay toggles with the backquote key. Sounds are capped at 8 at once (`src/core/voices.ts`). Content validation tests are in `tests/content.test.ts`. ASSETS.md lists every generated sound.

**Resolved after review.**
- **Dry village.** This follows the story, so it is not a deviation. B10 §7 says the rain stops at a line before the gate and "the ground beyond is dry". B11 says "the valley is dark and dry". B12 Stage 6 says "dry air, no wind". Stage 7 says nothing about rain. Inside the Keeper's House the rain on the roof stays, because B9 and B12 Stage 6 both say "rain on the roof".
- **Reduce-flicker is its own switch** (requirement 9.6, 12.3). Settings now has "Motion" (reduce-motion: bob, drips, sway, animated turns) and "Light flicker" (reduce-flicker: every flickering lamp, window and lantern, and the lightning flashes, becomes one slow, soft change). Light flicker follows Motion until the player changes it, so old saved settings behave as before (`reduceFlicker`, `effectiveReduceFlicker` in `src/core/save.ts`).
- **Lamp Song placement now follows the B14 table.** The Tallow Green chime plays true. The Dunmere hum plays false. The music box plays true. Ines's window and the memory room each play both: the true hum, then the Answer repeating it with the last note wrong (R1), 5.6 s later (`lampSongBoth` in `src/core/content.ts`). The Bell Gallery's hum behind the door stays false (B12 8.4: "hums the six-note tune: wrong"), and the hero plays the true one. The true-then-false order and the gap are DRAFT choices.

**Deviations (owner to confirm).**
- Marta stands beyond the pit, at (0, -6.6), from the start of Stage 9. She does not hear.

**DRAFT text added in this slice (owner to confirm or replace).**
- Caption: "▒▒▒▒. Come to bed, come to bed." (B12 8.2, with the false-name smear).
- Caption: "Behind the door, a woman hums the tune. The last note is wrong." (B12 8.4 as a caption).
- Smear label for screen readers: "a name you do not know".
- Timings and placements: the steps follow for 45 s after the forest silence; the festival takes 5.5 s to die; the positions of the three claimed windows; the gate at z -1004 and the dry line at z -993; the Dunmere echo turns double at z -556; the chime stops when the hero turns about 70° away; where the shrines and window figures stand.
- UI labels (not story): the Settings, Pause, Controls, New game confirmation and error screens.

**Not built (needs owner text or a larger system).**
- `j2_man`'s four-line dialogue: B15 has no text for it.
- Map titles and labels: B9 Stage 2 asks for "THE LAMP ROAD", but there are no village names or pencil notes for them in story.md.
- Ending B: the hero taking the chair, the village windows lighting, and the final view of the festival valley.
- The glass fogging in Stage 6. The warm kettle in Dunmere. The small fingers under the hearth stone (B9, proposed).
- The jar caption in the cellar always names I. HALLAM. There is no wording for when both jars are lit.
- Sound positioned in 3D (requirement 10.3, 10.4). Separate volume for music and effects.

**New IDs.** Flags `j4_enter`, `j7_through`. Prop `j7_gate_shut`. Lamp groups as listed above. Light ids `watcher_0` to `watcher_2`, `festival`, `j7_lamp`, `way_jars`. Mark ids `wake`, `keep`, `marta_front`, `marta_rest`, `dawn`. Named door `lit_house_c`. The lamp `final_street_lamp_1000` is renamed `final_street_lamp_1012`. Fx kinds `lightOn`, `silence`, `cue`, `drawRoute`, `curtain`, `flare`, `forest`, `lanternWarm`, `chime`, `sound`, `lampOut`, `ifFlag`, `mark`, `lanternDie`; `flicker` takes an optional `id` and `openDoor` an optional `id`.

### Slice 11: story clarity pass (the diary, papers, captions, the opening page, the closing recap). Status: built, unit-tested; the opening page was seen in a browser, the rest not yet.

**Why.** A continuity review found the player could not easily tell what had been done, could not reread papers, could lose lines to the 3.2 s caption, could skip the mother reveal, and finished on a 2 to 4 line card that did not explain the story.

**Built.**
- **The diary (N, or the pinned note at the lower left).** "The story so far": one chapter per task, in the hero's words, with what was done crossed out and, for the chapter under way, what is left. "Papers": everything read, to read again. "Voices in the dark": every caption (pickup notices and "Not yet" nags left out), kept in the save. When a line is written the note shudders, bleeds and the line writes itself across it; new lines write themselves in when the diary opens. A shadow passes over the page now and then, and the page breathes like candlelight. All of it stops under reduce-motion.
- **Papers in Belongings.** Every paper read is listed under "Papers you have read". A paper opened from Belongings or the diary returns there when put down. Worked out from existing flags, so old saves show their papers too.
- **Captions.** Time on screen grows with length (3.2 s to 9 s). Lines that arrive together queue instead of replacing each other. With subtitles off, the settings say every line is still in the diary.
- **Oriel (Stage 9).** "Let her finish" is offered only after "Where is my mother?" has been asked.
- **The opening page.** A new game (and "Play again") opens on a page that writes itself in, with two flashes of lightning: B9 Stage 1's opening.
- **The ending.** After the epilogue card: "What happened in Hollowdene" (the history, then B13's final revelation word for word) and "What became of them" (what the hero said at the pit, then B13's table for the ending reached, following Dorrit's lamp).
- **The old map (B9 Stage 2).** Titled THE LAMP ROAD, with Tallow Green and Dunmere on the route, Hollowdene named once found, and the pencil note "Keep to the lamps. Never the short way." (B21 slice 10 listed this as not built.)

**DRAFT text added in this slice (owner to confirm or replace).** All of it retells story.md; no new facts.
- `src/core/diary.ts`: `OPENING` (four lines, title "Hollow Eve", button "Search the room"); `DIARY_LINES` (48 lines, each tagged with its source); `RECAP.lines` (six lines); `HERO_WORDS.leave`; `fates()` for the three endings (B13 table, shortened).
- Task text in `src/core/content.ts`: task 2 (**superseded by Slice 14**: its brief, hint and steps are now the Slice 14 wording below; the old wording is removed); task 3 brief "Follow the red road to where it ends.", hint (B9's pencil note), steps "Follow the red route", "Find the mark on the route", "Travel to Hollowdene"; task 4 brief "Walk the Lamp Road to Hollowdene.", hint "Keep to the lamps. A wrong turn is the short way. Check the map (M)."; task 5 and task 6 (**superseded**: the wording quoted the old letter and is replaced under "Continuity pass after Slice 14" below, `[OWNER REVIEW 9]`); task 9 brief "Go down, toward the counting.".
- UI labels (not story): "Diary", "My diary", "The story so far", "Papers", "Voices in the dark", "Papers you have read", "(still being written)", "NOW", "What really happened", "What became of them", "AT THE PIT", the subtitles note, the opening page's "Your diary keeps everything that happens."

**Deviations (owner to confirm).**
- The map's village names and pencil note are on the face of the map (B9 puts the note on the back; the room map has no back).
- The Schoolhouse lamp is named as Dorrit's in the diary (house A is the Schoolhouse, B12).

**New IDs.** Modals `diary`, `intro`. Save field `heard` (optional, the save version is unchanged). No flags, items, interactables or reactions changed. Tests: `tests/diary.test.ts`.

### Slice 12: journey dressing pass (B10 sections 2 to 7, B15 wording). Status: built, unit-tested (332 tests), production build passes, every prop seen in browser screenshots (`.smoke/audit.mjs`).

**Why.** Many journey props were plain boxes, cones or cylinders standing in for the things B10 describes, and none of the boards could be read in the world.

**Built.** Lettering is painted on canvas from the `DOCUMENTS` text (`src/scene/signs.ts`); bracketed lines such as "(an arm has been sawn off)" are shown, not painted. Props face the road they are read from. No interactable moved.
- Section 2, Tallow Green: the notice board with its paper, the old man, the wind chime, a lit lamp jar on every sill, the chandler's steps with the matchbox.
- Section 3, the forest road: the hooded lamp and its pool of light (gone once `j3_lamp` is set), chalk arrows on the trunks at the fork, the small bare prints from the lamp to the bend with the slate pencil dropped among them, the hollow oak with the slate and chalk inside (gone once `j3_slate` is set).
- Section 4, Dunmere: painted rooms behind the front windows (Wynne: the table set, the blanket on a chair, the kettle on the stove; Hummer: the woman's shape), dark when the house's light goes out. The note and photograph lie on a low garden-wall ledge at the road in front of Wynne's house.
- Section 5: the toll hut around the plank and ledger, the bridge rope.
- Section 6: the signpost (painted arm, chalk lines, the sawn-off stump), the pilgrims' shelter with the carved names, a stacked-stone cairn at the overlook.
- Section 7: the gate board, a ragged ash line across the final street broken in the middle by footprints.
- Every road decal (prints, light pools, the ash line, the watcher's prints and pools) now sits above the road surface, which is 0.06 above the ground; before, several were hidden under it.

**Layout choices (owner to confirm).** No new text. The placement and look of: the window rooms, the wall ledge in front of Wynne's house, the toll hut, the chalk arrows (6 m and 12 m past the lamp), the prints' spacing, the cairn, the ash line's width.

**Correction to slice 10.** "The warm kettle in Dunmere" is now built (Wynne's window).

**New IDs.** None. No flags, items, interactables, documents or reactions changed.
### Slice 13: phones and tablets (touch controls, landscape). Status: built, unit tests pass, production build passes. Not yet tried on a real phone.
**Why.** The game could only be played with a keyboard and mouse.
**Built.** No story changes. On a touch screen (`html.touch`, src/state/touch.ts):
- A movement stick at the lower left (a ring with four arrows). It sets the direction; the speed is still walk, run or creep.
- Dragging any free part of the screen turns the camera (the mouse sensitivity and invert settings apply).
- Buttons at the lower right: Use (bright when something is in reach), Run and Creep (tap on or off; they cancel each other), Hood (once the hooded lamp is taken, tap on or off), Match (while the lantern is out and the hero has matches, held for the same 3 s as R).
- Buttons along the top: Pause, Belongings, Map (once the map is held). The objectives scrap and the diary note work by tap as before.
- Landscape: the first tap asks for full screen held sideways (Android browsers). A phone held upright shows a "turn your phone" page and pauses the game (iPhones cannot lock the screen). Installed to the home screen, the manifest opens it full screen and sideways.
- Key names next to buttons are hidden on touch screens. The controls list shows the touch controls instead. Short screens shrink all HUD text.
**DRAFT text added in this slice (owner to confirm or replace).** UI labels only, not story: "Use", "Run", "Creep", "Hood", "Match", "Pause", "Belongings", "Map", "Full screen", "Turn your phone sideways to play.", "Hold Match to strike a match", and the touch controls list in src/hud/Controls.tsx.
**New IDs.** None. No flags, items, interactables, documents or reactions changed.

### Slice 14: the old trunk, a one-page letter, and the map in the trunk. Status: built, tests updated.
**Owner request (this slice supersedes the earlier letter, B7 steps 1 and 2 and the Part A line "The letter's back shows a faded mark").** The trunk looks twelve years old. The letter is a single page with this text, word for word, and nothing on the back:

> It has been twelve years. I am sorry to write to you like this.
>
> Please come to our village. There is something you need to know about your grandmother.
>
> I know you may have many questions. You will find the answers here.
>
> When you come, follow the lights along the road. They will show you the way.
>
> Please come before it gets too late.
>
> I will be waiting.

The old map now lies in the trunk beside the letter (it was a roll on the bed). The letter, the map and the trunk all look old.
**Built.**
- `LETTER` in src/core/content.ts is one page (`LETTER.lines`). The "Turn it over" button, the store's `letterSide` and `flipLetter`, and the flag `inspected_letter` are removed. Task 2 now has two steps ("Find the old map in the trunk", "Find the village on the map"), and `task2_done` keeps its reaction (thunder, sting).
- `old_map` can be taken once the letter has been taken (`shownWhen: 'found_letter'`; owner request, it was `'trunk_open'`). `letter_pick` and `old_map` have new positions inside the trunk (`INTERACT_POS`).
- The trunk is drawn aged (src/scene/Room.tsx, `Trunk`): weathered wood, tarnished bands, a rusted lock, dust, a faded lining. The letter and map sheets in the trunk are yellowed. The letter and map panels use the `old-paper` class (src/styles/hud.css).
**DRAFT text added in this slice (owner to confirm or replace).** Task 2 brief "The letter asks you to come to the village. Find out where it is."; hint "The trunk may hold more than the letter."; step "Find the old map in the trunk"; prompt "Take the old map from the trunk"; item descriptions "An old letter, found in the old trunk." and "A worn, yellowed map, found in the old trunk."; diary lines "On top of her things in the trunk: a letter. It was not there this morning." and "It has been twelve years. Someone asks me to come to their village. They say there is something I need to know about Gran."
**Follow the route (owner request, same slice).** On the map, once the mark is found, the button is now "Follow the route". Clicking it starts a short walk the hero does by herself: she crosses the bedroom to the door, reaches out, the door swings open outward, she steps out and the screen fades. The journey then begins on her doorstep and she walks a few metres up the street before the player has control. Pure staging in src/core/departure.ts; no story added. With reduce-motion on there is no walk: it fades straight to the street as before. While she walks, only Esc (pause) works. `task3_done` and its reaction are unchanged. The earlier map button, which was also called "Follow the route", is now "Trace the route".
**DRAFT text added for the walk.** Buttons "Trace the route" and "Follow the route"; step wording "Trace the red route" (was "Follow the red route") and "Follow the route to Hollowdene" (was "Travel to Hollowdene"); the caption "The door creaks open." (the existing `creak` sound, no new audio).
**Open for the owner (continuity).** The new letter does not say who sent it, speaks of "your grandmother" in the third person, has no torn bottom edge and does not mention the key, the last house or "never the short way". Items that assumed the old letter were found in the continuity pass below. story.md is updated; the code is not. The open questions are in "Owner decisions needed" at the top of this file.
**New IDs.** None added. Flag `inspected_letter` removed.

### Continuity pass after Slice 14 (story.md only). Status: story.md updated; the code is NOT updated; the story is NOT complete or approved.

**Why.** Slice 14 replaced the letter. Older sections still assumed the old one: a two-part letter signed by Grandmother, with writing on its back, a torn bottom edge, a key waiting where the road ends and "the last house". Slice 14 is authoritative wherever the two disagree. This pass adds no characters, dialogue, lore or explanations. It does not name a sender. It does not say what the torn page is. Each undecided point is marked `[OWNER REVIEW n]` and listed once, at the top of this file, under "Owner decisions needed".

**What changed in this file (old to new).**
- Part A, Scene 2: "It seems to be from her grandmother." became "It does not say who wrote it." plus a note that the outline line is superseded. Task 2 "Inspect the letter. Find the old map. Locate the village." became "Find the old map in the trunk. Find the village on the map."
- Part A, first-slice drafts: the line "The letter's back shows a faded mark..." was removed. The trunk now holds the letter and the old map. The torn-page line no longer says the owner "decides what it says" and says the page is not the letter's missing half.
- B1 logline: "a letter from the grandmother who vanished" and "a grandmother who did not ask you there to save you" became "an unsigned letter" and "the thing about the hero's grandmother that the letter says they need to know". B2: "why did Grandmother lure you" became "why was the hero called".
- B5 Oriel: "Letter author." became "Whether she wrote the letter is undecided."
- B6: the last sentence of "The past year" (she called the hero) and the whole "The letter" paragraph (top half, bottom half, confession torn off) were removed and replaced by on-hold notes.
- B7: steps 1 and 2 retired (who wrote it, the tear, the block capitals on the back, who gave Tam the key). Step 3 lost "He then took the top half of the letter" and now says "the letter". Step 5 lost "on top of the belongings" and notes the map beside the letter.
- B8: timeline rows for the letter's writing and delivery marked undecided.
- B8a: the diagram no longer says "top half", "faded mark + ragged tear" or "bottom half". The closing sentence "The ragged bottom edge of the letter matches the torn top edge of the page. The letter's back says so." is replaced by "The letter and the torn page are not linked."
- B9 Stage 1: the revelation (Grandmother's hand, "my little lamp", twelve years of silence) and the transition (the letter's back) were replaced. Stage 2: "turns the letter over", the back with a faded mark and ragged edge, `inspected_letter`, "A bedside map" and the matching-edge clue were replaced. Stage 5: the clue about who left the page, and the "FIRST MAJOR REVELATION" line, are kept and flagged.
- B11: "Oriel gave it to Tam" (the key) removed.
- B13: T1 plants (tone, ragged edge) and T10 plant (the letter's salutation) removed; T1, T9 and T10 marked on hold.
- B15: "The letter, front" and "The letter, back" were replaced by "The letter, one page" (the owner's text). A flag note was added to the torn page, the Daybook and Oriel's dialogue. Their text is unchanged.
- B17, B18, B19, B20 rows: the letter, key, torn-edge and "little lamp" rows were updated as described in those tables.
- B21: Slice 11's DRAFT list (task 2, 5 and 6 wording) is marked superseded. Slice 14's "Open for the owner" paragraph now points here.

**Proposed DRAFT wording to replace old text (not approved; owner decisions 9 and 10).** The "Today" column is what `src/core/content.ts` and `src/core/diary.ts` still say.

| Where | Today (in code) | Proposed |
| --- | --- | --- |
| Task 5 brief | "Something is wrong. Find the last house." | "Something is wrong. Find the abandoned house." (Scene 4's own words) |
| Task 5 hint | "The key will be waiting where the road ends." | "The door is locked. Look near the lamp where the road ends." (A game hint only. It does not say who left the key: decision 3.) |
| Task 6 brief | "Search for clues. She said she would tell you the rest inside." | "Search for clues." (the owner's outline) |
| Task 6 hint | "Something here was left behind." | No change. Still DRAFT. |
| Diary, `task2` after `found_map` | "Her old map: THE LAMP ROAD. Tallow Green, Dunmere, Hollowdene." | "An old map: THE LAMP ROAD. Tallow Green, Dunmere, Hollowdene." ("Her" says whose map it is: decision 2.) |
| Diary, `task3` after `examined_map` | "The road is marked in red. She wrote: come slowly, keep to the lamps, never the short way." | "The road is marked in red. In pencil on the map: keep to the lamps, never the short way." (decision 8) |
| Diary, `task3` after `traveled` | "The key will be waiting where the road ends. I took the road with the lamps." | "The letter said to follow the lights along the road. I took the road with the lamps." |
| Diary, `task5` after `door_unlocked` | "The rusty key said KEEPER'S HOUSE. It opened the last house." | "The rusty key said KEEPER'S HOUSE. It opened the abandoned house." |
| Diary, `task6` after `found_clue` | "A torn page slid out from under the hearth. The missing half of her letter." | "A torn page slid out from under the hearth." (nothing says where it is from: decision 4) |
| Recap, third line | "...left her letter in the trunk, and knocked three times." | "...left the letter in the trunk, and knocked three times." (decisions 1 and 2) |

**Text that stays as it is, and is flagged.**
- The three diary lines after `n_read` ("Gran is the Keeper. She did not ask me here to see her...", "Under the square there is a hollow...", "I was born here...") retell the torn page, so they depend on decisions 4 and 5.
- Oriel's Stage 9 dialogue, the Daybook's "my little lamp in writing" and the Stage 9 `ORIEL_TALK` test depend on decisions 1, 2 and 7.
- Ending B's and the recap's "your own letter will go out on the Lamp Road" is about the hero's future, not this letter. It still implies that Keepers send letters, which depends on decision 1.
- The Stage 5 end card ("Stage 6: The Night") has no letter content. It is historic: after the Stage 6 build, `task6_done` no longer shows an end card (B21, Slice 2).

**Implementation still to update after the owner decides (listed here for the implementer; none of it was edited in this pass).**
- `src/core/content.ts`: lines 177 and 178 (Task 5 brief and its comment; hint "The key will be waiting where the road ends." and its comment "the letter (B15)"); line 189 (Task 6 brief "She said she would tell you the rest inside." and its comment "+ the letter"). `ITEMS.letter` and `LETTER` (about lines 857 to 905) already match Slice 14. The `ITEMS.key` description is fine.
- `src/core/diary.ts`: lines 46, 49, 50, 64 and 67 (table above), line 187 (recap). Lines 69 to 71 are flagged, not changed.
- `src/core/documents.ts`: `torn_page` lines 248 to 292 (flagged, unchanged); `daybook` line 227 ("my little lamp in writing").
- `src/core/dialogue.ts`: lines 44, 66 to 69 and 74 (flagged, unchanged).
- Tests: `tests/diary.test.ts` line 119 expects "Her old map"; `tests/slice5.test.ts` lines 209 to 216 and 218 expect "little lamp" and "The boy brought the letter."
- `docs/CHECKLIST.md` line 98 says "the locked door of the last house in the village". That is a test script's name for the abandoned house, not the letter's text.

### Stage 6 guidance fix (playtest: "the tasks were not continuous, there is no lamp"). Status: built, to be walked in a browser.

**Problem found.** After "Leave the house" the hero stands at the Keeper's House with nothing pointing to the lit windows. Window C is 7 m away but off to one side. Window A is about 35 m south, beyond the night fog (34 m). So "Look in the lit windows" showed no lamp, and the next step gave no direction.

**Built.** (1) A fog-immune warm halo on each lit window (A and C) in `LitSitters`, `src/scene/Village.tsx`, so both can be seen from the square while their lamp burns. (2) `Step.hint` (optional): the HINT line shows the hint of the first step not done, else the task hint.

**DRAFT text added (owner to confirm or replace).**
- Hint while "Look in the lit windows" is next: "Two windows still glow. One by the green door, one far to the south."
- Hint while "Keep the lamps lit" is next: "She listens. Keep still, or ring the bell at the well."

### Draft content added for the map key hint (owner request; owner to confirm or replace)

The owner asked for the map key to be named in brackets. UI wording, not story. Marked `// DRAFT` in `src/core/content.ts`.

- Task 4, step "Leave the house", sub-step: "Check the route on the map (press M)" (B10 Section 1 wording plus the bracket).
- Task 4 hint: "Keep to the lamps. A wrong turn is the short way. Check the map (press M)." (was "(M)").
- Caption when the old map is taken from the trunk: "Old map added (press M)" (was the default "Old map added").
- The "Not yet: ..." caption in `src/scene/Player.tsx` now lowers only the first letter of the missing step, so the line reads "Not yet: check the route on the map (press M)." and the key keeps its capital.

### Draft content added for the staged moments and the note's prompt (owner request; owner to confirm or replace)

The owner asked for the hollow oak and the overlook to be acted out, and pointed out that the note in Dunmere does not lie in a window. UI and staging, not story. Marked `// DRAFT` in `src/core/content.ts`.

- Prompt for `j4_window`: "Read the note on the wall" (was "Read the note in the window"). The note lies on the cap of Wynne's low garden wall, where the hero can reach it from the road. **The B10 step text "Read the note in the lit window" (`j4_note`) is unchanged and now disagrees with the prompt. The owner decides whether to reword the step or move the note into the window.**
- The hollow oak (`j3_hollow`, "Search the hollow"): staging only (src/core/gestures.ts). She steps up, crouches, puts her head and hand into the hollow, draws Tam's slate out and holds it up, and then the slate's reader opens. No new text. Skipped with reduce-motion.
- The overlook (`j6_view`, "Look down on the valley"): staging only. She turns to face the lit valley and the camera swings over her shoulder to look at it, then the map opens as before. No new text. Skipped with reduce-motion.

### Draft content added for dread on the Lamp Road (owner request; owner to confirm or replace)

The owner asked for spooky elements on the path "like a thriller horror movie". This is atmosphere only: nothing here is a strike, a hazard, a task or a story event. None of it happens with reduce-motion on. Code: `src/core/atmosphere.ts`, `src/scene/Bats.tsx`.

- **Bats.** Now and then (every 55 to 120 s of play on the road, the first after 40 s) a swarm of 24 bats crosses the sky in front of her. A generated sound (`bats`, `src/audio/synth.ts`, no file) and a caption: "Wings, a great many, overhead." (DRAFT; `BATS_CAPTION`). Bats are not in B10, so the owner may cut or move them.
- **The Tall One behind her.** After Wynne's note is read (`j4_note`) and until the gate is passed (`j7_through`), every 70 to 140 s the existing `Shadow` appears behind her, with the usual rules (gone after 6 s or when she turns). No sound, no caption. The story already says a tall one follows her after Wynne's note (B10 Section 4, "Two followers"); the **owner decides whether it may be seen this often**.
- **The Tall One's look.** The figure is now the hooded woman from the title card (`public/models/terrifying_hooded_horror_woman.glb`, ASSETS.md), darkened with a faint cold glow, 2.6 m tall. It was a black capsule. If the model fails to load, the black capsule is used.

### Draft content added for the error paths (task 2.7; owner to confirm or replace)

System wording, not story. All of it is plain filler written so a failure is never a blank screen. It is marked `// DRAFT` in `src/hud/Screens.tsx`.

- No WebGL2 screen: "This browser cannot draw the game" / "The game needs WebGL2, and this browser or its graphics driver does not offer it." / "Try a current Chrome, Edge or Firefox on a desktop computer, with hardware acceleration turned on in the browser settings." / button "Try again".
- Lost WebGL context screen: "The picture was lost" / "The graphics card stopped drawing the game (the WebGL context was lost). Your progress has been saved." / button "Reload".
- Crash screen: "Something went wrong" / "An error stopped {the game | the 3D scene}. Your progress is saved every few seconds." / button "Try again".
- Start screen, a save that cannot be read: "A saved game was found, but it is damaged and cannot be loaded. Beginning a new game will erase it." (damaged or empty) and "A save from another version of the game was found. It cannot be loaded here. Beginning a new game will erase it." (another version).
- `index.html`, shown only if the game's script never runs (blocked, failed to download, or too old a browser): "Kiroween Village could not start. It needs JavaScript and a current Chrome, Edge or Firefox with WebGL2." / "Reload the page. If it still does not start, check that scripts are not blocked." and, with JavaScript off, "Kiroween Village needs JavaScript. Turn it on for this page and reload." This is plain text on black, not Paper, because no styles or scripts have loaded at that point.

### Draft content added for the field-of-view setting (task 3.1; owner to confirm or replace)

System wording, not story. Marked as a DRAFT comment in `src/hud/Screens.tsx` (`SettingsPanel`).

- Settings slider: label "Field of view", value read as "<n> degrees" (also the screen-reader value text). Range 60 to 100 degrees in steps of 5, default 60.

### Draft content added for the music and effects volume (task 3.2; owner to confirm or replace)

System wording, not story. Marked as a DRAFT comment in `src/hud/Screens.tsx` (`SettingsPanel`).

- Settings slider: label "Music volume", value read as a percentage (also the screen-reader value text). Range 0 to 100% in steps of 5%, default 100%.
- Settings slider: label "Effects volume", same format, range and default.
- Which sounds count as music (rain, drone, dripping) is a judgement, written in `src/core/mix.ts`. The owner may move a sound between the groups.
