/**
 * The hero's diary, the opening page and the closing recap (story clarity pass, slice 11).
 * Pure data and functions: no React, three or DOM.
 *
 * Every line here retells story.md (B3 to B15) in the hero's words. None of it is new story:
 * no new facts, names or solutions. The wording is the implementation's, so each block is
 * marked DRAFT and listed in story.md B21, slice 11, for the owner to confirm or replace.
 */
import { DOCUMENTS } from './documents'
import { INTERACTABLES, TASKS } from './content'
import { endingOf, type EndingId } from './dialogue'
import { activeTaskIndex, type Flags } from './flags'

// ------------------------------------------------------------------ opening

/** The first page, shown once when a new game begins (B9 Stage 1 "Opening", B6, B7). DRAFT */
export const OPENING = {
  title: 'Hollow Eve',
  lines: [
    'Rain on the window. One desk lamp.', // B9 Stage 1
    'At dusk you lit the jar on the front step, as Grandmother taught you. One for the road.', // B6, B9
    'Twelve years ago she went away, and left her old trunk behind.', // B6 (2014), B9
    'Now, from the trunk: three soft knocks. And a pause.', // B9 Stage 1, B7.5
  ],
  button: 'Search the room',
}

// -------------------------------------------------------------------- diary

/** One diary line. It is written once `after` is set (or as soon as its chapter opens), unless `unless` is set. */
export interface DiaryLine {
  task: string
  after?: string
  unless?: string
  text: string
}

/** The diary, in the hero's words, in the order things happen. DRAFT (sources in the comments). */
export const DIARY_LINES: readonly DiaryLine[] = [
  // Stage 1 (B9, B7)
  { task: 'task1', text: 'Hollow Eve. Rain. At dusk I lit the jar on the front step, as Gran taught me. One for the road.' },
  { task: 'task1', text: 'Then, from her old trunk, three soft knocks. And a pause.' },
  { task: 'task1', after: 'found_letter', text: 'On top of her things in the trunk: a letter in Grandmother\u2019s hand. It was not there this morning.' },
  { task: 'task1', after: 'read_letter', text: 'She calls me her little lamp. After twelve years of silence she asks me to come to the village.' },
  // Stage 2 (B9)
  { task: 'task2', after: 'inspected_letter', text: 'On the back, a faded mark like a place on a map. The bottom edge is torn. Something is missing.' },
  { task: 'task2', after: 'found_map', text: 'Her old map: THE LAMP ROAD. Tallow Green, Dunmere, Hollowdene.' },
  { task: 'task2', after: 'located_village', text: 'Hollowdene. I know the name. I do not know why.' },
  // Stage 3 (B9, the letter)
  { task: 'task3', after: 'examined_map', text: 'The road is marked in red. She wrote: come slowly, keep to the lamps, never the short way.' },
  { task: 'task3', after: 'traveled', text: 'The key will be waiting where the road ends. I took the road with the lamps.' },
  // The journey (B10)
  { task: 'task4', after: 'j1_prints', text: 'Small bare footprints on my step. They begin and end at the jar.' },
  { task: 'task4', after: 'j2_board', text: 'Tallow Green. The board says travellers on the Lamp Road are the Keeper\u2019s business. The curtains closed as I passed.' },
  { task: 'task4', after: 'j3_knock', text: 'In the forest I knocked on a hollow tree. The knock came back from every side.' },
  { task: 'task4', after: 'j4_note', text: 'Dunmere is almost empty. A note in a lit window: the voices will use a name that is not mine. A small one walks ahead. A tall one behind.' },
  { task: 'task4', after: 'j4_seen', text: 'Something small watched me from a pool of light. When I came near, it was gone.' },
  { task: 'task4', after: 'j5_bridge', text: 'At Aske Bridge the river went still. Paper boats drifted against the current: D. PELL, S. VARLEY, I. HALLAM.' },
  { task: 'task4', after: 'j6_hush', text: 'On the hill a bell rang, and something listened. I stood still until it stopped.' },
  { task: 'task4', after: 'j6_view', text: 'From the top, the valley was lit like a festival.' },
  { task: 'task4', after: 'j7_lamp', text: 'At the gate I lit the lamp. The festival died, house by house. Three windows stayed lit.' },
  // Stage 4 (B11)
  { task: 'task5', after: 'explored_village', text: 'Hollowdene. Nobody outside. One of the lit windows went dark while I watched.' },
  { task: 'task5', after: 'found_house', text: 'Something tall stood behind me. When I turned, it was gone.' },
  { task: 'task5', after: 'door_unlocked', text: 'The rusty key said KEEPER\u2019S HOUSE. It opened the last house.' },
  // Stage 5 (B9)
  { task: 'task6', after: 'searched_house', text: 'The house looks abandoned. It is not. The cup on the table was still warm. Then the lamp died.' },
  { task: 'task6', after: 'found_clue', text: 'A torn page slid out from under the hearth. The missing half of her letter.' },
  // Stage 6 (the torn page, B12)
  { task: 'task7', after: 'n_read', text: 'Gran is the Keeper. She did not ask me here to see her. The village needs a Keeper, and her voice is nearly gone.' },
  { task: 'task7', after: 'n_read', text: 'Under the square there is a hollow, and something in it that answers in the voices of the people you have lost. Every lamp still lit is a person she claimed from it.' },
  { task: 'task7', after: 'n_read', text: 'I was born here, in the house with the green door. Before I could be Told, she gave it a false name for me. It cannot hold what it has no name for.' },
  { task: 'task7', after: 'n_phone', unless: 'n_answered', text: 'The telephone rang. I let it ring out. The cord was not even plugged in.' },
  { task: 'task7', after: 'n_answered', text: 'The telephone rang, and I answered. A voice called me by the name that is not mine. It heard me.' },
  { task: 'task7', after: 'n_windows', text: 'In the lit windows, still figures sat facing small lamps. Then the Lamplighter came, putting the lamps out.' },
  { task: 'task7', after: 'dorrit_saved', text: 'She did not reach every lamp. The Schoolhouse window still burns.' },
  { task: 'task7', after: 'n_lamp_a_out', text: 'She put out the lamp in the Schoolhouse window.' },
  // Stage 7 (B12, B15)
  { task: 'task8', after: 's_register', text: 'The school register, 2002: the Lot fell on I. Hallam, and the card was in the Reeve\u2019s sleeve. The Keeper claimed three: D. Pell, S. Varley, I. Hallam.' },
  { task: 'task8', after: 'r_ledger', text: 'The Varley ledger, 1871: the Tolliver boy fell down the shaft. Saving him would flood the oil, so Varley had it capped with a bolted lid.' },
  { task: 'task8', after: 'r_box', text: 'Silas Varley rigged the Lot. Ines was going to read the ledger out in the square.' },
  { task: 'task8', after: 'c_ines', text: 'In the green-door window a woman sits by a lamp. Her hand is warm. Ines Hallam. My mother.' },
  { task: 'task8', after: 'c_drawing', text: 'Ines drew the barefoot boy. Tam. Not a monster. A boy.' },
  { task: 'task8', after: 'i_stone', text: 'The hearth stone turned for the three names, in the order she claimed them. A stair goes down. Far below, a child is counting.' },
  // Stage 8 (B12, B15)
  { task: 'task9', after: 'u_daybook', text: 'Gran\u2019s Daybook: it returns only what is said aloud. It keeps what answers it. It wants an answer that is true, and every Keeper lied to the boy.' },
  { task: 'task9', after: 'u_memory', text: 'A room made to feel like mine, and a voice like my mother\u2019s. Behind the wardrobe it was only brick.' },
  { task: 'task9', after: 'u_gallery', text: 'I crept past the Quiet Ones. They do not see. They listen, waiting for a reply.' },
  { task: 'task9', after: 'u_bells', text: 'The bells opened only for the true tune, the one Gran used to hum.' },
  { task: 'task9', after: 'u_truth', text: 'By the black water: a small shoe, and words on the shaft wall. THE CHILD IS NOT TO BE SOUGHT. Nobody came for him.' },
  // Stage 9 (B12, B13, B15)
  { task: 'task10', after: 'f_oriel', text: 'Gran was waiting at the pit. She asked me to take her chair and tell him I am here. Every Keeper has.' },
  { task: 'task10', after: 'f_voices', text: 'The voices called me by the false name. I answered none of them. At the pit, a child asked if somebody was there.' },
  { task: 'task10', after: 'ending_truth', text: 'I told Tam the truth. No one came for him. They chose the oil. The voices fell silent.' },
  { task: 'task10', after: 'ending_lie', text: 'I said, "I\u2019m here." The old lie. The lamps stay lit, and now my voice pays for them.' },
  { task: 'task10', after: 'ending_leave', text: 'I turned away and told him nothing. Behind me the lamps went out, one by one.' },
]

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

export interface Chapter {
  /** Roman numeral of the chapter (the task's place in the story). */
  numeral: string
  taskId: string
  title: string
  /** The task's one-line brief, shown for the chapter still being written. */
  brief: string
  /** The diary's lines for this chapter, in order, written so far. */
  story: string[]
  /** Steps and sub-steps the hero has done in this chapter, in task order. */
  done: string[]
  /** Steps still to do (only for the current chapter). */
  todo: string[]
  /** True for the chapter of the task under way. */
  current: boolean
}

function lineShown(l: DiaryLine, flags: Flags, reached: boolean): boolean {
  if (!reached) return false
  if (l.after && !flags[l.after]) return false
  if (l.unless && flags[l.unless]) return false
  return true
}

/** The diary so far: one chapter per finished task, then the one under way. */
export function diaryChapters(flags: Flags): Chapter[] {
  const active = activeTaskIndex(flags)
  const out: Chapter[] = []
  TASKS.forEach((t, i) => {
    if (i > active) return
    const current = i === active
    const done: string[] = []
    const todo: string[] = []
    for (const s of t.steps) {
      for (const sub of s.subs ?? []) if (flags[sub.flag]) done.push(sub.text)
      if (flags[s.flag]) done.push(s.text)
      else if (current) todo.push(s.text)
    }
    const story = DIARY_LINES.filter((l) => l.task === t.id && lineShown(l, flags, true)).map((l) => l.text)
    out.push({ numeral: ROMAN[i] ?? String(i + 1), taskId: t.id, title: t.title, brief: t.brief, story, done, todo, current })
  })
  return out
}

/** How many diary lines are written. Rises whenever the diary gains a line (the sticker stirs). */
export function diaryLineCount(flags: Flags): number {
  const active = activeTaskIndex(flags)
  const reached = new Set(TASKS.slice(0, active + 1).map((t) => t.id))
  let n = 0
  for (const l of DIARY_LINES) if (lineShown(l, flags, reached.has(l.task))) n++
  return n
}

// ------------------------------------------------------------------- papers

/** Papers in the order the hero finds them (B8a), for Belongings and the diary. */
export const PAPER_ORDER: readonly string[] = [
  'board', 'slate', 'wynne_note', 'photo_back', 'toll_ledger', 'signpost', 'shelter', 'gate_board',
  'torn_page', 'rhyme', 'register', 'ledger', 'lot_box', 'sketchbook', 'daybook', 'lid',
]

/**
 * Every paper the hero has read, oldest first. Worked out from the flags the reading set
 * (each paper's interactable sets one), so old saves show their papers too. The torn page and
 * the photograph also count once they are carried.
 */
export function papersRead(flags: Flags, inventory: readonly string[]): { id: string; title: string }[] {
  const read = new Set<string>()
  for (const i of INTERACTABLES) if (i.doc && i.setFlag && flags[i.setFlag]) read.add(i.doc)
  if (inventory.includes('clue') || flags.found_clue) read.add('torn_page')
  if (inventory.includes('photo')) read.add('photo_back')
  const ordered = PAPER_ORDER.filter((id) => read.has(id))
  for (const id of read) if (!ordered.includes(id)) ordered.push(id)
  return ordered.filter((id) => DOCUMENTS[id]).map((id) => ({ id, title: DOCUMENTS[id].title }))
}

// -------------------------------------------------------------------- recap

/** The closing recap's first page: what happened, in order (B3, B4, B6, B7, B8). DRAFT */
export const RECAP = {
  title: 'What happened in Hollowdene',
  lines: [
    '1871. Tam Tolliver, eight, fell down the shaft under the well. Saving him would have flooded the oil the village lived on, so Josiah Varley had the shaft capped. Tam called for three days, and died.',
    'Hester Hallam heard him through the lid and answered: "I\u2019m here, Tam. I\u2019m coming." She never came. That lie made her the first Keeper.',
    'The hollow kept his voice, and every voice that spoke into it after. It learned to answer back. The village fed it names, and called it a kindness.',
    '2002. Silas Varley rigged the Lot against Ines Hallam, who had found his family\u2019s ledger. Her mother Oriel, the Keeper, would not speak her daughter\u2019s name. The Answer took the village, and Oriel claimed three: Dorrit Pell, Silas Varley and Ines.',
    'That afternoon Oriel had carried you out of the village before the Telling, and whispered a false name down the lid. It could call you. It could never hold you.',
    'Twenty-four years on, her voice was nearly gone. On Hollow Eve, Tam stepped from lamp to lamp to your door, left her letter in the trunk, and knocked three times.',
  ],
  /** B13 "The final revelation", word for word. */
  revelation: [
    'Everything the village believed was a kindness was a lie told to a dying child.',
    'The grandmother is not a rescuer but the last in a line who could not say the true thing.',
    'The hero is the only person the Answer cannot hold, and so the only one who can speak to Tam as a stranger.',
  ],
}

/** What the hero said at the pit (B13), shown again on the recap in case captions were off. */
export const HERO_WORDS: Record<EndingId, string> = {
  truth: '"No one came for you, Tam. They chose the oil. I\u2019m sorry it took so long. You can stop calling."',
  lie: '"I\u2019m here."',
  leave: 'You turned away, and answered no one.',
}

/** What became of each person under the ending reached (B13 table, shortened). DRAFT */
export function fates(ending: EndingId, flags: Flags): { who: string; what: string }[] {
  const dorrit = !!flags.dorrit_saved
  if (ending === 'truth') {
    return [
      { who: 'Tam', what: 'Answered at last. He rests, and the echo is silent for good.' },
      { who: 'Ines', what: 'Wakes. She has lost twenty-four years.' },
      { who: 'Dorrit', what: dorrit ? 'Wakes, because her lamp was kept lit.' : 'Rests with the Quiet Ones.' },
      { who: 'Oriel', what: 'The lie is over. She dies at peace.' },
      { who: 'Silas and Marta', what: 'Hear their names once more, and lie down.' },
      { who: 'The Quiet Ones', what: 'Their voices come back for one breath. They lie down and rest.' },
      { who: 'The village', what: 'Dawn. The lamps go out, and the valley is only a valley.' },
    ]
  }
  if (ending === 'lie') {
    return [
      { who: 'Tam', what: 'Quiet for a night. Tomorrow he will ask again.' },
      { who: 'Ines', what: 'Stays a lit window who never wakes. You speak her name every night.' },
      { who: 'Dorrit', what: dorrit ? 'Stays claimed, a lamp that never wakes.' : 'Stands with the Quiet Ones.' },
      { who: 'Oriel', what: 'Released. Your voice pays now. She dies relieved.' },
      { who: 'Marta', what: 'Stands at the front of the ring, held by your voice.' },
      { who: 'You', what: 'The new Keeper. One day your own letter will go out on the Lamp Road.' },
    ]
  }
  return [
    { who: 'Tam', what: 'Told nothing. He keeps calling.' },
    { who: 'Ines', what: 'Her lamp goes out. She is taken.' },
    { who: 'Dorrit', what: dorrit ? 'Her lamp goes out. She is taken.' : 'Stands with the Quiet Ones.' },
    { who: 'Oriel', what: 'Her voice fails. She becomes a Quiet One in her chair.' },
    { who: 'The Quiet Ones', what: 'Nothing holds them now. Over the days they drift along the road, toward the lamps still lit in Dunmere and Tallow Green.' },
    { who: 'You', what: 'Safe, because it cannot hold you. It will call the false name forever.' },
  ]
}

/** The ending reached, for the recap (re-exported so the HUD needs one import). */
export const endingFor = endingOf
