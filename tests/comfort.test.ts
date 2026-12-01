// Task 2.8 comfort pass: the pure parts. Contrast arithmetic, the paper palette and flash rate.
// The browser checks (keyboard, focus, text size, getAnimations) are probe scripts, see tasks.md.
import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { contrastRatio, hex, over, requiredRatio, type Rgb } from '../src/core/contrast'
import { THUNDER_SOFT_MS, THUNDER_STRONG_MS, flattenFx, thunderLevel, thunderMayFlash } from '../src/core/fxlogic'
import { captionMs, captionShown, isWorthKeeping, logHeard } from '../src/core/captions'
import { INTERACTABLES, REACTIONS } from '../src/core/content'
import { flickerFactor } from '../src/scene/fx'

const rgb = fc.tuple(fc.integer({ min: 0, max: 255 }), fc.integer({ min: 0, max: 255 }), fc.integer({ min: 0, max: 255 }))

describe('contrast arithmetic', () => {
  it('knows the extremes', () => {
    expect(contrastRatio(hex('#000'), hex('#fff'))).toBeCloseTo(21, 5)
    expect(contrastRatio(hex('#777'), hex('#777'))).toBeCloseTo(1, 5)
  })

  it('is symmetric and between 1 and 21 (**Validates: Requirement 12.5**)', () => {
    fc.assert(
      fc.property(rgb, rgb, (a, b) => {
        const r = contrastRatio(a, b)
        expect(r).toBeCloseTo(contrastRatio(b, a), 9)
        expect(r).toBeGreaterThanOrEqual(1)
        expect(r).toBeLessThanOrEqual(21.0001)
      }),
    )
  })

  it('over() with alpha 0 is the background and with alpha 1 the foreground', () => {
    fc.assert(
      fc.property(rgb, rgb, (f, b) => {
        expect(over(f, 0, b)).toEqual([...b])
        expect(over(f, 1, b)).toEqual([...f])
      }),
    )
  })

  it('asks 3:1 for large text and 4.5:1 otherwise', () => {
    expect(requiredRatio(24)).toBe(3)
    expect(requiredRatio(20)).toBe(4.5)
    expect(requiredRatio(19, true)).toBe(3)
  })
})

describe('the paper palette (requirement 12.5)', () => {
  // Copies of colours in src/styles. The darkest paper text sits on: the end of the `.paper`
  // gradient (#cdb585) under its grain at 30% (colour #4c3314). Calibrated against the browser probe
  // (.smoke/c28-contrast-results.json): blood ink measured 4.76 to 5.13 at the 5th percentile, this model gives 4.85.
  const PAPER_DARKEST = over(hex('#4c3314'), 0.3, hex('#cdb585'))
  const INK = hex('#4a1012')

  it('blood ink holds 4.5:1 on the darkest paper', () => {
    expect(contrastRatio(INK, PAPER_DARKEST)).toBeGreaterThanOrEqual(4.5)
  })

  it('the done-step ink is the blood ink (the paler #5a1f20 was 4.0:1 on this paper)', () => {
    expect(contrastRatio(hex('#5a1f20'), PAPER_DARKEST)).toBeLessThan(4.5)
    expect(contrastRatio(INK, PAPER_DARKEST)).toBeGreaterThanOrEqual(4.5)
  })

  it('pencil on the map holds 4.5:1 on the darkest paper', () => {
    expect(contrastRatio(hex('#2b2622'), PAPER_DARKEST)).toBeGreaterThanOrEqual(4.5)
  })

  it('the focus ring is 3:1 against paper (dark) and against the dark scene (pale)', () => {
    expect(contrastRatio(hex('#1b0506'), PAPER_DARKEST)).toBeGreaterThanOrEqual(3)
    expect(contrastRatio(hex('#f7ebc8'), hex('#000000'))).toBeGreaterThanOrEqual(3)
  })

  it('the caption and the hush word hold their ratio on an 80% plate even over a white flash', () => {
    const plate = over(hex('#080000'), 0.8, hex('#ffffff'))
    expect(contrastRatio(hex('#ee8a8a'), plate)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(hex('#f08a8a'), plate)).toBeGreaterThanOrEqual(3)
  })
})

describe('every text and background pair in the CSS (task 2.8, requirement 12.5)', () => {
  // [name, text, background, needed]. Colours are copies of src/styles/*.css; when one changes, change it here.
  const PAPER = over(hex('#4c3314'), 0.3, hex('#cdb585')) // darkest paper under text, see above
  const MAP_PAPER = over(hex('#4c3314'), 0.3, hex('#dbc79a'))
  const plateOver = (c: string) => over(hex('#080000'), 0.8, hex(c)) // 80% plate over black, white flash or pale lightning
  const pairs: [string, Rgb, Rgb, number][] = [
    ['blood ink on paper (.paper .blood, .scrap, .diary-sticker, .tbtn)', hex('#4a1012'), PAPER, 4.5],
    ['done step (same ink, struck through)', hex('#4a1012'), PAPER, 4.5],
    ['hint text and small notes (full strength, no opacity)', hex('#4a1012'), PAPER, 4.5],
    ['optional sub-step (opacity removed)', hex('#4a1012'), PAPER, 4.5],
    ['diary done list (#55090a)', hex('#55090a'), PAPER, 4.5],
    ['revelation line (#5a0000)', hex('#5a0000'), PAPER, 4.5],
    ['pencil on the old map', hex('#2b2622'), MAP_PAPER, 4.5],
    ['map title (large)', hex('#3a1a10'), MAP_PAPER, 3],
    ['button label', hex('#ecdcb2'), hex('#2c1b14'), 4.5],
    ['button label, bottom of gradient', hex('#ecdcb2'), hex('#170d09'), 4.5],
    ['button label hover or focus', hex('#f8ecc8'), hex('#3d2519'), 4.5],
    ['danger button label', hex('#ecdcb2'), hex('#4a1a14'), 4.5],
    ['caption on plate over black', hex('#e8dcc8'), plateOver('#000000'), 4.5],
    ['caption on plate over a white flash', hex('#e8dcc8'), plateOver('#ffffff'), 4.5],
    ['prompt on plate over a white flash', hex('#ee8a8a'), plateOver('#ffffff'), 4.5],
    ['lantern and camera hint on plate over a white flash', hex('#e8bcae'), plateOver('#ffffff'), 4.5],
    ['Hush word (large) on plate over a white flash', hex('#f08a8a'), plateOver('#ffffff'), 3],
    ['Hush strike ticks (graphic) over black', hex('#e05a5a'), plateOver('#000000'), 3],
    ['Hush strike ticks (graphic) over a white flash', hex('#e05a5a'), plateOver('#ffffff'), 3],
    ['Hush strike ticks (graphic) over pale lightning', hex('#e05a5a'), plateOver('#dce6ff'), 3],
    ['centre note title (large) on the dark screen', hex('#c43a3a'), hex('#1a0c0c'), 3],
    ['body text on the dark screen', hex('#e8dcc8'), hex('#000000'), 4.5],
    ['map label on its halo', hex('#7a0a0a'), hex('#efe3c0'), 4.5],
    ['map chip', hex('#7a0a0a'), over(hex('#efe3c0'), 0.85, PAPER), 4.5],
    ['map zoom button glyph (large)', hex('#7a0a0a'), over(hex('#efe3c0'), 0.95, PAPER), 3],
    ['focus ring (dark) on paper', hex('#1b0506'), PAPER, 3],
    ['focus ring (pale) on the dark scene', hex('#f7ebc8'), hex('#000000'), 3],
    ['focus ring (pale) on a mid grey scene', hex('#f7ebc8'), hex('#606060'), 3],
    ['focus ring (pale) around a dark button', hex('#f7ebc8'), hex('#170d09'), 3],
    ['focus ring (dark) outside that pale rim', hex('#1b0506'), hex('#f7ebc8'), 3],
  ]

  for (const [name, fg, bg, need] of pairs) {
    it(`${name} holds ${need}:1`, () => {
      expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(need)
    })
  }

  it('a disabled button is dimmed but still readable (0.65; it was 0.45)', () => {
    const label = (a: number) => contrastRatio(over(hex('#ecdcb2'), a, PAPER), over(hex('#2c1b14'), a, PAPER))
    expect(label(0.65)).toBeGreaterThanOrEqual(3)
    expect(label(0.65)).toBeGreaterThan(label(0.45))
  })
})

describe('captions (requirement 10.8, task 2.8)', () => {
  it('are drawn only with subtitles on, and never for an empty line', () => {
    expect(captionShown({ text: 'The knock comes back.' }, true)).toBe(true)
    expect(captionShown({ text: 'The knock comes back.' }, false)).toBe(false)
    expect(captionShown(null, true)).toBe(false)
    expect(captionShown({ text: '   ' }, true)).toBe(false)
  })

  it('turning subtitles off still keeps every story line for the diary', () => {
    fc.assert(
      fc.property(fc.array(fc.string({ minLength: 1, maxLength: 60 }), { maxLength: 30 }), (lines) => {
        // The log is written when a line is shown, whatever the setting (store.showCaption); logHeard has no setting.
        let log: string[] = []
        for (const l of lines) log = logHeard(log, l)
        for (const l of lines.filter(isWorthKeeping)) expect(log).toContain(l)
      }),
    )
  })

  it('every caption in the content stays long enough to read, at 20 characters a second or slower', () => {
    const texts: string[] = []
    for (const list of Object.values(REACTIONS)) for (const fx of flattenFx(list ?? [])) if (fx.kind === 'say') texts.push(fx.text)
    for (const it of INTERACTABLES) {
      if (it.text) texts.push(it.text)
      if (it.requires) texts.push(it.requires.refusal)
    }
    expect(texts.length).toBeGreaterThan(20)
    const tooFast = texts.filter((t) => t.length / (captionMs(t) / 1000) > 20)
    expect(tooFast).toEqual([])
  })
})

describe('CSS flashes stay under three per second and switch off (requirement 9.6, task 2.8)', async () => {
  // Vitest hands CSS imports back empty (even with ?raw), so the files are read from disk. There are no
  // Node typings in this project, hence the loose type and the non-literal module name.
  const nodeFs = 'node:fs'
  const { readFileSync } = (await import(/* @vite-ignore */ nodeFs)) as { readFileSync(url: URL, encoding: 'utf8'): string }
  const css = (name: string) => readFileSync(new URL(`../src/styles/${name}`, import.meta.url), 'utf8')

  /** The opacity stops of `@keyframes name`, as [percent, opacity], sorted. */
  function stops(src: string, name: string): [number, number][] {
    const at = src.indexOf(`@keyframes ${name} {`)
    expect(at).toBeGreaterThan(-1)
    let depth = 0
    let end = at
    for (let i = src.indexOf('{', at); i < src.length; i++) {
      if (src[i] === '{') depth++
      if (src[i] === '}' && --depth === 0) {
        end = i
        break
      }
    }
    const body = src.slice(src.indexOf('{', at) + 1, end)
    const out: [number, number][] = []
    for (const m of body.matchAll(/([\d.%,\s]+)\{\s*opacity:\s*([\d.]+);?\s*\}/g)) {
      for (const p of m[1].split(',')) if (p.trim()) out.push([parseFloat(p), parseFloat(m[2])])
    }
    return out.sort((a, b) => a[0] - b[0])
  }

  /** Times (s) at which the opacity rises through `level`, over `cycles` repeats of a `dur` s animation. */
  function risesAt(pts: [number, number][], dur: number, level: number, cycles: number): number[] {
    const out: number[] = []
    for (let c = 0; c < cycles; c++) {
      for (let i = 1; i < pts.length; i++) {
        const [p0, o0] = pts[i - 1]
        const [p1, o1] = pts[i]
        if (o0 < level && o1 >= level) out.push(c * dur + ((p0 + ((level - o0) / (o1 - o0)) * (p1 - p0)) / 100) * dur)
      }
    }
    return out
  }

  const worstSecond = (times: number[]) => Math.max(0, ...times.map((t) => times.filter((u) => u >= t && u < t + 1).length))

  it('the first-page lightning: two flashes, once, well under three in any second', () => {
    const hud = css('hud.css')
    const dur = parseFloat(/\.intro-flash\s*\{[^}]*animation:\s*lightning\s+([\d.]+)s/.exec(hud)![1])
    const flashes = risesAt(stops(hud, 'lightning'), dur, 0.2, 1)
    expect(flashes.length).toBe(2)
    expect(worstSecond(flashes)).toBeLessThanOrEqual(3)
  })

  it('the title lightning: two flashes then a long gap, repeated', () => {
    const t = css('title.css')
    const dur = parseFloat(/\.tc-flash\s*\{[^}]*animation:\s*tc-lightning\s+([\d.]+)s/.exec(t)![1])
    const flashes = risesAt(stops(t, 'tc-lightning'), dur, 0.2, 4)
    expect(flashes.length).toBe(8)
    expect(worstSecond(flashes)).toBeLessThanOrEqual(3)
  })

  it('the title lantern flame dips fewer than three times a second', () => {
    const t = css('title.css')
    const dur = parseFloat(/\.tc-flame\s*\{\s*animation:\s*tc-flicker\s+([\d.]+)s/.exec(t)![1])
    const rises = risesAt(stops(t, 'tc-flicker'), dur, 0.6, 6)
    expect(worstSecond(rises)).toBeLessThanOrEqual(3)
  })

  it('"Light flicker" off removes the first-page lightning, the title lightning, the flame and the candle', () => {
    const p = css('paper.css')
    expect(p).toMatch(/\.noflash \.intro-flash[^{]*\{\s*display:\s*none/)
    expect(p).toMatch(/\.tc\.noflash \.tc-flash[^{]*\{\s*display:\s*none/)
    expect(p).toMatch(/\.tc\.noflash \.tc-flame,\s*\.noflash \.diary-sheet \.paper\s*\{\s*animation:\s*none/)
  })
})

describe('flash rate (requirement 9.6: at most three per second)', () => {
  /** Count off-to-on steps of a signal sampled every millisecond in [from, from + 1000). */
  const rises = (f: (t: number) => boolean, from: number) => {
    let n = 0
    let prev = f(from)
    for (let t = from + 1; t < from + 1000; t++) {
      const cur = f(t)
      if (cur && !prev) n++
      prev = cur
    }
    return n + (f(from) ? 1 : 0)
  }

  it('thunder: two quick flashes, or one soft one with reduce-flicker', () => {
    expect(THUNDER_STRONG_MS.length).toBeLessThanOrEqual(3)
    expect(thunderLevel(-5, false)).toBe(0)
    expect(thunderLevel(50, false)).toBe(2)
    expect(thunderLevel(150, false)).toBe(0)
    expect(thunderLevel(300, false)).toBe(2)
    expect(thunderLevel(900, false)).toBe(0)
    expect(thunderLevel(10, true)).toBe(1)
    expect(thunderLevel(THUNDER_SOFT_MS + 1, true)).toBe(0)
    // Never a strong flash with reduce-flicker.
    for (let t = 0; t < 2000; t += 5) expect(thunderLevel(t, true)).not.toBe(2)
  })

  it('two thunders less than a second apart do not both flash (4 flashes would break the limit)', () => {
    expect(thunderMayFlash(5000, 0)).toBe(true)
    expect(thunderMayFlash(5000, 4500)).toBe(false)
    expect(thunderMayFlash(5000, 4000)).toBe(true)
    // Whatever the request times, flashes of the thunders that are let through stay within three per second.
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 1, max: 6000 }), { minLength: 1, maxLength: 12 }), (asks) => {
        let last = 0
        const flashes: number[] = []
        for (const at of [...asks].sort((a, b) => a - b)) {
          if (!thunderMayFlash(at, last)) continue
          last = at
          for (const [a] of THUNDER_STRONG_MS) flashes.push(at + a)
        }
        for (const t of flashes) expect(flashes.filter((u) => u >= t && u < t + 1000).length).toBeLessThanOrEqual(3)
      }),
    )
  })

  it('thunder never flashes more than three times in any second', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 3000 }), fc.boolean(), (from, reduce) => {
        expect(rises((t) => thunderLevel(t, reduce) === 2, from)).toBeLessThanOrEqual(3)
      }),
    )
  })

  it('a flickering light with reduce-flicker is slow, shallow and never dark', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100000 }), (from) => {
        const bright = (t: number) => flickerFactor(t, Infinity, true) > 0.675
        expect(rises(bright, from)).toBeLessThanOrEqual(3)
      }),
    )
    for (let t = 0; t < 5000; t += 7) {
      const k = flickerFactor(t, Infinity, true)
      expect(k).toBeGreaterThanOrEqual(0.3)
      expect(k).toBeLessThanOrEqual(1)
    }
  })
})
