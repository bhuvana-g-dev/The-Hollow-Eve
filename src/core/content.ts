/**
 * Content for the playable slice (Stages 1-5).
 * Story source: .kiro/specs/horror-village-adventure/story.md
 * Text marked DRAFT is minimal wording for the owner to replace.
 * This file is pure data. It must not import React, three or the DOM.
 */

import { BOUNDS as JOURNEY_BOUNDS, HOUSES as JOURNEY_HOUSES, SPAWN as JOURNEY_SPAWN, STEP_ZONES } from './journey'

export type SceneId = 'room' | 'village' | 'journey' | 'house'

// ---------------------------------------------------------------- tasks

export interface Step {
  text: string
  /** Flag that marks this step as done. */
  flag: string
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
    brief: 'Look closer.', // DRAFT
    hint: 'The letter may say more than its words.', // DRAFT
    steps: [
      { text: 'Inspect the letter', flag: 'inspected_letter' },
      { text: 'Find the old map', flag: 'found_map' },
      { text: 'Locate the village', flag: 'located_village' },
    ],
  },
  {
    id: 'task3',
    title: 'The Map', // DRAFT title
    brief: 'Find the way.', // DRAFT
    hint: 'The route is marked on the map.', // DRAFT
    steps: [
      { text: 'Examine the map', flag: 'examined_map' },
      { text: 'Find the marked location', flag: 'found_mark' },
      { text: 'Travel to the village', flag: 'traveled' },
    ],
  },
  {
    id: 'task4',
    title: 'The Journey', // DRAFT title
    brief: 'Follow the route on the map.', // DRAFT
    hint: 'A wrong turn leads nowhere. Check the map.', // DRAFT
    // Stages and their descriptions are the owner's outline (story.md, Journey).
    steps: [
      { text: 'Leave the house', flag: 'j_leave' }, // DRAFT wording
      { text: 'Walk through the first village', flag: 'j_village1' }, // DRAFT wording
      { text: 'Follow the forest road', flag: 'j_forest' }, // DRAFT wording
      { text: 'Pass through the second village', flag: 'j_village2' }, // DRAFT wording
      { text: 'Cross the old wooden bridge', flag: 'j_river' }, // DRAFT wording
      { text: 'Climb the hill path', flag: 'j_hill' }, // DRAFT wording
      { text: 'Reach the hidden village', flag: 'j_arrive' }, // DRAFT wording
    ],
  },
  {
    id: 'task5',
    title: 'The Village', // DRAFT title
    brief: 'Something is wrong.', // from Scene 4
    hint: 'Only a few houses have lights on.', // from Scene 4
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
    brief: 'Search for clues.', // from the owner's outline
    hint: 'Something here was left behind.', // DRAFT
    steps: [
      { text: 'Enter the house', flag: 'entered_house' }, // DRAFT wording
      { text: 'Search the house', flag: 'searched_house' }, // DRAFT wording
      { text: 'Find a clue', flag: 'found_clue' }, // DRAFT wording
    ],
  },
]

/** A composite flag becomes true once all of its parts are true. */
export const COMPOSITES: Record<string, string[]> = {
  searched_all: ['searched_wardrobe', 'searched_desk', 'searched_shelf'],
  explored_village: ['zone_lit', 'zone_square', 'zone_road'],
  // One "done" flag per task, so every task completion has a world reaction.
  task1_done: ['searched_all', 'found_letter', 'read_letter'],
  task2_done: ['inspected_letter', 'found_map', 'located_village'],
  task3_done: ['examined_map', 'found_mark', 'traveled'],
  task4_done: ['j_leave', 'j_village1', 'j_forest', 'j_village2', 'j_river', 'j_hill', 'j_arrive'],
  task5_done: ['explored_village', 'found_house', 'door_unlocked'],
  searched_house: ['h_cabinet', 'h_table', 'h_hearth'],
  task6_done: ['entered_house', 'searched_house', 'found_clue'],
}

/** Flags that are set by UI or triggers rather than by an interactable. */
export const UI_FLAGS = [
  'read_letter',
  'inspected_letter',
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
]

// ------------------------------------------------------ world reactions

export type Fx =
  | { kind: 'flicker'; ms: number }
  | { kind: 'shadow' }
  | { kind: 'lightOut'; id: string }
  | { kind: 'openDoor' }
  | { kind: 'sting' }
  | { kind: 'thunder' }
  | { kind: 'end'; afterMs: number }
  /** Leave the journey and enter the village scene. */
  | { kind: 'arrive'; afterMs: number }
  /** Leave the village and enter the abandoned house (stage 5). */
  | { kind: 'enterHouse'; afterMs: number }

/**
 * What the world does when a flag is set for the first time.
 * DRAFT: the choice of reaction per task is the implementation's, based on the
 * owner's examples (door opens, light goes out, shadow behind, ...).
 */
export const REACTIONS: Record<string, Fx[]> = {
  task1_done: [{ kind: 'flicker', ms: 1800 }, { kind: 'sting' }],
  task2_done: [{ kind: 'thunder' }, { kind: 'sting' }],
  task3_done: [{ kind: 'sting' }],
  explored_village: [{ kind: 'lightOut', id: 'lit_house_b' }],
  found_house: [{ kind: 'shadow' }, { kind: 'sting' }],
  // The journey. DRAFT: the owner says strange things start happening in the
  // second village and the mood turns unsettling in the forest. These reactions
  // are the implementation's choice from the existing effects.
  j_forest: [{ kind: 'thunder' }, { kind: 'sting' }],
  j_village2: [{ kind: 'lightOut', id: 'v2_w_528' }, { kind: 'shadow' }],
  j_river: [{ kind: 'thunder' }],
  j_hill: [{ kind: 'flicker', ms: 1400 }, { kind: 'sting' }],
  task4_done: [{ kind: 'sting' }, { kind: 'thunder' }, { kind: 'arrive', afterMs: 3000 }],
  task5_done: [
    { kind: 'openDoor' },
    { kind: 'flicker', ms: 1500 },
    { kind: 'sting' },
    { kind: 'enterHouse', afterMs: 2800 },
  ],
  // The house. DRAFT: reactions are the implementation's choice from the existing effects.
  searched_house: [{ kind: 'lightOut', id: 'house_lamp' }, { kind: 'shadow' }],
  task6_done: [
    { kind: 'sting' },
    { kind: 'thunder' },
    { kind: 'flicker', ms: 1500 },
    { kind: 'end', afterMs: 3500 },
  ],
}

// ----------------------------------------------------------------- items

export interface ItemDef {
  id: string
  name: string
  description: string
}

export const ITEMS: Record<string, ItemDef> = {
  letter: {
    id: 'letter',
    name: 'Suspicious letter',
    description: 'An old letter, found among the belongings.',
  },
  map: {
    id: 'map',
    name: 'Old map',
    description: 'A worn paper map.',
  },
  key: {
    id: 'key',
    name: 'Rusty key', // DRAFT
    description: 'A rusty key.', // DRAFT
  },
  clue: {
    id: 'clue',
    name: 'Torn page', // DRAFT
    description: 'A torn page. Most of the writing is gone.', // DRAFT
  },
}

export const LETTER = {
  front: ['Please come to the village.', '', '- Grandmother'], // DRAFT wording
  back: ['A faded mark is drawn here.', 'It looks like a place on a map.'], // DRAFT wording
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
  /** Panel opened right after a successful pickup. */
  opens?: 'letter' | 'map'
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
    label: 'Take the old map',
    setFlag: 'found_map',
    give: 'map',
    hiddenWhen: 'found_map',
    opens: 'map',
  },
  {
    id: 'key_spot',
    scene: 'village',
    label: 'Pick up the rusty key', // DRAFT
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
    text: 'Broken plates and dust.', // DRAFT
    setFlag: 'h_cabinet',
    hiddenWhen: 'h_cabinet',
  },
  {
    id: 'house_table',
    scene: 'house',
    label: 'Search the table', // DRAFT
    text: 'Two chairs. One cup, still full.', // DRAFT
    setFlag: 'h_table',
    hiddenWhen: 'h_table',
  },
  {
    id: 'house_hearth',
    scene: 'house',
    label: 'Search the hearth', // DRAFT
    text: 'The ashes are cold.', // DRAFT
    setFlag: 'h_hearth',
    hiddenWhen: 'h_hearth',
  },
  {
    id: 'clue_pick',
    scene: 'house',
    label: 'Pick up the torn page', // DRAFT
    setFlag: 'found_clue',
    give: 'clue',
    shownWhen: 'searched_house',
    hiddenWhen: 'found_clue',
  },
]

// ----------------------------------------------------------------- zones

export interface Zone {
  flag: string
  scene: SceneId
  x: number
  z: number
  r: number
}

export const ZONES: Zone[] = [
  { flag: 'zone_lit', scene: 'village', x: -8, z: 10, r: 6 },
  { flag: 'zone_square', scene: 'village', x: 0, z: 0, r: 6 },
  { flag: 'zone_road', scene: 'village', x: 8, z: -12, r: 6 },
  { flag: 'found_house', scene: 'village', x: 0, z: -18, r: 5 },
  { flag: 'entered_house', scene: 'house', x: 0, z: 2.6, r: 2.2 },
  ...STEP_ZONES.map((z) => ({ flag: z.flag, scene: 'journey' as const, x: z.x, z: z.z, r: z.r })),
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
    spawn: { x: 0, z: 3.2, yaw: 0 },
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
  journey: {
    spawn: JOURNEY_SPAWN,
    bounds: JOURNEY_BOUNDS,
    props: JOURNEY_HOUSES.map((h) => ({
      id: h.id,
      x: h.x,
      z: h.z,
      w: h.w,
      d: h.d,
      h: h.h,
      color: h.color,
      solid: true,
    })),
  },
}

/** Positions of non-solid interactables (they are drawn by the scene). */
export const INTERACT_POS: Record<string, { x: number; y: number; z: number }> = {
  letter_pick: { x: 0.4, y: 0.57, z: 2.1 },
  old_map: { x: -1.45, y: 0.62, z: -0.6 },
  key_spot: { x: 3.2, y: 0.5, z: 3.0 },
  house_door: { x: 0, y: 1.1, z: -24.05 },
  clue_pick: { x: 2.6, y: 0.15, z: -0.6 },
}

/** Lit houses and their window light ids. */
export const LIT_HOUSES = ['lit_house_a', 'lit_house_b', 'lit_house_c']
