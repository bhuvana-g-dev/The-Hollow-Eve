/**
 * Stage 9 words (story.md B15): the dialogue with Oriel, the borrowed voices of the Chorus,
 * and the epilogue cards. Pure data. B15's short paper lines are joined into sentences.
 */

/** The false name is never shown as text (B14): always this smear. */
export const SMEAR = '\u2592\u2592\u2592\u2592'

/**
 * Split a line on the smear marker, for drawing (B14: "The false name is always shown as a
 * smeared blood mark and never as text"). Text parts are strings; each `null` is one smear.
 */
export function splitSmear(text: string): (string | null)[] {
  const out: (string | null)[] = []
  const parts = text.split(SMEAR)
  for (let i = 0; i < parts.length; i++) {
    if (i > 0) out.push(null)
    if (parts[i]) out.push(parts[i])
  }
  return out
}

/** Silas, for one breath (B13 ending A; B15 "Voices of the Answer"). */
export const SILAS_LINE = '"It was only meant to be one night."'

export interface TalkTopic {
  ask: string
  answer: string[]
  /** Must be asked before "Let her finish" is offered (slice 11: the mother reveal is never skipped). */
  required?: true
}

export interface TalkReply {
  say: string
  answer: string[]
}

/** Dialogue with Oriel (B15, `f_oriel`). */
export const ORIEL_TALK = {
  speaker: 'Oriel',
  opening: [
    'You came the slow way. Good.',
    'Say nothing to the rest of them. They only want a reply.',
    'I only want you to listen. Little lamp.',
  ],
  topics: [
    {
      ask: 'Why did you lie?',
      answer: ['I did not lie. I left it out.', 'It is the same thing and I have told myself otherwise for twelve years.'],
    },
    {
      ask: 'Where is my mother?',
      required: true,
      answer: [
        'In the window. The lamp is for her.',
        'I claimed her the night it took the village, and I have spoken her name every night since.',
        'If you tell him the truth, I do not know what becomes of her lamp.',
        'I was afraid. I am still afraid.',
      ],
    },
    {
      ask: 'Who is the boy?',
      answer: ['Tam. Eight years old. Nobody came for him.', 'Every Keeper told him they would.'],
    },
    {
      ask: 'The boy brought the letter.',
      answer: [
        'He wanted to. On the Eve the lamps are doors, and he can carry what I give him.',
        'He wrote a word on the toll ledger. I did not ask him to.',
      ],
    },
  ] as TalkTopic[],
  /** After all the questions she wishes to answer. */
  closing: ['Take the chair, little lamp. Tell him you are here.', 'Every Keeper has. It is easy, and the lamps stay lit.'],
  replies: [
    { say: 'No.', answer: ['Then you are braver than I am.'] },
    { say: 'Is that all?', answer: ['It is all it ever was.'] },
    { say: '...', answer: [] },
  ] as TalkReply[],
}

/** "Let her finish" is offered only once every required question has been asked (slice 11). */
export function canLetHerFinish(asked: readonly number[]): boolean {
  return ORIEL_TALK.topics.every((t, i) => !t.required || asked.includes(i))
}

/**
 * The voices of the Answer, spoken by the Chorus (B15). Every one is borrowed. None says
 * "little lamp": that is how the hero can tell Oriel's real voice from them (R1, R2).
 */
export const VOICES: ReadonlyArray<{ who: string; line: string }> = [
  { who: 'Mother', line: `"Come here, ${SMEAR}. You're cold."` },
  { who: 'Gran', line: `"${SMEAR}, it's Gran. Take my hand."` },
  { who: 'Greta', line: `"Come in out of the rain, ${SMEAR}."` },
  { who: 'Dorrit', line: `"All present. ${SMEAR}? All present."` },
  { who: 'Silas', line: SILAS_LINE },
]

/** Tam at the pit (B15). He borrows nobody, so he uses no name. */
export const TAM_ASKS = '"Is somebody there?"'

export type EndingId = 'truth' | 'lie' | 'leave'

/** The flag each ending sets (B16 N14). */
export const ENDING_FLAGS: Record<EndingId, string> = {
  truth: 'ending_truth',
  lie: 'ending_lie',
  leave: 'ending_leave',
}

/** Epilogue cards (B15). `afterMs` waits for the ending's captions to finish (REACTIONS). */
export const EPILOGUES: Record<EndingId, { title: string; lines: string[]; afterMs: number }> = {
  truth: {
    title: 'The Answer',
    lines: ['Dawn. The rain has stopped.', 'In the doorway of the house with the green door,', 'someone says your name.', '____'],
    afterMs: 35000,
  },
  lie: {
    title: 'The Keeper',
    lines: ['The lamps are lit. Ines sleeps in her window.', 'Every night you say her name.', 'The road is open. Someone is coming, slowly,', 'keeping to the lamps.'],
    afterMs: 13500,
  },
  leave: {
    title: 'The Road',
    lines: ['You never answered. You never told him.', 'It never stopped asking.'],
    afterMs: 15000,
  },
}

/** Which ending the flags describe, if any. */
export function endingOf(flags: Readonly<Record<string, true>>): EndingId | null {
  for (const id of ['truth', 'lie', 'leave'] as const) if (flags[ENDING_FLAGS[id]]) return id
  return null
}
