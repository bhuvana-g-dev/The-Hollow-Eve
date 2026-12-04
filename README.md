# The Hollow Eve (Kiroween Village)

A browser horror adventure for the **Kiroween 2026 Costume Contest**. You follow a torn, blood-written note from your bedroom along a rain-soaked journey to a hidden village, then down into the Hollow. Every task you finish changes the world around you.

**Play:** [https://the-hollow-eve.vercel.app/](https://the-hollow-eve.vercel.app/)
**Browsers:** desktop Chrome, Edge and Firefox (WebGL2 required)
**Demo video:** _add the YouTube link here_
**How Kiro built it:** [KIRO.md](KIRO.md)

![The torn-paper start screen](docs/screenshots/01-start.png)

## The problem it solves

Horror games often lock people out. They rely on combat and reflexes, punish mistakes with a game over, and use strobing light and camera shake. Players with photosensitivity, motion sickness or little time are left out, and many games also need a download and an account.

The Hollow Eve keeps the dread and removes those barriers:

- **No combat and no game over.** Danger comes from being heard. Creep, hood your lamp or stand still. Three strikes only restart the current round nearby, and your progress is kept.
- **Comfort settings first.** Motion off stops the bob, sway and drips. Light flicker off turns every flash into a slow change. Both follow the system "reduce motion" setting. Subtitles, text size from 85% to 140%, volume and invert-Y are also included.
- **The UI is the costume, and it works.** Objectives, letters, maps and menus are torn paper written in blood, built in the DOM so the text stays sharp, readable to screen readers and usable with the keyboard.
- **Open a link and play.** No install, no account. Progress saves itself in the browser.

| | |
| --- | --- |
| ![Journey with the live map and objectives](docs/screenshots/02-journey-map.png) | ![The Gallery of the Quiet Ones](docs/screenshots/03-quiet-ones.png) |
| The journey: a live inked map and a blood-written task list | The Underground: pass the Quiet Ones without being heard |

![Choosing an ending](docs/screenshots/04-ending-choice.png)

Status: all nine stages are playable, from the bedroom to the three endings. Story source: `.kiro/specs/horror-village-adventure/story.md`.

## The story

It is Hollow Eve, and it is raining. You are 25 and live alone in the house your great-aunt Greta left you. Your grandmother went away twelve years ago and never came back. At dusk you light a lamp jar on the front step, as she taught you ("one for the road"). Then three soft knocks come from inside her old trunk.

In the trunk is a one-page letter that was not there this morning. It is not signed. It begins "It has been twelve years." and asks you to come to "our village", because there is something you need to know about your grandmother. Beside it lies an old map titled THE LAMP ROAD, with a red route through three villages: Tallow Green, Dunmere and Hollowdene. In pencil: *"Keep to the lamps. Never the short way."*

You follow the lamps. At the end of the road is a village that listens for every sound you make, and under it is something that speaks in the voices of the people you love.

> **Spoilers.** The full story below gives away every twist and all three endings. Play first if you can.

<details>
<summary><strong>Read the full story (spoilers)</strong></summary>

### The boy in the well (1871)

Hollowdene was founded in 1871 around Josiah Varley's tallow works, which sat over a cavity with an oil seep. On 31 October 1871 Tam Tolliver, an eight-year-old apprentice, fell about twenty metres down the well shaft into the oil sump. Both his legs broke. A rescue would have flooded the sump the village fortune depended on, so Varley ordered the shaft capped with a bolted bell-metal lid "for the safety of the works". Tam called for three days and died of cold and injury on the night of 3 November. His body is still in the sump, and his one remaining shoe lies on a slab beside it.

The Varley housekeeper, Hester Hallam, heard him through the lid and answered: *"I'm here, Tam. I'm coming."* She never came. When the calling began again on 5 November, she answered again. That lie began the office of **Keeper**, passed down the Hallam line for 150 years.

### The Answer

The cavity is a brick-and-rock dome that holds sound. It kept Tam's voice, and every voice spoken into it afterwards: people telling it a name, asking for someone dead, or lying to it. That kept sound learned to answer back. The village calls it **the Answer**. It has no body and no face, and it is not Tam's ghost. Tam is one voice inside it, the oldest, and the only one that still asks instead of repeating. He is still eight. He is not hungry and not cruel. The Answer's hunger is his need to be answered, grown without limit. A lie quiets it for a night. Only a true answer would end it.

The rules the game is built on:

- **It only repeats what is said aloud** into the well, the tunnels under it, or the square on Hollow Eve. It cannot read. What is only written is safe.
- **It holds the names it was told.** With a name attached, a voice it kept can call to you as that person.
- **Answering costs.** For someone it holds, the first answer takes their voice, the second their name, the third their self. What is left is a **Quiet One**: no voice, no name, only listening, still waiting for a reply to the question they asked the dark.
- **Claiming.** A Keeper can claim a person while the Answer is taking them, by speaking their name with a lit lamp. A claimed person is alive, warm, still and unthinking: a lit window. The Keeper pays with her own voice. If the lamp goes out, the claim ends, and by the next toll of the bell that person is a Quiet One.
- **It wants a true answer.** Every Keeper lied to Tam. A truth told to him at the pit, on Hollow Eve, ends it.
- **The Lamp Road.** On Hollow Eve, and only then, a lamp lit for the dead lends a small body to Tam. He can step from any lit lamp to the next, however far apart, carry small things like paper, chalk or a key, knock, and leave wet bare footprints. He cannot speak except at the pit, and he never harms anyone.
- **The Tall One** is a tall dark outline the Answer shows where its voices are strongest. It is not a body and cannot touch anyone. It moves only when you are not looking.

### The village, the Lot and the Great Answering (2002)

The Lamp Road was built so the dead could find their way home on Hollow Eve: Tallow Green, which makes tallow and jars; Dunmere, almost empty; and Hollowdene, hidden in a hollow hill. The road ends at your own front step.

The village learned to feed the echo. Each Hollow Eve a name was drawn by **the Lot**, and the Keeper spoke it down the well. Every child was also **Told**: named at the well on the Hollow Eve after their first birthday, so the echo would "know" them. The village believed this was a kindness.

On 31 October 2002 the Reeve, **Silas Varley**, rigged the Lot to fall on **Ines Hallam**, who had found the Varley ledger and meant to read it out in the square. The Keeper, **Oriel Hallam**, Ines's mother, refused to speak her daughter's name. The unfed Answer called the whole village at once, in the voices of their dead, and people walked into the square and replied. Those who answered three times were taken. Oriel had voice enough for three, and claimed three people as they were being taken: **Dorrit Pell**, the teacher, who had answered the voices to hold the children back from the shaft; **Silas Varley**, whose lamp became the Varley seal that keeps the lid bolted; and **Ines**. Everyone else who had not answered fled. The authorities blamed a gas leak and closed the road.

Every naming costs Oriel some of her voice, and each year a name held for less: a year, then a month, then a week. By 2014 a name held for a night. She has spoken the three names every night since. She is eighty, and her voice is nearly gone.

### Your family

You were born in March 2001 in the house with the green door in Hollowdene. Your mother is Ines. You were due to be Told on Hollow Eve 2002. That afternoon, before the Telling, Oriel carried you out of the village and left you with her sister **Greta** in the town. On her way she whispered a false name down the lid, a name that belongs to nobody, so the Answer would believe the Telling done. It has called that name ever since, and you have never once turned your head. It can call you, but it cannot hold you. That makes you the one voice it has never had a reply from.

Oriel raised you with Greta in the town house. She went back to renew the names, and every Hollow Eve she lit the step jar. When you were thirteen she said she was going to visit and did not return: she had moved into the Keeper's Way under the village to speak the names nightly. Greta raised you until she died in 2019. You have lived alone in her house since, and kept lighting the jar.

In the past year Oriel learned something no Keeper had: that Tam listens only to what is true. She tried once to tell him and lost her nerve.

### The night, stage by stage

**1. Home.** Rain, a desk lamp, the trunk. Three knocks and a pause. You search the wardrobe, desk and shelf, and find the letter in the trunk. On the shelf is a photograph of a young woman holding a baby in front of a house with a green door. You were told she was "an aunt".

**2. The map.** The old map in the trunk names the road and its three villages. Every wrong branch on it is "the short way".

**3. The Lamp Road**, in seven sections:

- *Leaving home.* Small bare footprints in the mud, untouched by the rain. They start at the lamp you lit, go to the door, come back to the lamp, and stop. A chalk arrow points up the road. Someone small is guiding you.
- *Tallow Green.* A normal village where curtains close as you pass. The notice board names the Lamp Road and the Keeper's House. A wind chime plays six notes, and you hum the next line without choosing to: the tune your grandmother used to hum. An old man at a gate warns you: *"Don't answer if you're called after the last lamp. And keep quiet on the hill."* You take a box of matches.
- *The forest road.* You find a hooded tin lamp left lit at a fork, pointing the right way. Three knocks and a pause come from a hollow oak, the same pattern as the trunk. When you knock back, the knock returns from every direction, the forest goes silent, and footsteps follow one beat behind yours.
- *Dunmere.* Almost empty. In a lit window, Old Wynne, Hollowdene's former photographer, who fled here in 2002, has left a warning note: the small one walks ahead, the tall one behind. Her photograph from the morning of Hollow Eve 2002 shows Oriel, Ines and a baby at the well. On the back, in another hand: *"This one is not to be Told."* A small barefoot figure stands in the light of lit windows, and is gone when you come near.
- *Aske Bridge.* The middle of the bridge is missing. You knock on six planks in the toll hut to find the three that ring true, and lay them across. The river goes still and reflects a clear sky in the rain. Paper lamp-boats drift upstream with names on their prows: D. PELL, S. VARLEY, I. HALLAM, and one blank.
- *The hill.* A chalked signpost: *"WALK WHEN THE BELL IS STILL. HUSH WHEN IT RINGS."* The bell tolls, and the Tall One listens in the fog until you stand still or creep. From the overlook the whole valley glows like a festival.
- *The gate.* HOLLOWDENE. KEEP A LAMP. You light the gate lamp, and the festival lights die house by house until only the real village is left: three lit windows. By the old rule of the office, the Keeper must now speak a welcome to the traveller. It costs Oriel one of her three names for the night. She chooses to drop Silas's.

**4. The hidden village.** Dry, dark and silent. Three lit houses: the schoolhouse, the Reeve's house, the house with the green door. As you explore, the Reeve's window goes dark. Silas's claim has ended, and with it the Varley seal. You find a rusty key tagged KEEPER'S HOUSE near the lamp where the road ends, and open the abandoned house at the north end.

**5. The Keeper's House.** Split plates, a cup still warm, a hearth with cold ash, warm stones and a scraped arc on the floor. As you finish searching, the lamp goes out and a torn page slides from under the hearth. It is signed "O." It says that under the square there is a hollow with something that answers in the voice of anyone you have lost; that every lit lamp in Hollowdene is a person the writer claimed from it; that "three are left" and her voice is going; that you were born in the house with the green door and taken out before the Telling, and a false name was whispered in your place; *"If a voice speaks to you as me, do not answer. If a voice speaks to you as your mother, do not answer."*; and that *"The way is under the hearth. The stone turns for three names, in the order I cl..."* The rest is torn away. It was written eight days before the Eve, before Silas's lamp failed.

**6. The Night.** A telephone you never noticed starts to ring. Its cord is unplugged. If you answer, a voice like your mother's says the false name: *"Come to the door, I'm cold."* Outside, two people sit behind lit windows, breathing, facing their lamps. The cards on the doors read D. PELL and I. HALLAM. Then the bell tolls, the street lamps die, and a tall hooded woman walks up the street with a long brass snuffer. She is **Marta Varley**, Silas's wife and the village lamplighter, the first person taken in 2002. With the seal gone, nothing holds her in place. She does not see. She listens, and goes to lamps and to noise. You hide, hush, and ring the well bell to draw her away. If you are quick and quiet, Dorrit's lamp survives. Ines's door is bolted from inside, so Marta can only stand against it and listen.

**7. The Investigation.** Three houses, three versions of the same night. In the schoolhouse: a skipping rhyme, *"Who'll answer Tam?"*, Dorrit's attendance book (*"all present, none answered"*) and the Register of the Lot, which gives the order the three were claimed: Pell, Varley, Hallam. In the Reeve's house: the Varley ledger, a Lot box where every card for 2002 reads HALLAM in the same hand, and a photograph of Marta lighting a street lamp in 1999. Silas sits in his window, a Quiet One now. In the green-door house: a music box that plays the true tune, and Ines's sketchbook, last dated October 2002, with a small barefoot boy at the edge of a family drawing: *"Tam. Not a monster. A boy. He only wants someone to say."* Ines sits by her lamp. Her hand is warm. Her lips move: *"little"*. She is your mother. Back at the hearth you turn the stone for the three names in order, and a stair opens downward.

**8. The Underground.** The Keeper's Way runs from the hearth to the chamber under the well. In Oriel's cellar: a warm meal, 4,380 chalk tallies on the wall, a shelf of name-tagged lamp jars, and her Daybooks, with the rules in her hand and her confession that she once tried to tell Tam the truth and lost her nerve. A door opens onto a copy of your own bedroom, built from twelve years of what Oriel said aloud down here about you. A phone rings and your mother's voice calls you to bed. You leave without answering. In the Gallery, eight Quiet Ones stand in niches facing the wall, and you creep past without being heard. At a sluice door hung with six bells, a voice hums the tune wrong; you play it true and the door opens. In a chamber of black oil-water, the lid's inscription is on the shaft wall, and Tam's small laced shoe lies on a slab. A child's voice is counting nearby. It stops when you pick up the shoe. An iron key opens the last door.

**9. The Hollow.** A bell-shaped brick cistern, rain falling in a column from the open lid far above, the pit in the centre. Oriel sits at the rim with a nearly spent lantern at her feet. Around the pit stand forty Quiet Ones, the Chorus, Silas among them. As you cross, each one speaks in a borrowed voice (Ines, Oriel, Greta, Dorrit, Silas) and calls the false name, and the word *Answer* appears on them in blood. You do not answer. Oriel tells you the truth she left out, and asks: *"Take the chair. Tell him you are here. Every Keeper has. It is easy, and the lamps stay lit."* At the pit, a boy's voice asks, *"Is somebody there?"*

For 150 years the village lied to a child it left to die, and fed him its own people to keep him quiet. The Answer was never a monster. You are the only person it cannot hold, and so the only one who can speak to Tam as a stranger.

### The three endings

- **A. The Truth.** You tell him, as yourself: *"No one came for you, Tam. They chose the oil. I'm sorry it took so long. You can stop calling."* It is the first true thing said into the Hollow in 150 years. Tam says, *"Is that all it was? I thought it would be longer."* The Chorus falls silent in the order they were taken, and they lie down in peace. Oriel dies at peace. Ines wakes, having lost twenty-four years, and so does Dorrit if you saved her lamp. Marta hears her name once, sets down her snuffer and lies down. Silas's voice returns for one breath: *"It was only meant to be one night."* The lid closes, the rain stops, and at dawn, in the doorway of the house with the green door, Ines says your true name aloud for the first time.
- **B. The Keeper.** You say *"I'm here."* The old lie works for a night. Oriel smiles and dies, released. You take the chair and from that night speak Ines's name with your own voice. Her lamp burns and she never wakes. The festival valley returns, your own letter will go out on the Lamp Road, and someone new is coming, slowly, keeping to the lamps.
- **C. The Road.** You walk out through the Chorus and tell Tam nothing. Oriel's voice fails behind you, and the lamps go out one by one: Ines, Dorrit, Oriel. With no Keeper left, nothing holds the Quiet Ones. Over the following days they leave the village along the Lamp Road, toward the lamps still lit in Dunmere and Tallow Green. From the valley, very faintly, a child asks if anybody is there.

### Still undecided

Some parts of the story are still open and the game leaves them unanswered: who wrote the letter, how Tam came to carry it, who gave him the key, and where the torn page came from.

</details>

## For the judges

| Criterion | Where to look |
| --- | --- |
| Potential impact | [The problem it solves](#the-problem-it-solves); [Settings](#settings) |
| Technological implementation | [KIRO.md](KIRO.md): specs, steering, hooks, 566 tests with 47 fast-check properties, headless browser runs |
| Design | The screenshots above; torn paper and blood text in `src/hud/` and `src/styles/hud.css`; sound generated in `src/audio/` |
| Innovation | A stealth horror game where sound is the threat, the HUD is the haunting, and the rules are tested like a library (`src/core/` is pure TypeScript) |
| Presentation | [Demo video plan](docs/DEMO.md) |
| Manual testing | [Manual playthrough checklist](docs/CHECKLIST.md): one row per requirement, for Chrome, Edge and Firefox |

## Run

Requires Node 20+ and a desktop browser with WebGL2 (Chrome, Edge, Firefox).

```
npm install
npm run dev      # http://localhost:5173
npm run check    # type check + tests (including property-based tests) + asset budget
npm run budget   # asset budget alone: fails if a file in public/ or src/assets/ is over 12 MB, or the total is over 35 MB
npm run build    # production build in dist/
```

The budget check (`scripts/check-budget.mjs`, limits in `scripts/budget-core.mjs`) prints the largest files and exits 1 when a limit is exceeded. The limits are 35 MB in total and 12 MB per file, both written in `feasibility.md` section 6. The owner raised the total from 25 MB to 35 MB so the approved 3D models pass unchanged. The 12 MB per-file limit is provisional: no requirement defines one, and it is the smallest round value that lets the shipped models pass. The current size is 26.37 MB (largest file `hero_boy.glb`, 11.32 MB).

**`npm run check` is the one quality command.** It runs, in order, and stops at the first failure:

1. `tsc --noEmit`: strict type check (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` are on in `tsconfig.json`; it covers `src/`, `tests/` and `vite.config.ts`).
2. `vitest run`: all tests, including the property-based tests and `tests/purity.test.ts`, which fails if a file in `src/core/` imports anything except its sibling core modules (so no react, three or howler). It checks imports only; it does not catch a use of a DOM global such as `window`.
3. `npm run budget`: the asset budget above.

**Current state: all three steps pass** (30 test files, 566 tests, assets 26.37 MB of 35 MB). The 3D models are unchanged; the limits were raised instead (task 3.8).

**There is no lint step.** ESLint is not installed, to keep the dependency set small. The strict `tsc` flags and the purity test already cover the rules that matter most here (unused code, fallthrough, and keeping `src/core/` free of React, three and howler imports). What it does not cover is the `react-hooks` rules (`rules-of-hooks`, `exhaustive-deps`) and general style rules. A future owner who wants them would install `eslint`, `typescript-eslint` and `eslint-plugin-react-hooks`, add an `eslint.config.js`, add a `"lint": "eslint src tests"` script, and put `npm run lint &&` after `tsc --noEmit` in the `check` script (and update this section).

On Windows PowerShell with script execution disabled, use `npm.cmd` instead of `npm`.

Deploy: the game is hosted on Vercel, which builds `npm run build` and serves `dist/`.

## Controls

| Key | Action |
| --- | --- |
| W A S D / arrows | Move (third person; pick a girl or boy on the start screen) |
| Mouse | Turn the camera (click the scene to capture the mouse) |
| Shift | Run |
| C (hold) | Creep: slow and quiet |
| Q (hold) | Hood the lamp: dim and quieter (after you find the hooded lamp) |
| R (hold) | Strike a match to relight your lantern |
| E | Interact |
| Tab | Open your belongings (read the letter, open the map). Inside a panel, Tab moves between its buttons |
| M | Map (after you find it) |
| J | Show or hide objectives |
| Esc | Close the open panel; otherwise pause |

Pause: Esc, losing the mouse (for example switching windows) or hiding the tab opens the pause menu: Resume, Settings, Controls, Quit to title. While paused the hero, the creatures, story timers and sound all stop. Click **Resume** to capture the mouse again. The same key list is on the start screen and under Controls in the pause menu.

## Settings

Open **Settings** on the start screen or in the pause menu. Settings are kept in the browser between visits.

| Setting | Range |
| --- | --- |
| Sound | on / off |
| Volume | 0 to 100% (master volume for all sounds) |
| Music volume | 0 to 100%, default 100%. The rain, the drone and the dripping in the tunnel. Applies on top of Volume |
| Effects volume | 0 to 100%, default 100%. Every other sound: voices, knocks, the telephone, the well's hum, bells and cues. Applies on top of Volume |
| Subtitles | on (default) / off. Off hides the caption line |
| Mouse sensitivity | x0.3 to x2.5 |
| Field of view | 60 to 100 degrees, default 60 (the original view) |
| Invert camera up/down | on / off |
| Motion | on / off. Off stops drips, the hero's bob, swaying and animated turns (reduce-motion). It follows the system "reduce motion" setting until you change it |
| Light flicker | on / off. Off makes every flickering light and lightning flash a slow, soft change (reduce-flicker). It follows Motion until you change it |
| Text size | 85% to 140% |
| Quality | Low (pixel ratio 1, no edge smoothing) / High (pixel ratio up to 1.5, edge smoothing). Edge smoothing changes the next time the game view opens |

## Save

The game saves itself every few seconds while you play, when you pause, and when the tab is hidden or closed. The save is kept in `localStorage` (key `hollow-eve-save`, schema version in the `v` field). **Continue** on the start screen resumes it; **New game** asks before erasing it. **Quit to title** keeps the save. A save from another version, or a damaged one, is ignored and a new game starts. Reaching an ending clears the save.

If the browser has no WebGL2 the game shows a notice instead of starting. If the graphics card drops the WebGL context, or an error stops the game, a screen offers a reload; the last save is kept.

## Structure

- `src/core/` pure game logic and content data (no React, three or DOM)
- `src/state/` Zustand store, applies world reactions
- `src/scene/` React Three Fiber scenes (room, village, player, rain, shadow)
- `src/hud/` DOM UI: torn-paper task panel, letter, map, ghost cursor
- `src/audio/` Howler audio service; all sounds are generated in code
- `tests/` Vitest + fast-check
- `src/dev/` development-only tools (not in production builds): the backquote key (`` ` ``) toggles a performance overlay (FPS, draw calls, triangles); Alt+1 to Alt+8 jump between stages
- `.kiro/` specs, steering and hooks used to build this with Kiro (see [KIRO.md](KIRO.md))

## Assets and license

Code is MIT licensed ([LICENSE](LICENSE)). Third-party models and fonts keep their own licenses; see [ASSETS.md](ASSETS.md) for authors and credits.
