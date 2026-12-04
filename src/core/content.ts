/**
 * Content for the playable slice (Stages 1-5).
 * Story source: .kiro/specs/horror-village-adventure/story.md
 * Text marked DRAFT is minimal wording for the owner to replace.
 * This file is pure data. It must not import React, three or the DOM.
 */

import {
  BOUNDS as JOURNEY_BOUNDS,
  HOUSES as JOURNEY_HOUSES,
  LAMPS as JOURNEY_LAMPS,
  LEG_GATES,
  SPAWN as JOURNEY_SPAWN,
  STEP_ZONES,
  groundY,
  offRoad,
  roadside,
} from './journey'

/** The gap in Aske Bridge (B10 Section 5): three planks missing from the middle of the deck. */
export const GAP = { x: 330, w: 2.4 }
/** The gate of Hollowdene across the final street, just past the gate board and lamp (journey slice 10). */
export const GATE_AT = roadside('final_street', -1004, 1, -3.8)
import { SILAS_LINE, SMEAR, TAM_ASKS, VOICES } from './dialogue'

export type SceneId = 'room' | 'village' | 'journey' | 'house' | 'school' | 'reeve' | 'hallam' | 'way' | 'hollow'

/** Enclosed scenes: the one-room houses (stages 5 and 7), the Keeper's Way (stage 8) and the well chamber (stage 9). */
export const INTERIORS: readonly SceneId[] = ['house', 'school', 'reeve', 'hallam', 'way', 'hollow']
export const isInterior = (s: SceneId) => INTERIORS.includes(s)

// ---------------------------------------------------------------- tasks

/** A smaller objective shown under its step. Mandatory ones must be done before the step can complete. */
export interface SubStep {
  text: string
  flag: string
  optional?: boolean
}

export interface Step {
  text: string
  /** Flag that marks this step as done. */
  flag: string
  /** Sub-objectives (story.md B10). The step's zone only fires once every mandatory one is set. */
  subs?: SubStep[]
  /** Shown as the HINT while this is the first step not done. The task's own hint is used when absent. */
  hint?: string
}

export interface Task {
  id: string
  title: string
  brief: string
  hint: string
  steps: Step[]
}

export const TASKS: Task[] = [
  {
    id: 'task1',
    title: 'Find the Letter',
    brief: 'Search the bedroom carefully.',
    hint: 'Something is hidden among the old belongings.',
    steps: [
      { text: 'Search the room', flag: 'searched_all' },
      { text: 'Find the suspicious letter', flag: 'found_letter' },
      { text: 'Read the letter', flag: 'read_letter' },
    ],
  },
  {
    id: 'task2',
    title: 'The Letter', // DRAFT title
    brief: 'The letter asks you to come to the village. Find out where it is.', // DRAFT (single-page letter)
    hint: 'The trunk may hold more than the letter.', // DRAFT (the map is in the trunk)
    steps: [
      { text: 'Find the old map in the trunk', flag: 'found_map' }, // DRAFT wording

      { text: 'Find the village on the map', flag: 'located_village' }, // DRAFT wording (slice 11)
    ],
  },
  {
    id: 'task3',
    title: 'The Map', // DRAFT title
    brief: 'Follow the red road to where it ends.', // DRAFT (slice 11, B9 Stage 2)
    hint: 'Keep to the lamps. Never the short way.', // B9 Stage 2 (the map's pencil note)
    steps: [
      { text: 'Trace the red route', flag: 'examined_map' }, // DRAFT wording (slice 14; was "Follow the red route")
      { text: 'Find the mark on the route', flag: 'found_mark' }, // DRAFT wording (slice 11)
      { text: 'Follow the route to Hollowdene', flag: 'traveled' }, // DRAFT wording (slice 14; was "Travel to Hollowdene")
    ],
  },
  {
    id: 'task4',
    title: 'The Journey', // DRAFT title
    brief: 'Walk the Lamp Road to Hollowdene.', // DRAFT (slice 11, B4)
    hint: 'Keep to the lamps. A wrong turn is the short way. Check the map (press M).', // DRAFT (slice 11; "(press M)" owner request)
    // Stages and their descriptions are the owner's outline (story.md, Journey).
    // Sub-objectives are story.md Part B10 (approved). Sections 4 to 6 were completed in slice 6.
    steps: [
      {
        text: 'Leave the house', // DRAFT wording
        flag: 'j_leave',
        subs: [
          { text: 'Shut the garden gate', flag: 'j1_door' }, // B10 Section 1 (gate: the door is out of reach of the road)
          { text: 'Look at the small footprints', flag: 'j1_prints' }, // B10 Section 1
          { text: 'Check the route on the map (press M)', flag: 'j1_map' }, // B10 Section 1; "(press M)" is DRAFT (owner request)
        ],
      },
      {
        text: 'Walk through the first village', // DRAFT wording
        flag: 'j_village1',
        subs: [
          { text: 'Read the notice board', flag: 'j2_board' }, // B10 Section 2
          { text: 'Take the matches', flag: 'j2_matches' }, // B10 Section 2
          { text: 'Listen to the wind chime', flag: 'j2_chime', optional: true },
          { text: 'Speak to the old man', flag: 'j2_man', optional: true },
          { text: 'Follow the side lane', flag: 'j2_lane', optional: true },
        ],
      },
      {
        text: 'Follow the forest road', // DRAFT wording
        flag: 'j_forest',
        subs: [
          { text: 'Take the hooded lamp', flag: 'j3_lamp' }, // B10 Section 3
          { text: 'Follow the small prints', flag: 'j3_trail' }, // B10 Section 3
          { text: 'Find who is knocking', flag: 'j3_knock' }, // B10 Section 3
          { text: 'Search the hollow', flag: 'j3_slate', optional: true },
        ],
      },
      {
        text: 'Pass through the second village', // DRAFT wording
        flag: 'j_village2',
        subs: [
          { text: 'Read the note in the lit window', flag: 'j4_note' }, // B10 Section 4
          { text: 'Notice who is watching', flag: 'j4_seen' }, // B10 Section 4 (look-trigger, slice 6) DRAFT wording
          { text: 'Take the photograph', flag: 'j4_photo', optional: true },
          { text: 'Listen at the other lit window', flag: 'j4_hum', optional: true },
        ],
      },
      {
        text: 'Cross the old wooden bridge', // DRAFT wording
        flag: 'j_river',
        subs: [
          // B10 Section 5 (slice 6). Wordings follow "What the player does".
          { text: 'Examine the gap in the bridge', flag: 'j5_gap' },
          { text: 'Find three sound planks', flag: 'j5_planks' }, // DRAFT wording
          { text: 'Lay the planks across the gap', flag: 'j5_bridge' },
          { text: 'Read the toll ledger', flag: 'j5_ledger', optional: true },
          { text: 'Pick up the paper boat', flag: 'j5_boat', optional: true },
        ],
      },
      {
        text: 'Climb the hill path', // DRAFT wording
        flag: 'j_hill',
        subs: [
          // B10 Section 6 (slice 6).
          { text: 'Read the old signpost', flag: 'j6_post' },
          { text: 'Hush when the bell rings', flag: 'j6_hush' }, // DRAFT wording
          { text: 'Look down on the village', flag: 'j6_view' }, // DRAFT wording
          { text: "Read the carvings in the pilgrims' shelter", flag: 'j6_rest', optional: true },
        ],
      },
      {
        text: 'Reach the hidden village', // DRAFT wording
        flag: 'j_arrive',
        subs: [
          { text: 'Read the gate board', flag: 'j7_gate' }, // B10 Section 7
          { text: 'Light the gate lamp', flag: 'j7_lamp' }, // B10 Section 7
          { text: 'Look at the line across the road', flag: 'j7_ash', optional: true },
        ],
      },
    ],
  },
  {
    id: 'task5',
    title: 'The Village', // DRAFT title
    brief: 'Something is wrong. Find the last house.', // Scene 4, plus the letter ("The house is the last one.")
    hint: 'The key will be waiting where the road ends.', // the letter (B15)
    steps: [
      { text: 'Explore the village', flag: 'explored_village' },
      { text: 'Find the abandoned house', flag: 'found_house' },
      { text: 'Unlock the main door', flag: 'door_unlocked' },
    ],
  },
  {
    // Stage 5 is outline only in story.md ("Search for clues"). Everything here is DRAFT.
    id: 'task6',
    title: 'The House', // DRAFT title
    brief: 'Search for clues. She said she would tell you the rest inside.', // owner's outline + the letter
    hint: 'Something here was left behind.', // DRAFT
    steps: [
      { text: 'Enter the house', flag: 'entered_house' }, // DRAFT wording
      { text: 'Search the house', flag: 'searched_house' }, // DRAFT wording
      { text: 'Find a clue', flag: 'found_clue' }, // DRAFT wording
    ],
  },
  {
    // Stage 6 (story.md B12, approved).
    id: 'task7',
    title: 'The Night',
    brief: 'Do not answer.',
    hint: 'The lamps are people.',
    steps: [
      { text: 'Read the torn page', flag: 'n_read' },
      { text: 'Let the telephone ring out', flag: 'n_phone' },
      { text: 'Leave the house', flag: 'n_out' },
      { text: 'Look in the lit windows', flag: 'n_windows', hint: 'Two windows still glow. One by the green door, one far to the south.' }, // DRAFT
      { text: 'Keep the lamps lit', flag: 'n_survive', hint: 'She listens. Keep still, or ring the bell at the well.' }, // DRAFT
    ],
  },
  {
    // Stage 7 (story.md B12, approved).
    id: 'task8',
    title: 'The Investigation',
    brief: 'Learn what happened.',
    hint: 'Every house tells it differently.',
    steps: [
      { text: 'Search the Schoolhouse', flag: 'i_school' },
      { text: "Search the Reeve's house", flag: 'i_reeve' },
      { text: 'Go into the house with the green door', flag: 'i_hallam' },
      { text: 'Open the way under the hearth', flag: 'i_stone' },
    ],
  },
  {
    // Stage 8 (story.md B12, approved).
    id: 'task9',
    title: 'The Underground',
    brief: 'Go down, toward the counting.', // DRAFT (slice 11, B12 "Far below, a child is counting")
    hint: 'Light travels. So does sound.',
    steps: [
      { text: "Go down the Keeper's Way", flag: 'u_descend' },
      { text: "Search the Keeper's cellar", flag: 'u_cellar' },
      { text: 'Leave the room that is not yours', flag: 'u_memory' },
      { text: 'Pass the Quiet Ones', flag: 'u_gallery' },
      { text: 'Play the true tune', flag: 'u_bells' },
      { text: 'Cross the black water', flag: 'u_truth' },
      { text: 'Open the last door', flag: 'u_door' },
    ],
  },
  {
    // Stage 9 (story.md B12, approved). "Answer" and "tell" are never mixed (B3).
    id: 'task10',
    title: 'The Hollow',
    brief: 'Do not answer them. Tell him.',
    hint: 'Only the borrowed voices ask to be answered.',
    steps: [
      { text: 'Go to the Keeper', flag: 'f_enter' },
      { text: 'Let her speak', flag: 'f_oriel' },
      { text: 'Cross to the pit without answering', flag: 'f_voices' },
      { text: 'Speak to the boy', flag: 'f_choice' },
    ],
  },
]

/** A composite flag becomes true once all of its parts are true. */
export const COMPOSITES: Record<string, string[]> = {
  searched_all: ['searched_wardrobe', 'searched_desk', 'searched_shelf'],
  explored_village: ['zone_lit', 'zone_square', 'zone_road'],
  // One "done" flag per task, so every task completion has a world reaction.
  task1_done: ['searched_all', 'found_letter', 'read_letter'],
  task2_done: ['found_map', 'located_village'],
  task3_done: ['examined_map', 'found_mark', 'traveled'],
  task4_done: ['j_leave', 'j_village1', 'j_forest', 'j_village2', 'j_river', 'j_hill', 'j_arrive'],
  task5_done: ['explored_village', 'found_house', 'door_unlocked'],
  searched_house: ['h_cabinet', 'h_table', 'h_hearth'],
  task6_done: ['entered_house', 'searched_house', 'found_clue'],
  j5_planks: ['j5_pt1', 'j5_pt2', 'j5_pt3'],
  n_windows: ['n_win_a', 'n_win_c'],
  task7_done: ['n_read', 'n_phone', 'n_out', 'n_windows', 'n_survive'],
  i_school: ['s_slate', 's_register', 's_desk'],
  i_reeve: ['r_ledger', 'r_box', 'r_portrait'],
  i_hallam: ['c_box', 'c_drawing', 'c_ines'],
  task8_done: ['i_school', 'i_reeve', 'i_hallam', 'i_stone'],
  u_cellar: ['u_daybook', 'u_ckey', 'u_jars'],
  u_truth: ['u_lid', 'u_shoe'],
  task9_done: ['u_descend', 'u_cellar', 'u_memory', 'u_gallery', 'u_bells', 'u_truth', 'u_door'],
  task10_done: ['f_enter', 'f_oriel', 'f_voices', 'f_choice'],
}

/** Flags that are set by UI or triggers rather than by an interactable. */
export const UI_FLAGS = [
  'read_letter',
  'located_village',
  'examined_map',
  'found_mark',
  'traveled',
  'zone_lit',
  'zone_square',
  'zone_road',
  'found_house',
  'entered_house',
  'j_leave',
  'j_village1',
  'j_forest',
  'j_village2',
  'j_river',
  'j_hill',
  'j_arrive',
  // Journey slice 1: set by opening the map outdoors, and by a trail zone.
  'j1_map',
  'j3_trail',
  // Journey slice 6: the watcher in Dunmere (look-trigger) and the hill's bell (hush window).
  'j4_seen',
  'j6_hush',
  // Journey slice 10: zones entering Dunmere (far bell, the bark) and past the gate of Hollowdene.
  'j4_enter',
  'j7_through',
  // Stage 6: set by closing the torn page, the telephone timer or reaction, and the Lamplighter.
  'n_read',
  'n_phone',
  'n_lamp_a_out',
  'dorrit_saved',
  'n_survive',
  // Stage 7: set by the hearth-stone panel when the order is right.
  'i_stone',
  // Stage 8: zones in the Keeper's Way, and the bell panel.
  'u_descend',
  'u_gallery',
  'u_count',
  'u_bells',
  // Stage 9: the door and pit zones, the end of Oriel's dialogue, and the ending reactions (f_choice).
  'f_enter',
  'f_oriel',
  'f_voices',
  'f_choice',
]

// ------------------------------------------------------ world reactions

export type Fx =
  /**
   * Lights flicker for `ms`. No id: the room lamps and the hero's lantern (as before). With an id
   * (journey slice 10): only that journey lamp, lamp group (LAMP_GROUPS), house window or named
   * light flickers (`watcher_<i>`, `festival`, `j7_lamp`).
   */
  | { kind: 'flicker'; ms: number; id?: string }
  | { kind: 'shadow' }
  | { kind: 'lightOut'; id: string }
  /** A door swings open. No id: the abandoned house (stage 4). With an id: that house's door (slice 10). */
  | { kind: 'openDoor'; id?: string }
  | { kind: 'sting' }
  | { kind: 'thunder' }
  /** The "To be continued" card. `next` names the stage that is not built yet. */
  | { kind: 'end'; afterMs: number; next: string }
  /** Leave the journey and enter the village scene. */
  | { kind: 'arrive'; afterMs: number }
  /** Leave the village and enter the abandoned house (stage 5). */
  | { kind: 'enterHouse'; afterMs: number }
  // ---- slice 2 (story.md B16 N5)
  /** A single far bell toll. */
  | { kind: 'bell' }
  /** Knocks coming back from every side (the Answer repeating, R1). */
  | { kind: 'knock' }
  /** The telephone rings. If nobody answers within `ms`, it rings out and sets n_phone. */
  | { kind: 'phone'; ms: number }
  | { kind: 'phoneStop' }
  /** A borrowed voice (a murmur; the words are the caption). */
  | { kind: 'voice' }
  /** A small exhale: a lamp snuffed. */
  | { kind: 'snuff' }
  /** Show a caption, optionally after a delay. */
  | { kind: 'say'; text: string; afterMs?: number }
  /** Set a flag (and run its reactions), optionally after a delay. */
  | { kind: 'setFlag'; flag: string; afterMs?: number }
  /** The hero's lantern goes out until relit with a match. */
  | { kind: 'lanternOut' }
  /** Leave the house for the village at night, in front of the house's door (stage 6). */
  | { kind: 'exitHouse'; afterMs: number }
  /** The Lamplighter walks (stage 6). */
  | { kind: 'spawnWalker' }
  /** A decoy noise the Lamplighter hears at (x, z). Never a strike. */
  | { kind: 'decoy'; x: number; z: number }
  // ---- slice 3
  /** Fade into another scene, optionally standing at `spawn` (doors between the village and the houses). */
  | { kind: 'enterScene'; scene: SceneId; afterMs: number; spawn?: { x: number; z: number; yaw: number } }
  /** The Lamp Song, true version (story.md B14), on a music box. */
  | { kind: 'tune' }
  // ---- slice 4
  /** Soft fail (B14): lantern out, back to a safe point, the round restarts. */
  | { kind: 'softFail'; at: SoftFailPoint }
  // ---- slice 5
  /** Run more effects later (a sequence of captions and sounds). */
  | { kind: 'after'; afterMs: number; fx: Fx[] }
  // ---- slice 6
  /** A knocked plank: rings true, or a dull thud. */
  | { kind: 'ring' }
  | { kind: 'thud' }
  /** A single muffled knock from under the water (slice 8). */
  | { kind: 'underKnock' }
  // ---- slice 9
  /** More seated Quiet Ones appear in the dark windows (B12: sitters 2, 4, 6). */
  | { kind: 'sitters'; add: number }
  /** Every dark window briefly lights to show a seated Quiet One (B12 n_survive). */
  | { kind: 'windowFlash'; ms: number }
  /** During the night, one more seated silhouette appears (B12 Stage 6). Ignored once n_survive is set. */
  | { kind: 'nightSitter' }
  /** The fog closes in for a while (journey). */
  | { kind: 'fogPulse'; ms: number }
  /** Oriel speaks (N11): the dialogue opens, unless it is already finished. */
  | { kind: 'talk'; afterMs: number }
  /** Tam's voice: a single unprocessed tone (B12). */
  | { kind: 'tam' }
  /** The ending card for whichever ending flag is set (N14), after that ending's captions. */
  | { kind: 'ending' }
  // journey slice 10 (story.md B9 to B11, B16 N5)
  /** A journey lamp or lamp group (LAMP_GROUPS) is lit, and stays lit. */
  | { kind: 'lightOn'; id: string }
  /**
   * The rain and the drone fall to `to` (default 0: silence) for `ms`, then come back. With
   * `rain`, the falling rain on the journey thins the same way (B9 "the rain stops for two seconds").
   */
  | { kind: 'silence'; ms: number; to?: number; rain?: boolean }
  /** A generated journey sound (audio.ts, journey slice 10 block). */
  | { kind: 'cue'; name: CueSound }
  /** The red route draws itself once on the opened map (B10 Section 1, j1_map). */
  | { kind: 'drawRoute' }
  /** A curtain falls across a journey house's front windows and its light goes out (Tallow Green). */
  | { kind: 'curtain'; id: string }
  /** A named light flares brighter for `ms` (the valley's festival glow, B10 Section 6). */
  | { kind: 'flare'; id: string; ms: number }
  /** "The Answering Wood" starts (src/core/forest.ts): silence, late steps, the trail lamps. */
  | { kind: 'forest' }
  /** The hero's light steadies and warms (the hooded lamp, B10 Section 3). */
  | { kind: 'lanternWarm' }
  /** The Tallow Green wind chime plays; it stops mid-note if the hero turns away. */
  | { kind: 'chime' }
  // stages 6-9 slice 10
  /** A generated story sound for Stages 6 to 9 (audio.ts, slice 10 block). */
  | { kind: 'sound'; name: StageSound }
  /**
   * A light dies after `afterMs`, with a soft exhale (the street lamps dying one by one).
   * Not an `after`, so a resumed night does not replay it: the save keeps the lights that went out.
   */
  | { kind: 'lampOut'; id: string; afterMs: number }
  /** Run `fx` only if `flag` is set (e.g. Dorrit's jar exists only if she was saved). */
  | { kind: 'ifFlag'; flag: string; fx: Fx[] }
  /** A lasting visual state of a scene (Marta lies down, dawn in the chamber). Read by the scene. */
  | { kind: 'mark'; id: string }
  /** The hero's lantern dies for `ms`, then burns again if nobody relit it (the hearth stone, B12). */
  | { kind: 'lanternDie'; ms: number }

/** Generated sounds for Stages 6 to 9 (slice 10). Names only: audio.ts builds them. */
export type StageSound =
  | 'hiss' // the dead telephone line
  | 'slam' // the house door slams behind the hero
  | 'scrape' // the Lamplighter's brass snuffer
  | 'bolt' // the green door's bolt draws back
  | 'scratch' // chalk on a slate
  | 'grind' // the hearth stone
  | 'humTrue' // a woman humming the Lamp Song, true version (B14)
  | 'humFalse' // the same, false version: the last note is B, a question (B14)
  | 'shift' // the Quiet Ones shifting in the corridor
  | 'count' // a child counting, far off (generated murmur)
  | 'water' // water rushing through the sluice
  | 'wellWake' // the well wakes: its hum grows louder

/** Generated sounds for the journey and Stages 1 to 5 (journey slice 10). Names only: audio.ts builds them. */
export type CueSound =
  | 'latch' // the garden gate's latch drops (j1_door)
  | 'creak' // a plank creaks (j5_gap); the gate of Hollowdene swings shut
  | 'chime' // the Tallow Green wind chime: the six notes of the Lamp Song, true (B14)
  | 'falseHum' // a woman humming the Lamp Song, false: the last note is B (B14, j4_hum)
  | 'bark' // one far bark in Dunmere, cut off (B10 Section 4)
  | 'pageScrape' // the torn page scraping across stone (B9 Stage 5)
  | 'tap' // three soft knocks and a pause (the trunk, B9 Stage 1; the hollow oak, B10 Section 3)
  | 'breath' // the hero's own breathing in the silent wood (B10 Section 3)
  | 'lateStep2' // two steps, one and two beats late (Dunmere, B10 Section 4)
  | 'shrineVoice' // a faint voice at a roadside shrine (B10, "a faint voice calling the false name")
  | 'bats' // a swarm of bats crossing overhead on the Lamp Road (atmosphere, owner request; not in B10)

/** Every CueSound, for checks (audio.ts must build each one: its volume table is keyed by CueSound). */
export const CUE_SOUNDS: readonly CueSound[] = [
  'latch', 'creak', 'chime', 'falseHum', 'bark', 'pageScrape', 'tap', 'breath', 'lateStep2', 'shrineVoice', 'bats',
]

/**
 * What the world does when a flag is set for the first time.
 * DRAFT: the choice of reaction per task is the implementation's, based on the
 * owner's examples (door opens, light goes out, shadow behind, ...).
 */
/**
 * Stage 6 (B12): after the Lamplighter starts walking, the six dark windows gain a seated
 * silhouette one at a time, at these delays (ms). They stay until the night ends (n_survive),
 * when every window flashes once and goes dark. The timing is a DRAFT choice.
 */
export const NIGHT_SITTER_MS: readonly number[] = [4000, 12000, 20000, 28000, 36000, 44000]

/** One hum of the Lamp Song lasts about 4.5 s (six 0.62 s notes and a held last note, audio.ts). */
export const LAMP_SONG_ECHO_MS = 5600

/**
 * B14 table: at Ines's window and in the memory room the Lamp Song is heard both ways. The true
 * tune is hummed, then the Answer repeats what was sung into its reach (R1) with the last note
 * wrong: the false tune. The order and the gap are a DRAFT choice.
 */
export function lampSongBoth(afterMs: number): Fx[] {
  return [
    { kind: 'after', afterMs, fx: [{ kind: 'sound', name: 'humTrue' }] },
    { kind: 'after', afterMs: afterMs + LAMP_SONG_ECHO_MS, fx: [{ kind: 'sound', name: 'humFalse' }] },
  ]
}

// ---- journey slice 10: who goes dark in Tallow Green (story.md B10 Section 2)
/** The notice board stands here; "ahead" is north of it (smaller z). */
const V1_BOARD_Z = -170
const V1_LIT = JOURNEY_HOUSES.filter((h) => h.id.startsWith('v1_') && h.lit)
const delayed = (ids: readonly string[], startMs: number, stepMs: number, make: (id: string) => Fx[]): Fx[] =>
  ids.map((id, i): Fx => ({ kind: 'after', afterMs: startMs + i * stepMs, fx: make(id) }))
export const J10 = {
  /** The street lamps ahead of the board, nearest first: they go out one by one. */
  v1LampsAhead: JOURNEY_LAMPS.filter((l) => l.group === 'v1_street' && l.z < V1_BOARD_Z).sort((a, b) => b.z - a.z).map((l) => l.id),
  /** The lit houses ahead of the board, nearest first: then their curtains close. */
  v1Curtains: V1_LIT.filter((h) => h.z < V1_BOARD_Z).sort((a, b) => b.z - a.z).map((h) => h.id),
  /** The lit houses behind the board: their windows go dark when the hero leaves (j_village1). */
  v1Behind: V1_LIT.filter((h) => h.z >= V1_BOARD_Z).map((h) => h.id),
}

export const REACTIONS: Record<string, Fx[]> = {
  // B9 Stage 1: after the flicker and sting, the rain stops for two seconds, then resumes.
  task1_done: [{ kind: 'flicker', ms: 1800 }, { kind: 'sting' }, { kind: 'silence', ms: 2000 }],
  task2_done: [{ kind: 'thunder' }, { kind: 'sting' }],
  task3_done: [{ kind: 'sting' }],
  explored_village: [{ kind: 'lightOut', id: 'lit_house_b' }],
  found_house: [{ kind: 'shadow' }, { kind: 'sting' }],
  // The journey. DRAFT: the owner says strange things start happening in the
  // second village and the mood turns unsettling in the forest. These reactions
  // are the implementation's choice from the existing effects.
  j_forest: [{ kind: 'thunder' }, { kind: 'sting' }], // the rain falls hardest here (RAIN_ZONES, journey slice 10)
  j_village2: [{ kind: 'lightOut', id: 'v2_w_528' }, { kind: 'shadow' }],
  j_river: [{ kind: 'thunder' }, { kind: 'lightOut', id: 'river_boats' }], // B10 proposed addition: the boats' lights go out
  j_hill: [{ kind: 'flicker', ms: 1400 }, { kind: 'sting' }],
  // B10 proposed: the rain eases for two seconds (a silence beat) as the hero steps onto the road.
  j_leave: [{ kind: 'silence', ms: 2000, to: 0.3, rain: true }],
  // B10 proposed: all the lit windows behind the hero go dark.
  j_village1: J10.v1Behind.map((id): Fx => ({ kind: 'lightOut', id })),
  // Journey sub-objectives (story.md B10). Journey slice 10 aims each reaction at the light B10 names.
  // B10: the house lamp (home_lamp) flickers and the windows go dark; a single far bell. The latch drops.
  j1_door: [
    { kind: 'lightOut', id: 'home_house' },
    { kind: 'flicker', ms: 900, id: 'home_lamp' },
    { kind: 'cue', name: 'latch' },
    { kind: 'after', afterMs: 1400, fx: [{ kind: 'bell' }] },
  ],
  j1_prints: [{ kind: 'sting' }],
  // B10: the route on the map draws once in red from the house (LiveMap).
  j1_map: [{ kind: 'flicker', ms: 500 }, { kind: 'drawRoute' }],
  // B10: the lamps on the street ahead go out one by one, then the curtains close.
  j2_board: [
    ...delayed(J10.v1LampsAhead, 700, 800, (id) => [{ kind: 'lightOut', id }, { kind: 'snuff' }]),
    ...delayed(J10.v1Curtains, 700 + J10.v1LampsAhead.length * 800 + 400, 650, (id) => [{ kind: 'curtain', id }]),
  ],
  j2_matches: [{ kind: 'sting' }],
  // B10: the chime plays; it stops mid-note when the hero turns away (JourneyEvents).
  j2_chime: [{ kind: 'chime' }],
  // B10: at the shrine, very faintly, a voice calls a name.
  j2_lane: [{ kind: 'cue', name: 'shrineVoice' }],
  // B10: the hero's light steadies and warms.
  j3_lamp: [{ kind: 'lanternWarm' }],
  j3_trail: [{ kind: 'thunder' }],
  // B10 "The Answering Wood": the knock comes back from every side, then silence, late steps and
  // the trail lamps flickering out ahead (src/core/forest.ts, run by JourneyEvents).
  j3_knock: [{ kind: 'knock' }, { kind: 'forest' }],
  j4_note: [{ kind: 'flicker', ms: 700 }],
  j4_photo: [{ kind: 'sting' }],
  // B10 Section 4: a far bell as the hero comes into Dunmere; later one bark, cut off, breaks the silence.
  j4_enter: [
    { kind: 'bell' },
    { kind: 'after', afterMs: 5000, fx: [{ kind: 'silence', ms: 2600, to: 0.15 }] },
    { kind: 'after', afterMs: 6900, fx: [{ kind: 'cue', name: 'bark' }] },
  ],
  // B10 / B14: the woman in the window hums the Lamp Song with the last note wrong.
  j4_hum: [{ kind: 'cue', name: 'falseHum' }],
  // Slice 6 (story.md B10 sections 4 to 6).
  j4_seen: [{ kind: 'flicker', ms: 500, id: 'watcher_0' }], // B10: the lit window the figure stood in flickers once
  j5_gap: [{ kind: 'sting' }, { kind: 'cue', name: 'creak' }], // B10: sting, a plank creaks
  j5_planks: [{ kind: 'flicker', ms: 900, id: 'bridge' }], // B10: the lamp on the bridge flickers
  j5_bridge: [
    { kind: 'lightOn', id: 'bridge' }, // B10: the bridge lamps come on; the river goes still (Journey.tsx)
    { kind: 'say', text: 'The river goes still.', afterMs: 1200 }, // B10 (caption DRAFT)
    { kind: 'say', text: 'Paper boats drift against the current. On their prows: D. PELL, S. VARLEY, I. HALLAM.', afterMs: 4600 }, // B10 (DRAFT wording)
  ],
  j5_ledger: [{ kind: 'flicker', ms: 500 }],
  j5_boat: [{ kind: 'sting' }],
  j6_post: [{ kind: 'fogPulse', ms: 6000 }], // B10: the fog tightens
  j6_rest: [{ kind: 'flicker', ms: 500 }],
  j6_hush: [{ kind: 'flicker', ms: 400 }], // B10: the silhouette vanishes, the lantern relights (Hill.tsx)
  // B10: the valley glows, then flickers. The fog parts at the overlook (Journey.tsx Weather).
  j6_view: [
    { kind: 'flare', id: 'festival', ms: 1600 },
    { kind: 'after', afterMs: 1600, fx: [{ kind: 'flicker', ms: 2600, id: 'festival' }] },
  ],
  j7_gate: [{ kind: 'sting' }],
  // Far below, a bell tolls once; the festival lights die house by house (JourneyEvents), and the
  // street lamp past the gate with them.
  j7_lamp: [
    { kind: 'flicker', ms: 1200, id: 'j7_lamp' },
    { kind: 'bell' },
    { kind: 'after', afterMs: 3800, fx: [{ kind: 'flicker', ms: 900, id: 'final_street' }] },
    { kind: 'after', afterMs: 4700, fx: [{ kind: 'lightOut', id: 'final_street' }] },
  ],
  // B10: "the gate closes behind them without a hand on it."
  j7_through: [{ kind: 'cue', name: 'creak' }, { kind: 'after', afterMs: 1100, fx: [{ kind: 'cue', name: 'latch' }] }],
  task4_done: [{ kind: 'sting' }, { kind: 'thunder' }, { kind: 'arrive', afterMs: 3000 }],
  task5_done: [
    { kind: 'openDoor' },
    { kind: 'flicker', ms: 1500 },
    { kind: 'sting' },
    { kind: 'enterHouse', afterMs: 2800 },
  ],
  // The house. DRAFT: reactions are the implementation's choice from the existing effects.
  // B9 Stage 5 (sound and light): the lamp dies, the page scrapes across stone, a single bell far off.
  searched_house: [
    { kind: 'lightOut', id: 'house_lamp' },
    { kind: 'shadow' },
    { kind: 'after', afterMs: 900, fx: [{ kind: 'cue', name: 'pageScrape' }] },
    { kind: 'after', afterMs: 2800, fx: [{ kind: 'bell' }] },
  ],
  // Owner-approved change: the old `end` (the "To be continued" card) is replaced by the
  // Stage 6 opening. The torn page opens in the reader when it is picked up (clue_pick).
  // The end card now follows task7_done, so the old ending can never run here.
  task6_done: [{ kind: 'sting' }, { kind: 'thunder' }, { kind: 'flicker', ms: 1500 }],

  // ---- Stage 6, The Night (story.md B12)
  n_read: [{ kind: 'phone', ms: 12000 }],
  n_answered: [
    { kind: 'phoneStop' },
    { kind: 'voice' },
    { kind: 'say', text: '"\u2592\u2592\u2592\u2592. Come to the door, I\'m cold."' }, // B12; the false name is a smear
    { kind: 'lanternOut' },
    { kind: 'say', text: 'It heard you. Hush.', afterMs: 3600 }, // B14
    { kind: 'setFlag', flag: 'n_phone', afterMs: 3600 },
  ],
  // B12: dead line, flicker, sting (soft). The dead-line hiss is slice 10.
  n_phone: [{ kind: 'phoneStop' }, { kind: 'sound', name: 'hiss' }, { kind: 'flicker', ms: 600 }, { kind: 'sting' }],
  // B12: the house door slams behind the hero (slice 10: once the hero is outside). Thunder.
  n_out: [{ kind: 'thunder' }, { kind: 'exitHouse', afterMs: 1200 }, { kind: 'after', afterMs: 2700, fx: [{ kind: 'sound', name: 'slam' }] }],
  n_win_a: [{ kind: 'flicker', ms: 500 }],
  // B12 Stage 6 sound: the tune hummed once from window C (true version, quiet).
  // B14 table, Ines's window: true and false (the Answer repeats it, wrong).
  n_win_c: [{ kind: 'flicker', ms: 500 }, ...lampSongBoth(900)],
  n_windows: [
    { kind: 'bell' },
    // The street lamps die from the south, one by one, each with a faint exhale (B12).
    { kind: 'lampOut', id: 'post_1', afterMs: 1500 },
    { kind: 'lampOut', id: 'post_2', afterMs: 3300 },
    { kind: 'lampOut', id: 'post_3', afterMs: 5100 },
    { kind: 'spawnWalker' },
    // B12 Stage 6: the seated silhouettes in the dark windows appear one by one during the night.
    ...NIGHT_SITTER_MS.map((afterMs): Fx => ({ kind: 'after', afterMs, fx: [{ kind: 'nightSitter' }] })),
  ],
  // B12: the snuffer scrapes, then the small exhale as lamp A dies.
  n_lamp_a_out: [
    { kind: 'sound', name: 'scrape' },
    { kind: 'lightOut', id: 'lit_house_a' },
    { kind: 'after', afterMs: 450, fx: [{ kind: 'snuff' }] },
  ],
  n_survive: [
    { kind: 'thunder' },
    { kind: 'flicker', ms: 1200 },
    { kind: 'windowFlash', ms: 1500 }, // B12: every dark window lights to show a seated Quiet One, then goes dark
    { kind: 'sound', name: 'wellWake' }, // B12: the bell woke the well; it hums louder
    { kind: 'say', text: 'Across the square, a bolt draws back.', afterMs: 1500 }, // DRAFT (B12: the green door's bolt)
    { kind: 'after', afterMs: 1500, fx: [{ kind: 'sound', name: 'bolt' }] },
  ],
  // Stage 7 starts here: the green door swings open and light spills out (B12 transition).
  task7_done: [
    { kind: 'sting' },
    { kind: 'after', afterMs: 3000, fx: [{ kind: 'openDoor', id: 'lit_house_c' }] },
    { kind: 'say', text: 'The green door stands open.', afterMs: 4200 }, // DRAFT
  ],

  // ---- Stage 7, The Investigation (story.md B12)
  s_register: [{ kind: 'bell' }],
  s_slate: [{ kind: 'flicker', ms: 500 }, { kind: 'sound', name: 'scratch' }], // B12: a slate being scratched
  s_desk: [{ kind: 'flicker', ms: 500 }],
  r_ledger: [{ kind: 'sting' }, { kind: 'flicker', ms: 900 }], // the window glass cracks across
  r_box: [{ kind: 'flicker', ms: 600 }],
  r_portrait: [{ kind: 'flicker', ms: 600 }],
  c_box: [{ kind: 'flicker', ms: 500 }], // the tune itself plays on every opening (hallam_box fx)
  c_drawing: [{ kind: 'flicker', ms: 500 }],
  c_ines: [{ kind: 'flicker', ms: 400 }], // her lamp flares
  // B12: bell + sitters. Two more seated Quiet Ones per house, in any order of the houses (2, 4, 6).
  i_school: [{ kind: 'bell' }, { kind: 'sitters', add: 2 }],
  i_reeve: [{ kind: 'bell' }, { kind: 'sitters', add: 2 }],
  i_hallam: [{ kind: 'bell' }, { kind: 'sitters', add: 2 }],
  i_stone: [
    { kind: 'thunder' },
    { kind: 'sting' },
    { kind: 'sound', name: 'grind' },
    { kind: 'say', text: 'The stone grinds aside. A stair goes down. Far below, a child is counting.', afterMs: 600 }, // B12
    { kind: 'after', afterMs: 1800, fx: [{ kind: 'sound', name: 'count' }] }, // B12: far below, a child counting
  ],
  // Stage 8 follows (slice 4): the end card moved on to task9_done.
  task8_done: [{ kind: 'flicker', ms: 800 }],

  // ---- Stage 8, The Underground (story.md B12)
  u_descend: [{ kind: 'flicker', ms: 600 }, { kind: 'say', text: 'Above you, the hearth stone grinds shut.' }], // B12: no way back
  u_daybook: [{ kind: 'flicker', ms: 500 }],
  u_ckey: [{ kind: 'sting' }],
  u_jars: [{ kind: 'flicker', ms: 600 }],
  u_cellar: [{ kind: 'bell' }], // the lit jars flare; the door to the next room opens
  u_memory: [{ kind: 'phoneStop' }, { kind: 'thunder' }, { kind: 'say', text: 'Behind the wardrobe, the room is only brick.' }], // B12: the replica dissolves
  u_gallery: [{ kind: 'flicker', ms: 900 }, { kind: 'say', text: 'Behind you, the Quiet Ones turn back to the wall together.' }], // B12
  u_count: [{ kind: 'sound', name: 'count' }, { kind: 'say', text: '"...forty-one. Forty-two..."' }], // B12: the counting is close
  u_bells: [{ kind: 'bell' }, { kind: 'thunder' }, { kind: 'sound', name: 'water' }, { kind: 'say', text: 'The sluice door unseals. Water rushes.' }], // B12
  u_lid: [{ kind: 'flicker', ms: 500 }],
  u_shoe: [{ kind: 'say', text: 'The counting stops.' }], // B12
  u_truth: [{ kind: 'sting' }],
  u_door: [
    { kind: 'thunder' },
    { kind: 'lightOut', id: 'way_jars' }, // B12: the last jars go out, only the hero's lamp remains (Way.tsx)
    { kind: 'say', text: 'The iron door opens. Beyond it, rain falls in a column.' }, // B12
  ],
  // Stage 9 follows (slice 5): the hero steps into the well chamber (B12 transition).
  task9_done: [{ kind: 'enterScene', scene: 'hollow', afterMs: 4500 }],

  // ---- Stage 9, The Hollow (story.md B12, B13, B15). Caption wordings marked DRAFT are listed in story.md B21.
  f_enter: [
    { kind: 'thunder' },
    { kind: 'say', text: 'Behind you, the iron door closes.' }, // DRAFT (B12 reaction as a caption)
    { kind: 'talk', afterMs: 2200 },
  ],
  f_oriel: [{ kind: 'flicker', ms: 400 }], // B12: her lamp flares (Hollow.tsx brightens it)
  f_voices: [
    { kind: 'lightOut', id: 'chorus_voices' }, // B12: the Chorus falls quiet in a ripple from near to far
    { kind: 'say', text: 'The Chorus falls quiet, from the nearest to the farthest.' }, // DRAFT (B12 reaction as a caption)
    { kind: 'after', afterMs: 3400, fx: [{ kind: 'tam' }, { kind: 'say', text: TAM_ASKS }] }, // B12, B15
  ],
  // Ending A, the truth (B13, B15). The hero speaks as themselves.
  ending_truth: [
    { kind: 'say', text: '"No one came for you, Tam. They chose the oil."' },
    { kind: 'say', text: '"I\u2019m sorry it took so long. You can stop calling."', afterMs: 3400 },
    { kind: 'after', afterMs: 6800, fx: [{ kind: 'say', text: 'The voices fall silent, in the order they were taken.' }] }, // DRAFT (B13 narration)
    { kind: 'after', afterMs: 10200, fx: [{ kind: 'tam' }, { kind: 'say', text: '"...Is that all?"' }] },
    { kind: 'say', text: '"I thought it would be longer."', afterMs: 13600 },
    { kind: 'say', text: '"Thank you."', afterMs: 17000 },
    { kind: 'after', afterMs: 20400, fx: [{ kind: 'lightOut', id: 'oriel_lamp' }, { kind: 'snuff' }, { kind: 'say', text: 'Oriel closes her eyes. "Is that all it ever was?"' }] }, // B13 ("Oriel closes her eyes" as caption: DRAFT)
    // Slice 10 (B13): what the Answer held is released. Ines wakes, and Dorrit if she was saved:
    // their jars flare and burn steady (visual only; B13 gives no words for it).
    { kind: 'after', afterMs: 23800, fx: [{ kind: 'mark', id: 'wake' }] },
    // B13: Silas's name and voice come back for one breath (B15 line, verbatim).
    { kind: 'after', afterMs: 25800, fx: [{ kind: 'voice' }, { kind: 'say', text: SILAS_LINE }] },
    // B13: the Quiet Ones lie down. Marta hears her name, sets down the snuffer and lies down.
    { kind: 'after', afterMs: 28800, fx: [{ kind: 'lightOut', id: 'chorus' }, { kind: 'mark', id: 'marta_rest' }] },
    // B13: the lid closes of itself; dawn, the rain stops (the column of rain ends).
    { kind: 'after', afterMs: 31600, fx: [{ kind: 'mark', id: 'dawn' }, { kind: 'bell' }] },
    { kind: 'setFlag', flag: 'f_choice' },
  ],
  // Ending B, the Keeper (B13). The old lie: an answer in the old sense.
  ending_lie: [
    { kind: 'say', text: '"I\u2019m here."' },
    { kind: 'after', afterMs: 3400, fx: [{ kind: 'voice' }, { kind: 'say', text: 'The Chorus quiets.' }] }, // B13
    { kind: 'after', afterMs: 6800, fx: [{ kind: 'say', text: 'Oriel smiles, and is still.' }] }, // DRAFT (B13: "Oriel smiles and dies")
    // Slice 10 (B13): the claimed lamps burn on (the hero's voice pays now), and Marta, held by
    // that voice, walks to the front of the ring at the pit. Visual only.
    { kind: 'after', afterMs: 7600, fx: [{ kind: 'mark', id: 'keep' }, { kind: 'mark', id: 'marta_front' }] },
    { kind: 'after', afterMs: 10200, fx: [{ kind: 'bell' }] },
    { kind: 'setFlag', flag: 'f_choice' },
  ],
  // Ending C, the road (B13). Narration only: no migration system (owner decision 4).
  ending_leave: [
    { kind: 'say', text: 'You turn away, and answer no one.' }, // DRAFT
    { kind: 'after', afterMs: 3400, fx: [{ kind: 'say', text: 'Behind you, Oriel\u2019s voice fails.' }] }, // DRAFT (B13)
    { kind: 'after', afterMs: 6800, fx: [{ kind: 'lightOut', id: 'jar_ines' }, { kind: 'snuff' }, { kind: 'say', text: 'The lamps go out one by one.' }] }, // B13
    // Dorrit's jar is only there if she was saved: no snuff for a jar that does not exist (slice 10).
    { kind: 'after', afterMs: 8300, fx: [{ kind: 'ifFlag', flag: 'dorrit_saved', fx: [{ kind: 'lightOut', id: 'jar_dorrit' }, { kind: 'snuff' }] }] },
    { kind: 'after', afterMs: 9800, fx: [{ kind: 'lightOut', id: 'oriel_lamp' }, { kind: 'snuff' }] },
    { kind: 'after', afterMs: 11400, fx: [{ kind: 'tam' }, { kind: 'say', text: TAM_ASKS }] }, // B13: very faintly, a child asks
    { kind: 'setFlag', flag: 'f_choice' },
  ],
  f_choice: [{ kind: 'flicker', ms: 1200 }], // DRAFT: the lamps gutter once before the epilogue
  task10_done: [{ kind: 'ending' }],
}

/** B10 Section 5: "Each knock is answered, once, from under the water." The Answer repeating (R1). */
const UNDER_KNOCK: Fx = { kind: 'after', afterMs: 1100, fx: [{ kind: 'underKnock' }] }

/** Which of the six toll-hut planks ring true (B10: three of six). DRAFT choice. */
export const SOUND_PLANKS: readonly number[] = [2, 4, 5]

/** Where a soft fail returns the hero (B14). */
export type SoftFailPoint = 'street' | 'stair' | 'gallery' | 'chamber'

/** Safe points in the village and in the Keeper's Way. */
export const SAFE_POINTS: Record<SoftFailPoint, { scene: SceneId; x: number; z: number; yaw: number }> = {
  street: { scene: 'village', x: 0, z: -21.5, yaw: Math.PI }, // the Keeper's House door
  stair: { scene: 'way', x: 0, z: 22.5, yaw: 0 }, // the foot of the stair (B12: answering sends you back here)
  gallery: { scene: 'way', x: 0, z: -2.2, yaw: 0 }, // the start of the corridor ("walks you in circles")
  chamber: { scene: 'hollow', x: 0, z: 9.2, yaw: 0 }, // B12: "returned to the chamber door"
}

/** The bells in the Bell Gallery (B12 8.4) and the true tune (B14: E E G E D C, ending home). */
export const BELLS = {
  notes: ['C', 'D', 'E', 'F', 'G', 'B'] as const,
  freq: { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, B: 987.77 } as Record<string, number>,
  answer: ['E', 'E', 'G', 'E', 'D', 'C'] as const,
}

export function checkTune(seq: readonly string[]): boolean {
  return seq.length === BELLS.answer.length && seq.every((n, i) => n === BELLS.answer[i])
}

/** A wrong tune (B12): every jar goes out for a moment, and the Quiet Ones shift. */
export const BELLS_WRONG: Fx[] = [
  { kind: 'flicker', ms: 6000 },
  { kind: 'say', text: 'The jars go out. Behind you, in the corridor, something shifts.' }, // DRAFT
  { kind: 'after', afterMs: 900, fx: [{ kind: 'sound', name: 'shift' }] }, // B12 8.4: the Quiet Ones heard shifting (slice 10)
]

/** Shown when the hearth stone is turned in the wrong order (B12: the stone shudders and the lamp dies for 6 s). */
export const STONE_WRONG: Fx[] = [
  { kind: 'sound', name: 'grind' },
  { kind: 'lanternDie', ms: 6000 },
  { kind: 'say', text: 'The stone shudders, and stops.' }, // DRAFT
]

/**
 * Stage 8.2 (B12): mother's voice (false) calls the false name from the corridor while the hero
 * is in the memory room. Being called costs nothing; only answering the telephone does (B14).
 * B14 table: the Lamp Song is heard here both ways, true then false (lampSongBoth).
 */
export const MEMORY_CALL: Fx[] = [
  { kind: 'voice' },
  { kind: 'say', text: `"${SMEAR}. Come to bed, come to bed."` }, // DRAFT arrangement of B12's line with the smear
  ...lampSongBoth(4200),
]

/** Stage 8.4 (B12): from behind the sluice door, a woman's voice hums the tune, wrong. Repeats while the hero is there. */
export const BELL_HUM: Fx[] = [
  { kind: 'sound', name: 'humFalse' },
  { kind: 'say', text: 'Behind the door, a woman hums the tune. The last note is wrong.' }, // DRAFT (B12 8.4 as a caption)
]
/** Seconds between the hums at the sluice door. DRAFT. */
export const BELL_HUM_EVERY_S = 18

/** The hearth puzzle (B12): three names, in the order Oriel claimed them (Dorrit's register). */
export const STONE = {
  /** Shown to the player, in this order (not the answer's order). */
  names: ['Hallam', 'Pell', 'Varley'] as const,
  answer: ['Pell', 'Varley', 'Hallam'] as const,
}

export function checkStone(order: readonly string[]): boolean {
  return order.length === STONE.answer.length && order.every((n, i) => n === STONE.answer[i])
}

// ----------------------------------------------------------------- items

export interface ItemDef {
  id: string
  name: string
  description: string
  /** A document (src/core/documents.ts) the item can be read as, from the belongings. */
  doc?: string
}

export const ITEMS: Record<string, ItemDef> = {
  letter: {
    id: 'letter',
    name: 'Suspicious letter',
    description: 'An old letter, found in the old trunk.', // DRAFT
  },
  map: {
    id: 'map',
    name: 'Old map',
    description: 'A worn, yellowed map, found in the old trunk.', // DRAFT
  },
  key: {
    id: 'key',
    name: 'Rusty key',
    description: "A rusty key on a wet string. The tag reads: KEEPER'S HOUSE.", // story.md B17
  },
  // Journey items (story.md B10, B17).
  matches: { id: 'matches', name: 'Matches', description: "A box of matches from the chandler's step." },
  hoodlamp: { id: 'hoodlamp', name: 'Hooded lamp', description: 'An old tin lamp with a hood that can close over the flame.' },
  photo: { id: 'photo', name: 'Photograph', description: 'Two women and a baby beside a well.', doc: 'photo_back' },
  planks: { id: 'planks', name: 'Planks', description: 'Sound planks from the toll hut. They ring true when knocked.' }, // DRAFT description
  // Stage 8 (story.md B17).
  ckey: { id: 'ckey', name: 'Iron key', description: "A heavy iron key from the Keeper's cellar. It is cold." },
  shoe: { id: 'shoe', name: 'Small shoe', description: "A small laced leather shoe. A child's." },
  clue: {
    id: 'clue',
    name: 'Torn page', // DRAFT
    description: 'A torn page. Most of the writing is gone.', // DRAFT
    doc: 'torn_page',
  },
}

/**
 * The letter: one page, no back. The owner supplied this text in the Revision 5 request
 * (story.md B15, "The letter, one page"). It is word for word.
 */
export const LETTER = {
  lines: [
    'It has been twelve years. I am sorry to write to you like this.',
    '',
    'Please come to our village. There is something you need to know about your grandmother.',
    '',
    'I know you may have many questions. You will find the answers here.',
    '',
    'When you come, follow the lights along the road. They will show you the way.',
    '',
    'Please come before it gets too late.',
    '',
    'I will be waiting.',
  ],
}

// --------------------------------------------------------- interactables

export interface InteractDef {
  id: string
  scene: SceneId
  label: string
  text?: string
  setFlag?: string
  give?: string
  consume?: string
  /** Needs this item to work. */
  requires?: { item: string; refusal: string }
  /** Prompt is hidden once this flag is set. */
  hiddenWhen?: string
  /** Only available after this flag is set. */
  shownWhen?: string
  /** Panel opened right after a successful pickup (or use: 'combo' the hearth stone, 'bells' the bell gallery). */
  opens?: 'letter' | 'map' | 'combo' | 'bells' | 'talk' | 'choice'
  /** A document (src/core/documents.ts) opened in the reader after a successful interaction. */
  doc?: string
  /** Effects run on every successful use (not only the first), e.g. ringing a bell. */
  fx?: Fx[]
  /** Chosen on a panel (the choice at the pit), never targeted in the world, so it has no position. */
  panel?: true
}

export const INTERACTABLES: InteractDef[] = [
  {
    id: 'wardrobe',
    scene: 'room',
    label: 'Search the wardrobe',
    setFlag: 'searched_wardrobe',
    hiddenWhen: 'searched_wardrobe',
  },
  {
    id: 'desk',
    scene: 'room',
    label: 'Search the desk',
    setFlag: 'searched_desk',
    hiddenWhen: 'searched_desk',
  },
  {
    id: 'shelf',
    scene: 'room',
    label: 'Search the shelf',
    setFlag: 'searched_shelf',
    hiddenWhen: 'searched_shelf',
  },
  {
    id: 'trunk',
    scene: 'room',
    label: 'Open the old trunk',
    setFlag: 'trunk_open',
    hiddenWhen: 'trunk_open',
  },
  {
    id: 'letter_pick',
    scene: 'room',
    label: 'Pick up the letter',
    setFlag: 'found_letter',
    give: 'letter',
    shownWhen: 'trunk_open',
    hiddenWhen: 'found_letter',
    opens: 'letter',
  },
  {
    id: 'old_map',
    scene: 'room',
    label: 'Take the old map from the trunk', // DRAFT wording (the map lies in the trunk beside the letter)
    text: 'Old map added (press M)', // DRAFT (owner request: the pickup caption names the key; the default was "Old map added")
    setFlag: 'found_map',
    give: 'map',
    // Owner request: the letter is taken first, then the map beneath it.
    shownWhen: 'found_letter',
    hiddenWhen: 'found_map',
    opens: 'map',
  },
  {
    id: 'key_spot',
    scene: 'village',
    label: 'Pick up the rusty key', // DRAFT
    // B11 proposed text, word for word: the pickup shows it instead of "Rusty key added".
    text: "A rusty key on a string. The tag reads: KEEPER'S HOUSE. The string is wet.",
    setFlag: 'has_key',
    give: 'key',
    hiddenWhen: 'has_key',
  },
  {
    id: 'house_door',
    scene: 'village',
    label: 'Unlock the main door',
    text: 'The lock gives way.',
    setFlag: 'door_unlocked',
    consume: 'key',
    requires: { item: 'key', refusal: 'It is locked.' },
    hiddenWhen: 'door_unlocked',
  },
  // Stage 5, the house. All labels and texts are DRAFT.
  {
    id: 'house_cabinet',
    scene: 'house',
    label: 'Search the cabinet', // DRAFT
    text: 'Plates, every one split down the middle. Nothing fell. They cracked all at once.', // story.md B9 (shortened for a caption)
    setFlag: 'h_cabinet',
    hiddenWhen: 'h_cabinet',
  },
  {
    id: 'house_table',
    scene: 'house',
    label: 'Search the table', // DRAFT
    text: 'Two chairs. One cup, still full. It is warm.', // story.md B9
    setFlag: 'h_table',
    hiddenWhen: 'h_table',
  },
  {
    id: 'house_hearth',
    scene: 'house',
    label: 'Search the hearth', // DRAFT
    text: 'The ashes are cold. The stones behind them are warm, and the floor is scraped in a curve.', // story.md B9
    setFlag: 'h_hearth',
    hiddenWhen: 'h_hearth',
  },
  {
    id: 'clue_pick',
    scene: 'house',
    label: 'Pick up the torn page', // DRAFT
    setFlag: 'found_clue',
    give: 'clue',
    doc: 'torn_page', // opens in the reader; closing it sets n_read (Stage 6)
    shownWhen: 'searched_house',
    hiddenWhen: 'found_clue',
  },

  // ---- Stage 6, The Night (story.md B12)
  {
    id: 'h_phone',
    scene: 'house',
    label: 'Answer the telephone', // B12, B14: the word "Answer" is always on the prompt
    setFlag: 'n_answered',
    shownWhen: 'n_read',
    hiddenWhen: 'n_phone',
  },
  {
    id: 'house_exit',
    scene: 'house',
    label: 'Leave the house',
    setFlag: 'n_out',
    shownWhen: 'n_phone',
    hiddenWhen: 'n_out',
  },
  {
    id: 'n_win_a',
    scene: 'village',
    label: 'Look in the window',
    text: 'A card on the door: D. PELL. She is breathing. The glass fogs and clears.', // B15
    setFlag: 'n_win_a',
    shownWhen: 'n_out',
    hiddenWhen: 'n_win_a',
  },
  {
    id: 'n_win_c',
    scene: 'village',
    label: 'Look in the window',
    text: 'A card on the door: I. HALLAM. Her hand moves toward the lamp, and stops.', // B15
    setFlag: 'n_win_c',
    shownWhen: 'n_out',
    hiddenWhen: 'n_win_c',
  },
  {
    // Repeatable: a soft fail restarts the round, so the bell must always be ringable.
    id: 'well_bell',
    scene: 'village',
    label: 'Ring the well bell',
    text: 'The bell rings out over the square.', // DRAFT
    fx: [{ kind: 'bell' }, { kind: 'decoy', x: 0, z: 1 }, { kind: 'sound', name: 'wellWake' }], // B12: the bell wakes the well
    shownWhen: 'n_windows',
    hiddenWhen: 'n_survive',
  },

  // ---- Stage 7, The Investigation (story.md B12). Doors from the village, after the night.
  {
    id: 'school_door',
    scene: 'village',
    label: 'Go into the Schoolhouse',
    fx: [{ kind: 'enterScene', scene: 'school', afterMs: 0 }],
    shownWhen: 'n_survive',
  },
  {
    id: 'reeve_door',
    scene: 'village',
    label: "Go into the Reeve's house",
    fx: [{ kind: 'enterScene', scene: 'reeve', afterMs: 0 }],
    shownWhen: 'n_survive',
  },
  {
    id: 'hallam_door',
    scene: 'village',
    label: 'Go in through the green door',
    fx: [{ kind: 'enterScene', scene: 'hallam', afterMs: 0 }],
    shownWhen: 'n_survive',
  },
  {
    id: 'keeper_door',
    scene: 'village',
    label: "Go into the Keeper's House",
    fx: [{ kind: 'enterScene', scene: 'house', afterMs: 0 }],
    shownWhen: 'n_survive',
    hiddenWhen: 'i_stone',
  },
  {
    // B12: if the hero examines the well, it calls the false name once. No "Answer" prompt: nothing is lost.
    id: 'well_look',
    scene: 'village',
    label: 'Look into the well',
    text: 'From far below, a voice calls a name. It is not yours.', // DRAFT (B12)
    fx: [{ kind: 'voice' }],
    shownWhen: 'n_survive',
  },
  // Ways back out of each house, to the street in front of its door.
  {
    id: 'school_exit',
    scene: 'school',
    label: 'Go back outside',
    fx: [{ kind: 'enterScene', scene: 'village', afterMs: 0, spawn: { x: -5.6, z: 12, yaw: -Math.PI / 2 } }],
  },
  {
    id: 'reeve_exit',
    scene: 'reeve',
    label: 'Go back outside',
    fx: [{ kind: 'enterScene', scene: 'village', afterMs: 0, spawn: { x: -5.6, z: -2, yaw: -Math.PI / 2 } }],
  },
  {
    id: 'hallam_exit',
    scene: 'hallam',
    label: 'Go back outside',
    fx: [{ kind: 'enterScene', scene: 'village', afterMs: 0, spawn: { x: 5.6, z: -16, yaw: Math.PI / 2 } }],
  },
  {
    id: 'keeper_exit',
    scene: 'house',
    label: 'Go back outside',
    fx: [{ kind: 'enterScene', scene: 'village', afterMs: 0, spawn: { x: 0, z: -21.5, yaw: Math.PI } }],
    shownWhen: 'n_survive',
    hiddenWhen: 'i_stone',
  },
  // The Schoolhouse (house A): Dorrit Pell's room.
  {
    id: 'school_slate',
    scene: 'school',
    label: 'Read the slate',
    setFlag: 's_slate',
    doc: 'rhyme',
  },
  {
    id: 'school_register',
    scene: 'school',
    label: 'Read the register',
    setFlag: 's_register',
    doc: 'register',
  },
  {
    id: 'school_desk',
    scene: 'school',
    label: 'Open the attendance book',
    text: '31 October 2002. A list of children, and one line: all present, none answered.', // B12
    setFlag: 's_desk',
  },
  // The Reeve's house (house B): Silas Varley's study.
  {
    id: 'reeve_ledger',
    scene: 'reeve',
    label: 'Read the ledger',
    setFlag: 'r_ledger',
    doc: 'ledger',
  },
  {
    id: 'reeve_box',
    scene: 'reeve',
    label: 'Open the Lot box',
    setFlag: 'r_box',
    doc: 'lot_box',
  },
  {
    id: 'reeve_portrait',
    scene: 'reeve',
    label: 'Look at the portraits',
    text: 'Josiah Varley. Beside him, a photograph: Marta Varley, Lamplighter of Hollowdene, 1999.', // B12
    setFlag: 'r_portrait',
  },
  // The house with the green door (house C): the Hallams.
  {
    id: 'hallam_box',
    scene: 'hallam',
    label: 'Open the music box',
    text: 'It plays a tune you know. You hum along without choosing to.', // B12
    setFlag: 'c_box',
    fx: [{ kind: 'tune' }],
  },
  {
    id: 'hallam_drawing',
    scene: 'hallam',
    label: 'Open the sketchbook',
    setFlag: 'c_drawing',
    doc: 'sketchbook',
  },
  {
    id: 'hallam_ines',
    scene: 'hallam',
    label: 'Take her hand',
    text: 'It is warm. Her lips move: "little". The lamp flares. Nothing more.', // B12
    setFlag: 'c_ines',
  },
  // The Keeper's House again: the hearth stone (B12 hearth puzzle).
  {
    id: 'house_stone',
    scene: 'house',
    label: 'Turn the hearth stone',
    opens: 'combo',
    shownWhen: 'n_survive',
    hiddenWhen: 'i_stone',
  },
  {
    id: 'house_stair',
    scene: 'house',
    label: 'Go down the stair',
    fx: [{ kind: 'enterScene', scene: 'way', afterMs: 0 }],
    shownWhen: 'i_stone',
  },

  // ---- Stage 8, The Underground (story.md B12). The Keeper's Way, one long scene going north.
  // 8.1 The cellar
  {
    id: 'u_daybook',
    scene: 'way',
    label: "Read the Keeper's Daybook",
    setFlag: 'u_daybook',
    doc: 'daybook',
  },
  {
    id: 'u_ckey',
    scene: 'way',
    label: 'Take the iron key',
    setFlag: 'u_ckey',
    give: 'ckey',
    hiddenWhen: 'u_ckey',
  },
  {
    id: 'u_jars',
    scene: 'way',
    label: 'Look at the lamp jars',
    text: 'Lamp jars, each with a name on a tag. Nearly all are dead. I. HALLAM still burns.', // B12 (DRAFT wording)
    setFlag: 'u_jars',
  },
  {
    id: 'u_tallies',
    scene: 'way',
    label: 'Look at the wall',
    text: 'Chalk tallies, thousands of them. Twelve years of nights.', // B12 (4,380 tallies)
  },
  // 8.2 The memory room: a replica of the hero's bedroom. The telephone is the harsher case (B14).
  {
    id: 'u_phone',
    scene: 'way',
    label: 'Answer the telephone',
    fx: [
      { kind: 'phoneStop' },
      { kind: 'voice' },
      { kind: 'say', text: '"Come to bed, \u2592\u2592\u2592\u2592. Come to bed."' }, // B12; the false name is a smear
      { kind: 'softFail', at: 'stair' },
    ],
    shownWhen: 'u_cellar',
    hiddenWhen: 'u_memory',
  },
  {
    // B12 8.2: a second picture on the wall. Repeatable; it sets no flag and gates nothing.
    id: 'u_photo',
    scene: 'way',
    label: 'Look at the photograph', // DRAFT label
    text: 'The green-door photograph. The faces are clear now. Where the baby should be, it is your face.', // B12 (DRAFT wording)
    shownWhen: 'u_cellar',
  },
  {
    id: 'u_wardrobe',
    scene: 'way',
    label: 'Go through the wardrobe',
    setFlag: 'u_memory',
    shownWhen: 'u_cellar',
    hiddenWhen: 'u_memory',
  },
  // 8.4 The Bell Gallery
  {
    id: 'u_sluice',
    scene: 'way',
    label: 'Strike the bells',
    text: 'A hand-lettered card: "Say it as it was said."', // B12
    opens: 'bells',
    shownWhen: 'u_gallery',
    hiddenWhen: 'u_bells',
  },
  // 8.5 The black water
  {
    id: 'u_lid',
    scene: 'way',
    label: 'Read the words on the shaft wall',
    setFlag: 'u_lid',
    doc: 'lid',
  },
  {
    id: 'u_shoe',
    scene: 'way',
    label: 'Pick up the small shoe',
    setFlag: 'u_shoe',
    give: 'shoe',
    hiddenWhen: 'u_shoe',
  },
  // 8.6 The last door
  {
    id: 'u_irondoor',
    scene: 'way',
    label: 'Unlock the iron door',
    setFlag: 'u_door',
    requires: { item: 'ckey', refusal: 'It is locked. The lock is iron, and cold.' }, // DRAFT refusal
    shownWhen: 'u_truth',
    hiddenWhen: 'u_door',
  },

  // ---- Stage 9, The Hollow (story.md B12). The well chamber.
  // Oriel speaks from her chair across the chamber. If the hero steps away from the dialogue (Esc),
  // the chain across the lane offers it again; the lane only opens once she has finished.
  {
    id: 'f_listen',
    scene: 'hollow',
    label: 'Listen to the Keeper', // DRAFT label
    opens: 'talk',
    shownWhen: 'f_enter',
    hiddenWhen: 'f_oriel',
  },
  // The Chorus calls in borrowed voices. "Answer" is the only word on these prompts (B3, B14):
  // pressing one is answering a borrowed voice, an immediate soft fail. It is never a strike.
  ...VOICES.map(
    (v, i): InteractDef => ({
      id: `f_answer_${i + 1}`,
      scene: 'hollow',
      label: 'Answer',
      fx: [{ kind: 'voice' }, { kind: 'say', text: v.line }, { kind: 'softFail', at: 'chamber' }],
      shownWhen: 'f_oriel',
      hiddenWhen: 'f_voices',
    }),
  ),
  // At the pit: speak to the boy. The three things the hero can say are chosen on a panel.
  {
    id: 'f_pit',
    scene: 'hollow',
    label: 'Speak to the boy',
    opens: 'choice',
    shownWhen: 'f_voices',
    hiddenWhen: 'f_choice',
  },
  // None of the three is a reply to a borrowed voice. They are things said to Tam (B12).
  {
    id: 'end_truth',
    scene: 'hollow',
    label: 'Tell him the truth.',
    setFlag: 'ending_truth',
    shownWhen: 'u_truth', // B12: needs u_shoe and u_lid (u_truth is both)
    hiddenWhen: 'f_choice',
    panel: true,
  },
  {
    id: 'end_lie',
    scene: 'hollow',
    label: 'Tell him you are here.',
    setFlag: 'ending_lie',
    hiddenWhen: 'f_choice',
    panel: true,
  },
  {
    id: 'end_leave',
    scene: 'hollow',
    label: 'Turn away.',
    setFlag: 'ending_leave',
    hiddenWhen: 'f_choice',
    panel: true,
  },

  // ---- The journey (story.md B10). Labels follow B10's "What the player does".
  // Section 1, leaving home
  {
    id: 'j1_door',
    scene: 'journey',
    label: 'Shut the garden gate',
    text: 'The latch drops. Behind you the windows go dark.', // DRAFT (B10 reaction as a caption)
    setFlag: 'j1_door',
    hiddenWhen: 'j1_door',
  },
  {
    id: 'j1_prints',
    scene: 'journey',
    label: 'Look at the small footprints',
    text: 'Small. Bare. They start at the lamp I lit, go to the door, come back to the lamp, and stop. The rain has not touched them.', // B10, word for word
    setFlag: 'j1_prints',
    hiddenWhen: 'j1_prints',
  },
  // Section 2, Tallow Green
  {
    id: 'j2_board',
    scene: 'journey',
    label: 'Read the notice board',
    setFlag: 'j2_board',
    doc: 'board',
  },
  {
    id: 'j2_matches',
    scene: 'journey',
    label: 'Take the matches',
    setFlag: 'j2_matches',
    give: 'matches',
    hiddenWhen: 'j2_matches',
  },
  {
    id: 'j2_chime',
    scene: 'journey',
    label: 'Listen to the wind chime',
    text: 'Gran used to hum this. She never said what it was.', // B10
    setFlag: 'j2_chime',
    hiddenWhen: 'j2_chime',
  },
  {
    id: 'j2_man',
    scene: 'journey',
    label: 'Speak to the old man',
    text: "Don't answer if you're called after the last lamp. And keep quiet on the hill.", // B10
    setFlag: 'j2_man',
    hiddenWhen: 'j2_man',
  },
  {
    id: 'j2_shrine',
    scene: 'journey',
    label: 'Look at the shrine',
    text: 'One lamp jar. Very faintly, a voice calls a name. It is not yours.', // B10
    setFlag: 'j2_lane',
    hiddenWhen: 'j2_lane',
  },
  // Section 3, the forest road
  {
    id: 'j3_lamp',
    scene: 'journey',
    label: 'Take the hooded lamp',
    setFlag: 'j3_lamp',
    give: 'hoodlamp',
    hiddenWhen: 'j3_lamp',
  },
  {
    id: 'j3_tree',
    scene: 'journey',
    label: 'Knock on the hollow tree',
    text: 'The knock comes back. From every side.', // DRAFT (B10 event as a caption)
    setFlag: 'j3_knock',
    hiddenWhen: 'j3_knock',
  },
  {
    id: 'j3_hollow',
    scene: 'journey',
    label: 'Search the hollow',
    setFlag: 'j3_slate',
    doc: 'slate',
    shownWhen: 'j3_knock',
    hiddenWhen: 'j3_slate',
  },
  // Section 4, Dunmere
  {
    id: 'j4_window',
    scene: 'journey',
    label: 'Read the note on the wall', // DRAFT (owner: the note lies on the garden wall, not in a window; was "in the window")
    setFlag: 'j4_note',
    doc: 'wynne_note',
  },
  {
    id: 'j4_photo',
    scene: 'journey',
    label: 'Take the photograph',
    setFlag: 'j4_photo',
    give: 'photo',
    doc: 'photo_back',
    shownWhen: 'j4_note',
    hiddenWhen: 'j4_photo',
  },
  {
    id: 'j4_listen',
    scene: 'journey',
    label: 'Listen at the window',
    text: 'A woman hums a tune you know, with the last note wrong. She does not turn.', // B10
    setFlag: 'j4_hum',
    hiddenWhen: 'j4_hum',
  },
  // Section 5, Aske Bridge (slice 6). The gap is a blocker on the deck until the planks are laid.
  {
    id: 'j5_gap',
    scene: 'journey',
    label: 'Examine the gap',
    text: 'Three planks are missing from the middle. The water below is black and still.', // B10 (DRAFT wording)
    setFlag: 'j5_gap',
    hiddenWhen: 'j5_gap',
  },
  {
    id: 'j5_lay',
    scene: 'journey',
    label: 'Lay the planks across the gap',
    text: 'The three planks fit. The bridge holds.', // DRAFT
    setFlag: 'j5_bridge',
    requires: { item: 'planks', refusal: 'You have nothing to cross it with.' }, // DRAFT refusal
    consume: 'planks',
    shownWhen: 'j5_planks',
    hiddenWhen: 'j5_bridge',
  },
  // Six planks in the toll hut. Knocking is the test (B10): three ring true and are taken,
  // three are rotten and crumble. Which three are sound is the implementation's choice (DRAFT).
  ...[1, 2, 3, 4, 5, 6].map((n): InteractDef => {
    const sound = SOUND_PLANKS.indexOf(n)
    return sound >= 0
      ? {
          id: `j5_plank_${n}`,
          scene: 'journey',
          label: 'Knock on the plank',
          text: 'It rings true. You take it.', // DRAFT (B10)
          setFlag: `j5_pt${sound + 1}`,
          give: 'planks',
          hiddenWhen: `j5_pt${sound + 1}`,
          fx: [{ kind: 'ring' }, UNDER_KNOCK], // B10: each knock is answered, once, from under the water
        }
      : {
          id: `j5_plank_${n}`,
          scene: 'journey',
          label: 'Knock on the plank',
          text: 'A dull thud. It crumbles.', // DRAFT (B10)
          setFlag: `j5_rot${n}`,
          hiddenWhen: `j5_rot${n}`,
          fx: [{ kind: 'thud' }, UNDER_KNOCK],
        }
  }),
  {
    id: 'j5_ledger',
    scene: 'journey',
    label: 'Read the toll ledger',
    setFlag: 'j5_ledger',
    doc: 'toll_ledger',
  },
  {
    id: 'j5_boat',
    scene: 'journey',
    label: 'Pick up the paper boat',
    text: 'A paper lamp-boat, drifted against the bank. There is no name on its prow.', // DRAFT (B10: the blank boat)
    setFlag: 'j5_boat',
    hiddenWhen: 'j5_boat',
  },
  // Section 6, Hollow Rise (slice 6). The bell's listening window is run by the scene (Hill.tsx).
  {
    id: 'j6_post',
    scene: 'journey',
    label: 'Read the old signpost',
    setFlag: 'j6_post',
    doc: 'signpost',
  },
  {
    id: 'j6_rest',
    scene: 'journey',
    label: 'Read the carvings',
    setFlag: 'j6_rest',
    doc: 'shelter',
  },
  {
    // B10: reach the overlook and open the map to confirm Hollowdene.
    id: 'j6_view',
    scene: 'journey',
    label: 'Look down on the valley',
    setFlag: 'j6_view',
    opens: 'map',
  },
  // Section 7, the gate of Hollowdene
  {
    id: 'j7_gate',
    scene: 'journey',
    label: 'Read the gate board',
    setFlag: 'j7_gate',
    doc: 'gate_board',
  },
  {
    id: 'j7_lamp',
    scene: 'journey',
    label: 'Light the gate lamp',
    text: 'The wick catches. Far below, a bell tolls once.', // DRAFT (B10 reaction as a caption)
    setFlag: 'j7_lamp',
    requires: { item: 'matches', refusal: 'You need something to light it.' }, // DRAFT refusal
    shownWhen: 'j7_gate',
    hiddenWhen: 'j7_lamp',
  },
  {
    id: 'j7_ash',
    scene: 'journey',
    label: 'Look at the line across the road',
    text: 'Ash, laid across the road and broken by footprints.', // B10
    setFlag: 'j7_ash',
    hiddenWhen: 'j7_ash',
  },
]

/** Mandatory sub-objectives of a step (B10). Its zone only fires once all of them are set. */
export function requiredSubs(stepFlag: string): string[] {
  for (const t of TASKS) {
    for (const s of t.steps) {
      if (s.flag === stepFlag) return (s.subs ?? []).filter((x) => !x.optional).map((x) => x.flag)
    }
  }
  return []
}

// ----------------------------------------------------------------- zones

export interface Zone {
  flag: string
  scene: SceneId
  x: number
  z: number
  r: number
  /** Flags that must all be set before this zone fires (story.md B10, N3). */
  requires?: string[]
}

export const ZONES: Zone[] = [
  { flag: 'zone_lit', scene: 'village', x: -8, z: 10, r: 6 },
  { flag: 'zone_square', scene: 'village', x: 0, z: 0, r: 6 },
  { flag: 'zone_road', scene: 'village', x: 8, z: -12, r: 6 },
  { flag: 'found_house', scene: 'village', x: 0, z: -18, r: 5 },
  { flag: 'entered_house', scene: 'house', x: 0, z: 2.6, r: 2.2 },
  ...STEP_ZONES.map((z) => {
    const req = requiredSubs(z.flag)
    return { flag: z.flag, scene: 'journey' as const, x: z.x, z: z.z, r: z.r, ...(req.length ? { requires: req } : {}) }
  }),
  // The bend in the forest road where the small prints lead (B10 Section 3).
  { flag: 'j3_trail', scene: 'journey', x: 92, z: -378, r: 6 },
  // Journey slice 10. Coming into Dunmere's street (B10 Section 4: a far bell, one bark cut off).
  { flag: 'j4_enter', scene: 'journey', x: 192, z: -516, r: 6 },
  // Past the gate of Hollowdene once the gate lamp is lit: the gate closes behind (B10 Section 7).
  // It waits for j7_lamp, so the gate can never shut the hero away from the lamp.
  { flag: 'j7_through', scene: 'journey', ...roadside('final_street', -1015, 1, -3.8), r: 5, requires: ['j7_lamp'] },
  // Stage 8, the Keeper's Way.
  { flag: 'u_descend', scene: 'way', x: 0, z: 19.5, r: 1.5 },
  { flag: 'u_gallery', scene: 'way', x: 0, z: -31.5, r: 1.2 },
  { flag: 'u_count', scene: 'way', x: 0, z: -41.5, r: 1.5 },
  // Stage 9, the well chamber: the door, and the pit's edge at the end of the lane.
  { flag: 'f_enter', scene: 'hollow', x: 0, z: 9.2, r: 1.2 },
  { flag: 'f_voices', scene: 'hollow', x: 0, z: 1.5, r: 0.7, requires: ['f_oriel'] },
]

// ----------------------------------------------------------------- world

export interface Prop {
  id: string
  x: number
  z: number
  w: number
  d: number
  h: number
  color: string
  solid: boolean
  interact?: string
  /** A dynamic blocker (N4): solid only until this flag is set (a door that opens). */
  until?: string
  /** The opposite (journey slice 10): solid only once this flag is set (a gate that closes behind). */
  after?: string
}

/** The props that block movement right now: solid, and not a blocker whose flag is set. */
export function blockingProps(world: World, flags: Readonly<Record<string, true>>): Prop[] {
  return world.props.filter((p) => p.solid && !(p.until && flags[p.until]) && !(p.after && !flags[p.after]))
}

export interface World {
  spawn: { x: number; z: number; yaw: number }
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number }
  props: Prop[]
}

export const WORLD: Record<SceneId, World> = {
  room: {
    spawn: { x: 0, z: 0, yaw: 0 },
    bounds: { minX: -3, maxX: 3, minZ: -2.5, maxZ: 2.5 },
    props: [
      { id: 'bed', x: -2.0, z: -1.3, w: 1.7, d: 2.2, h: 0.55, color: '#7a5a52', solid: true },
      { id: 'wardrobe', x: 1.8, z: -2.2, w: 1.4, d: 0.6, h: 2.1, color: '#6b4a33', solid: true, interact: 'wardrobe' },
      { id: 'desk', x: 2.6, z: 0.2, w: 0.7, d: 1.5, h: 0.78, color: '#7a5434', solid: true, interact: 'desk' },
      { id: 'shelf', x: -2.8, z: 1.4, w: 0.35, d: 1.4, h: 1.9, color: '#5e4430', solid: true, interact: 'shelf' },
      { id: 'trunk', x: 0.4, z: 2.1, w: 1.0, d: 0.55, h: 0.55, color: '#5a3e28', solid: true, interact: 'trunk' },
    ],
  },
  village: {
    spawn: { x: 0, z: 24, yaw: 0 },
    bounds: { minX: -15, maxX: 15, minZ: -23, maxZ: 28 },
    props: [
      { id: 'lit_house_a', x: -10, z: 12, w: 6, d: 6, h: 3.2, color: '#6a5f56', solid: true },
      { id: 'dark_house_a', x: 10, z: 8, w: 6, d: 6, h: 3.2, color: '#57514c', solid: true },
      { id: 'lit_house_b', x: -10, z: -2, w: 6, d: 6, h: 3.2, color: '#6a5f56', solid: true },
      { id: 'dark_house_b', x: 11, z: -6, w: 6, d: 6, h: 3.2, color: '#57514c', solid: true },
      { id: 'dark_house_c', x: -11, z: -14, w: 6, d: 6, h: 3.2, color: '#524c47', solid: true },
      { id: 'lit_house_c', x: 10, z: -16, w: 6, d: 6, h: 3.2, color: '#6a5f56', solid: true },
      { id: 'abandoned', x: 0, z: -28, w: 9, d: 8, h: 4, color: '#463e38', solid: true },
      { id: 'well', x: 0, z: 1, w: 1.6, d: 1.6, h: 0.9, color: '#6a6a66', solid: true },
      // Layout dressing (no story meaning): cart, dead trees, broken fences, lamp posts.
      { id: 'cart', x: -4.6, z: 17, w: 1.4, d: 2.6, h: 1.1, color: '#5a4630', solid: true },
      { id: 'deadtree_1', x: 5, z: 18, w: 0.6, d: 0.6, h: 6, color: '#2a2622', solid: true },
      { id: 'deadtree_2', x: -5, z: -9, w: 0.6, d: 0.6, h: 6, color: '#2a2622', solid: true },
      { id: 'deadtree_3', x: 5.5, z: -20.5, w: 0.6, d: 0.6, h: 6, color: '#2a2622', solid: true },
      { id: 'deadtree_4', x: -5.5, z: 6, w: 0.6, d: 0.6, h: 6, color: '#2a2622', solid: true },
      { id: 'fence_1', x: -10, z: 5.5, w: 6, d: 0.15, h: 1, color: '#5a4a38', solid: true },
      { id: 'fence_2', x: -10, z: -8, w: 6, d: 0.15, h: 1, color: '#5a4a38', solid: true },
      { id: 'fence_3', x: 10, z: 1.5, w: 6, d: 0.15, h: 1, color: '#5a4a38', solid: true },
      { id: 'fence_4', x: 10, z: -11, w: 6, d: 0.15, h: 1, color: '#5a4a38', solid: true },
      { id: 'post_1', x: -2.9, z: 14, w: 0.2, d: 0.2, h: 3.2, color: '#3a3028', solid: true },
      { id: 'post_2', x: 2.9, z: -3, w: 0.2, d: 0.2, h: 3.2, color: '#3a3028', solid: true },
      { id: 'post_3', x: -2.9, z: -16, w: 0.2, d: 0.2, h: 3.2, color: '#3a3028', solid: true },
    ],
  },
  house: {
    // Inside the abandoned house. Layout is the implementation's design (DRAFT).
    // She arrives 1.6 m inside the door (z 2.4, was 3.2). At 3.2 the follow camera was squeezed against
    // the south wall 0.65 m behind her and looked straight down at her head (task 2.1 browser walk).
    spawn: { x: 0, z: 2.4, yaw: 0 },
    bounds: { minX: -4.5, maxX: 4.5, minZ: -3.6, maxZ: 4 },
    props: [
      { id: 'h_cabinet', x: -3.7, z: -2.8, w: 1.6, d: 0.6, h: 1.8, color: '#4a3a2c', solid: true, interact: 'house_cabinet' },
      { id: 'h_table', x: -0.3, z: -0.4, w: 1.8, d: 1.0, h: 0.8, color: '#5a4430', solid: true, interact: 'house_table' },
      { id: 'h_hearth', x: 0.2, z: -3.3, w: 2.0, d: 0.6, h: 1.2, color: '#4a4540', solid: true, interact: 'house_hearth' },
      { id: 'h_bed', x: 3.4, z: -2.4, w: 1.8, d: 2.2, h: 0.5, color: '#4a3a34', solid: true },
      { id: 'h_chair_a', x: -1.6, z: -0.4, w: 0.5, d: 0.5, h: 0.9, color: '#4a3826', solid: true },
      { id: 'h_chair_b', x: 1.1, z: -0.5, w: 0.5, d: 0.5, h: 0.9, color: '#4a3826', solid: true },
    ],
  },
  // Stage 7 interiors (story.md B12). One room each, the same size as the Keeper's House.
  // The front door is on the south wall. Layouts are the implementation's design (DRAFT).
  school: {
    spawn: { x: 0, z: 3.2, yaw: 0 },
    bounds: { minX: -4.5, maxX: 4.5, minZ: -3.6, maxZ: 4 },
    props: [
      { id: 's_teacher', x: -2.6, z: -2.6, w: 1.6, d: 0.8, h: 0.8, color: '#5a4430', solid: true, interact: 'school_register' },
      { id: 's_row_1', x: 1.0, z: -0.2, w: 3.0, d: 0.6, h: 0.7, color: '#5e4a34', solid: true, interact: 'school_desk' },
      { id: 's_row_2', x: 1.0, z: 1.4, w: 3.0, d: 0.6, h: 0.7, color: '#5e4a34', solid: true },
      { id: 's_chair', x: 3.7, z: -2.6, w: 0.6, d: 0.6, h: 0.9, color: '#4a3826', solid: true }, // Dorrit's chair
      { id: 's_lamp_table', x: 3.7, z: -1.6, w: 0.5, d: 0.5, h: 0.7, color: '#4a3826', solid: true },
    ],
  },
  reeve: {
    spawn: { x: 0, z: 3.2, yaw: 0 },
    bounds: { minX: -4.5, maxX: 4.5, minZ: -3.6, maxZ: 4 },
    props: [
      { id: 'r_desk', x: -2.5, z: -2.6, w: 1.8, d: 0.9, h: 0.8, color: '#4a3424', solid: true, interact: 'reeve_ledger' },
      { id: 'r_shelf', x: -4.0, z: 1.0, w: 0.5, d: 1.6, h: 1.9, color: '#4e3a28', solid: true, interact: 'reeve_box' },
      { id: 'r_chair', x: 3.7, z: -2.6, w: 0.6, d: 0.6, h: 0.9, color: '#4a3826', solid: true }, // Silas's chair
      { id: 'r_lamp_table', x: 3.7, z: -1.6, w: 0.5, d: 0.5, h: 0.7, color: '#4a3826', solid: true },
    ],
  },
  hallam: {
    spawn: { x: 0, z: 3.2, yaw: 0 },
    bounds: { minX: -4.5, maxX: 4.5, minZ: -3.6, maxZ: 4 },
    props: [
      { id: 'c_bed', x: -3.4, z: -2.4, w: 1.8, d: 2.2, h: 0.5, color: '#4a3a34', solid: true },
      { id: 'c_dresser', x: -4.0, z: 1.3, w: 0.6, d: 1.4, h: 1.0, color: '#5a4434', solid: true, interact: 'hallam_box' },
      { id: 'c_table', x: 0.4, z: -0.6, w: 1.2, d: 0.8, h: 0.75, color: '#5a4430', solid: true, interact: 'hallam_drawing' },
      { id: 'c_chair', x: 3.4, z: -2.6, w: 0.6, d: 0.6, h: 0.9, color: '#4a3826', solid: true, interact: 'hallam_ines' }, // Ines
      { id: 'c_lamp_table', x: 3.4, z: -1.6, w: 0.5, d: 0.5, h: 0.7, color: '#4a3826', solid: true },
    ],
  },
  // Stage 8: the Keeper's Way (story.md B12). One long scene, walked north (toward -z):
  //   cellar z 24..9 | memory room 9..-1 | Gallery -1..-33 | Bell Gallery -33..-40 |
  //   black water -40..-52 | the iron door at -52.
  // Doors between rooms are dynamic blockers (`until`), opened by the room's objective.
  // Layout is the implementation's design (DRAFT).
  way: {
    spawn: { x: 0, z: 22.5, yaw: 0 },
    bounds: { minX: -4.5, maxX: 4.5, minZ: -54, maxZ: 24 },
    props: [
      // 8.1 the cellar
      { id: 'w_cot', x: 3.4, z: 20, w: 1.0, d: 2.0, h: 0.45, color: '#4a3a34', solid: true },
      { id: 'w_table', x: -2.8, z: 13, w: 1.6, d: 0.8, h: 0.8, color: '#5a4430', solid: true },
      { id: 'w_jarshelf', x: 4.2, z: 15.5, w: 0.5, d: 2.0, h: 1.8, color: '#4e3a28', solid: true },
      { id: 'w_wall_1w', x: -2.65, z: 9, w: 3.7, d: 0.3, h: 2.7, color: '#3a3430', solid: true },
      { id: 'w_wall_1e', x: 2.65, z: 9, w: 3.7, d: 0.3, h: 2.7, color: '#3a3430', solid: true },
      { id: 'g_cellar', x: 0, z: 9, w: 1.6, d: 0.3, h: 2.2, color: '#4a3a2c', solid: true, until: 'u_cellar' },
      // 8.2 the memory room (the hero's bedroom, built from what was said down here)
      { id: 'm_bed', x: -3.0, z: 6.5, w: 1.7, d: 2.2, h: 0.55, color: '#7a5a52', solid: true },
      { id: 'm_desk', x: 3.4, z: 4.0, w: 0.7, d: 1.5, h: 0.78, color: '#7a5434', solid: true },
      { id: 'm_trunk', x: -1.6, z: 1.2, w: 1.0, d: 0.55, h: 0.55, color: '#5a3e28', solid: true },
      { id: 'w_wall_2w', x: -2.65, z: -1, w: 3.7, d: 0.3, h: 2.7, color: '#3a3430', solid: true },
      { id: 'w_wall_2e', x: 2.65, z: -1, w: 3.7, d: 0.3, h: 2.7, color: '#3a3430', solid: true },
      { id: 'm_wardrobe', x: 0, z: -0.75, w: 1.6, d: 0.6, h: 2.1, color: '#6b4a33', solid: true, interact: 'u_wardrobe', until: 'u_memory' },
      // 8.3 the Gallery: kerbs keep the hero on the lane, 1.8 m from the niches (B14)
      { id: 'g_kerb_w', x: -2.55, z: -17, w: 3.9, d: 31.7, h: 0.2, color: '#2a2622', solid: true },
      { id: 'g_kerb_e', x: 2.55, z: -17, w: 3.9, d: 31.7, h: 0.2, color: '#2a2622', solid: true },
      // 8.4 the Bell Gallery and the sluice door
      { id: 'w_wall_3w', x: -2.65, z: -40, w: 3.7, d: 0.3, h: 2.7, color: '#3a3430', solid: true },
      { id: 'w_wall_3e', x: 2.65, z: -40, w: 3.7, d: 0.3, h: 2.7, color: '#3a3430', solid: true },
      { id: 'g_sluice', x: 0, z: -40, w: 1.6, d: 0.3, h: 2.2, color: '#4a4a46', solid: true, until: 'u_bells' },
      // 8.6 the iron door
      { id: 'w_wall_4w', x: -2.65, z: -52, w: 3.7, d: 0.3, h: 2.7, color: '#3a3430', solid: true },
      { id: 'w_wall_4e', x: 2.65, z: -52, w: 3.7, d: 0.3, h: 2.7, color: '#3a3430', solid: true },
      { id: 'g_iron', x: 0, z: -52, w: 1.6, d: 0.3, h: 2.2, color: '#2c2e30', solid: true, until: 'u_door' },
    ],
  },
  // Stage 9: the well chamber (story.md B12). A round brick cistern centred on the pit at (0, 0).
  // The door is on the south wall (z = 10). A stone lane runs north to the pit; either side of it
  // lies the black oil, where the Chorus stands (core/chorus.ts). The oil cannot be walked on.
  // Layout is the implementation's design (DRAFT); the 1.8 m lane is B14's.
  hollow: {
    spawn: { x: 0, z: 9.2, yaw: 0 },
    bounds: { minX: -10, maxX: 10, minZ: -10, maxZ: 10 },
    props: [
      { id: 'h_pit', x: 0, z: 0, w: 2.4, d: 2.4, h: 0.5, color: '#3a3632', solid: true },
      { id: 'h_oil_w', x: -5.3, z: 5.6, w: 9.4, d: 8.8, h: 0.05, color: '#05070a', solid: true },
      { id: 'h_oil_e', x: 5.3, z: 5.6, w: 9.4, d: 8.8, h: 0.05, color: '#05070a', solid: true },
      // A chain across the lane while Oriel speaks. DRAFT dressing.
      { id: 'h_chain', x: 0, z: 8.0, w: 1.2, d: 0.15, h: 1.0, color: '#2c2e30', solid: true, interact: 'f_listen', until: 'f_oriel' },
    ],
  },
  journey: {
    spawn: JOURNEY_SPAWN,
    bounds: JOURNEY_BOUNDS,
    props: [
      ...JOURNEY_HOUSES.map((h) => ({
        id: h.id,
        x: h.x,
        z: h.z,
        w: h.w,
        d: h.d,
        h: h.h,
        color: h.color,
        solid: true,
      })),
      // Section 5 (N4): the missing planks in the middle of Aske Bridge, until they are laid.
      { id: 'j5_deck_gap', x: GAP.x, z: -650, w: GAP.w, d: 4, h: 0.2, color: '#05070a', solid: true, until: 'j5_bridge' },
      // Section 7 (journey slice 10): the gate of Hollowdene, shut behind the hero (drawn by JourneyProps).
      { id: 'j7_gate_shut', ...GATE_AT, w: 8.4, d: 0.4, h: 2.0, color: '#2a2420', solid: true, after: 'j7_through' },
      // The end of each leg holds the hero until the leg is done (journey.ts LEG_GATES). Invisible.
      ...LEG_GATES.map((g) => ({ id: g.id, x: g.x, z: g.z, w: g.size, d: g.size, h: 2, color: '#000000', solid: true, until: g.until })),
    ],
  },
}

/**
 * Journey interactables. The hero can only walk on roads, so each one sits just past a
 * road edge (`roadside`) where the hero can reach it. Positions follow story.md B10 and
 * are tuned to the road network. `y` is the ground height plus the object's own height.
 */
function onGround(p: { x: number; z: number }, h: number) {
  return { x: p.x, y: groundY(p.x, p.z) + h, z: p.z }
}
const JOURNEY_POS: Record<string, { x: number; y: number; z: number }> = {
  j1_door: onGround(roadside('home_road', -8, -1, 0.5), 0.6),
  j1_prints: onGround(roadside('home_road', -5.5, -1, 0.4), 0.05),
  j2_board: onGround(roadside('village1_street', -170, -1, 0.5), 1.2),
  j2_matches: onGround(roadside('village1_street', -204, 1, 0.5), 0.35),
  j2_chime: onGround(roadside('village1_street', -216, -1, 0.5), 1.6),
  j2_man: onGround(roadside('village1_street', -246, 1, 0.5), 1.0),
  j2_shrine: onGround({ x: -82.4, z: -198 }, 0.5), // the dead end of the west lane
  j3_lamp: onGround(roadside('forest_road', -330, 1, 0.4), 0.25),
  j3_tree: onGround(roadside('forest_road', -381, -1, 0.6), 1.0),
  j3_hollow: onGround(roadside('forest_road', -381, -1, 0.6), 0.9),
  j4_window: onGround(roadside('village2_street', -528, -1, 0.5), 1.1),
  j4_photo: onGround(roadside('village2_street', -526.6, -1, 0.5), 1.0),
  j4_listen: onGround(roadside('village2_street', -596, 1, 0.5), 1.1),
  // Section 5: the gap on the deck (the hero stops at the blocker's west edge), the toll hut's
  // six planks and ledger on the south side of the river road, and the boat on the bank.
  j5_gap: onGround({ x: GAP.x - GAP.w / 2 - 0.2, z: -650 }, 0.25),
  j5_lay: onGround({ x: GAP.x - GAP.w / 2 - 0.2, z: -650 }, 0.25),
  ...Object.fromEntries(
    [1, 2, 3, 4, 5, 6].map((n) => [`j5_plank_${n}`, onGround(offRoad(289 + n * 1.3, -654, 0.45), 0.5)]),
  ),
  j5_ledger: onGround(offRoad(299.6, -654, 0.5), 0.9),
  j5_boat: onGround(offRoad(318, -653, 0.4), 0.05),
  // Section 6: the signpost at the first switchback, the shelter, the overlook.
  j6_post: onGround(offRoad(400, -745, 0.5), 1.4),
  j6_rest: onGround(offRoad(418, -834, 0.6), 0.6),
  j6_view: onGround(offRoad(522, -936, 0.5), 1.0),
  j7_gate: onGround(roadside('final_street', -997, -1, 0.4), 1.3),
  j7_lamp: onGround(roadside('final_street', -1001, -1, 0.5), 2.4),
  j7_ash: onGround(roadside('final_street', -1020, 1, -1.5), 0.05), // on the road itself
}

/** Positions of non-solid interactables (they are drawn by the scene). */
export const INTERACT_POS: Record<string, { x: number; y: number; z: number }> = {
  // Both lie in the old trunk (x -0.1..0.9, z 1.825..2.375, top at y 0.55): the letter left, the map right.
  letter_pick: { x: 0.12, y: 0.57, z: 2.12 },
  old_map: { x: 0.68, y: 0.6, z: 2.12 },
  key_spot: { x: 3.2, y: 0.5, z: 3.0 },
  house_door: { x: 0, y: 1.1, z: -24.05 },
  clue_pick: { x: 2.6, y: 0.15, z: -0.6 },
  // Stage 6. The telephone stands on the cabinet; the exit is the open front door.
  h_phone: { x: -3.2, y: 1.85, z: -2.42 },
  house_exit: { x: 0, y: 1.1, z: 3.95 },
  // The lit windows of house A (the schoolhouse, faces east) and house C (faces west),
  // at the porch edge the hero can reach. The well bell hangs on the well's south side.
  // (Moved off the door's centre line in slice 3, so the windows and the doors do not overlap.)
  n_win_a: { x: -6.9, y: 1.6, z: 13.6 },
  n_win_c: { x: 6.9, y: 1.6, z: -14.4 },
  well_bell: { x: 0, y: 1.6, z: 1.9 },
  // Stage 7: the doors of houses A, B, C and the Keeper's House, and the well.
  school_door: { x: -6.9, y: 1.3, z: 12 },
  reeve_door: { x: -6.9, y: 1.3, z: -2 },
  hallam_door: { x: 6.9, y: 1.3, z: -16 },
  keeper_door: { x: 0, y: 1.1, z: -24.05 },
  well_look: { x: 0, y: 1.6, z: 1.9 },
  // Inside the houses. Every exit is the front door on the south wall.
  school_exit: { x: 0, y: 1.1, z: 3.95 },
  reeve_exit: { x: 0, y: 1.1, z: 3.95 },
  hallam_exit: { x: 0, y: 1.1, z: 3.95 },
  keeper_exit: { x: 0, y: 1.1, z: 3.95 },
  school_slate: { x: 1.0, y: 1.5, z: -3.5 },
  reeve_portrait: { x: 1.2, y: 1.7, z: -3.5 },
  house_stone: { x: 0.2, y: 0.4, z: -2.9 },
  house_stair: { x: 0.2, y: 0.3, z: -2.85 },
  // Stage 8, the Keeper's Way (see WORLD.way for the layout).
  u_daybook: { x: -3.2, y: 0.9, z: 13.0 },
  u_ckey: { x: -2.4, y: 0.9, z: 13.0 },
  u_jars: { x: 4.1, y: 1.3, z: 15.5 },
  u_tallies: { x: -4.35, y: 1.4, z: 18.5 },
  u_phone: { x: 3.1, y: 0.9, z: 4.0 },
  u_photo: { x: -4.4, y: 1.5, z: 3.4 }, // the memory room's west wall, clear of the bed and the trunk
  u_sluice: { x: 0, y: 1.4, z: -39.5 },
  u_lid: { x: 4.35, y: 1.6, z: -46 },
  u_shoe: { x: -1.6, y: 0.08, z: -48.5 },
  u_irondoor: { x: 0, y: 1.1, z: -51.6 },
  // Stage 9, the well chamber. The Answer prompts hang at the lane's edge, toward the voices;
  // the hero speaks to the boy at the pit's edge.
  f_answer_1: { x: -0.75, y: 1.5, z: 5.6 },
  f_answer_2: { x: 0.75, y: 1.5, z: 4.8 },
  f_answer_3: { x: -0.75, y: 1.5, z: 4.0 },
  f_answer_4: { x: 0.75, y: 1.5, z: 3.2 },
  f_answer_5: { x: -0.75, y: 1.5, z: 2.5 },
  f_pit: { x: 0, y: 0.5, z: 1.25 },
  ...JOURNEY_POS,
}

/** Lit houses and their window light ids. */
export const LIT_HOUSES = ['lit_house_a', 'lit_house_b', 'lit_house_c']
