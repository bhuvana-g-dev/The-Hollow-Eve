/**
 * Readable documents (slice 1, N1). Pure data, no imports from react, three or the DOM.
 * Story source: .kiro/specs/horror-village-adventure/story.md, Part B15 (owner-approved).
 * Every line is written for the torn-paper panel and shown in blood handwriting.
 */

export interface DocumentDef {
  id: string
  title: string
  /** One entry per printed line. An empty string is a blank line. */
  lines: string[]
  /** Flag set when the reader is closed after reading this document. */
  readFlag?: string
}

export const DOCUMENTS: Record<string, DocumentDef> = {
  board: {
    id: 'board',
    title: 'Notice board',
    lines: [
      'THE LAMP ROAD',
      'Tallow Green - Dunmere - Hollowdene',
      '',
      'Lamps to be lit by dusk on the Eve.',
      'Jars at every sill. Curtains drawn after.',
      'Travellers on the road after dark are the',
      "Keeper's business. Do not speak to them.",
      '',
      "By order of the Keeper's House.",
    ],
  },
  slate: {
    id: 'slate',
    title: 'A child\u2019s slate',
    lines: [
      '| | | | | | | | | | | |',
      '(small tally marks, in chalk)',
      "and underneath, in a child's letters:",
      'ONE MORE',
    ],
  },
  wynne_note: {
    id: 'wynne_note',
    title: 'A note on the sill',
    lines: [
      "Don't sleep. If it speaks, say nothing.",
      'Keep the lamp lit.',
      '',
      "If you are the Keeper's own, read this twice.",
      '(I took the pictures in Hollowdene once. I know the face.)',
      'If steps behind you copy yours, stand still.',
      'They stop.',
      'There are two on this road.',
      'The small one walks ahead. The tall one behind.',
      '',
      'The tall one only moves when you do not look.',
      'Never wait for the small one.',
      'I have never decided if it leads or lures.',
      '',
      'The voices will use a name. It is not yours.',
      'Do not turn your head.',
      '                              W.',
    ],
  },
  photo_back: {
    id: 'photo_back',
    title: 'The back of the photograph',
    lines: [
      'Telling-day, Hollowdene. Morning.',
      '(a second line in pencil, not the same hand)',
      'This one is not to be Told.',
    ],
  },
  gate_board: {
    id: 'gate_board',
    title: 'The gate board',
    lines: ['HOLLOWDENE', 'KEEP A LAMP', '', 'Hang your light so the Keeper knows you have come.'],
  },
  // ---- Stage 7 (story.md B15)
  rhyme: {
    id: 'rhyme',
    title: 'Chalk on the slate',
    lines: [
      'Tam in the well, who\u2019ll answer Tam?',
      'Not I, said the bell.',
      'Not I, said the lamp.',
      'Not I, said the Reeve,',
      'and not I, said the damp.',
    ],
  },
  register: {
    id: 'register',
    title: 'Register of the village',
    lines: [
      'Register of the village. 31 Oct 2002.',
      '',
      'Lot of the Eve, drawn by the Reeve: I. Hallam.',
      "(in pencil, not the Reeve's hand:",
      'the card was in his sleeve)',
      '',
      'Later, in a shaking hand, the ink still wet at the end:',
      'It has started. The Keeper will claim three.',
      'She has told me the order. I am first.',
      '',
      '  1. D. Pell     (school)',
      "  2. S. Varley   (the Reeve's house)",
      '  3. I. Hallam   (the house with the green door)',
      '',
      'I held the children back from the shaft. All present.',
      'Nobody answered. Nobody answer',
    ],
  },
  ledger: {
    id: 'ledger',
    title: 'The Varley ledger',
    lines: [
      '31 Oct 1871. The Tolliver boy has gone down the',
      'shaft into the sump. We have heard him since noon.',
      'The works cannot be drained to reach him without',
      'flooding the seep. A boy against a village.',
      'Ordered cast: one lid, bell-metal, bolted.',
      '"For the safety of the works."',
      '',
      '2 Nov. He has stopped calling.',
      '5 Nov. He has started again.',
    ],
  },
  lot_box: {
    id: 'lot_box',
    title: 'The Lot box',
    lines: [
      'Every card for 2002 reads HALLAM, in the same hand.', // B12
      '',
      'Under them, a folded note:',
      '',
      'I drew the third card myself.',
      'She was going to read the ledger out in the square.',
      'I thought it would only be one night.',
      'God forgive me, let it be me next.',
      '                                  S.',
    ],
  },
  sketchbook: {
    id: 'sketchbook',
    title: "Ines's sketchbook",
    lines: [
      'The last page, dated October 2002.', // B12
      '',
      'A young woman, an older woman, a baby with a lamp,',
      'and at the edge, a small barefoot boy.',
      '',
      'In pencil underneath:',
      'Tam. Not a monster. A boy.',
      'He only wants someone to say.',
    ],
  },
  // The first major revelation (story.md B15). Its date explains "Three are left" later.
  torn_page: {
    id: 'torn_page',
    title: 'The torn page',
    readFlag: 'n_read',
    lines: [
      '(the top is torn off)',
      '',
      '...so you will have read the first half,',
      'and thought it kind. It was kind.',
      'It was also a lie of leaving out.',
      '',
      'I did not ask you here to see me.',
      'I asked you here because the village needs a Keeper',
      'and I am nearly out of voice.',
      '',
      'Under the square there is a hollow,',
      'and in the hollow there is something that answers.',
      'It answers in the voice of anyone you have lost,',
      'and it keeps whatever it answers.',
      'Every lamp still lit in Hollowdene is a person I',
      'claimed from it the night it took the village.',
      "A claimed name holds only while the Keeper's voice",
      'stands behind it, and every naming costs her some.',
      'Three are left. I have spoken them for twenty-four years.',
      'My voice is going.   [stain]',
      '',
      'You were born in the house with the green door.',
      'You were to be Told at the well on the Eve, as',
      'every child here is. I took you out that afternoon,',
      'before the Telling, and left you with Greta.',
      'On my way I whispered a different name down the lid,',
      'one that belongs to nobody, so it would think',
      'the Telling done. It has been calling that name',
      'ever since, and you have never once turned your head.',
      'It cannot hold what it has no name for.',
      'That is why you can do what I cannot.',
      '',
      '[burn: three lines unreadable]',
      '',
      'If a voice speaks to you as me, do not answer.',
      'If a voice speaks to you as your mother, do not',
      'answer. [torn through]',
      '',
      'The way is under the hearth. The stone turns',
      'for three names, in the order I cl[torn]',
      '',
      'I hid this where you would only find it',
      'after you came in. I wanted you here',
      'more than I wanted you safe.',
      '',
      'Forgive me, or leave.            O.',
      '',
      '(below the signature, in smaller writing:)',
      'Written eight days before the Eve.',
    ],
  },
}

export function findDocument(id: string): DocumentDef | undefined {
  return DOCUMENTS[id]
}
