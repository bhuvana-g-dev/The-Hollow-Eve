import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { evaluateBudget, formatBytes, formatReport, LIMITS, MB } from '../scripts/budget-core.mjs'

const limits = { perAssetBytes: 12 * MB, totalBytes: 35 * MB }

describe('asset budget', () => {
  it('uses the owner-approved limits: 35 MB in total, 12 MB (provisional) per file', () => {
    expect(LIMITS.totalBytes).toBe(35 * MB)
    expect(LIMITS.perAssetBytes).toBe(12 * MB)
  })

  it('passes at exactly the limits and fails one byte over', () => {
    const at = evaluateBudget([{ path: 'a', bytes: 12 * MB }, { path: 'b', bytes: 12 * MB }, { path: 'c', bytes: 11 * MB }],
      limits,
    )
    expect(at.ok).toBe(true)
    const file = evaluateBudget([{ path: 'a', bytes: 12 * MB + 1 }], limits)
    expect(file.ok).toBe(false)
    expect(file.overAsset).toEqual([{ path: 'a', bytes: 12 * MB + 1, overBy: 1 }])
    const total = evaluateBudget(
      [{ path: 'a', bytes: 12 * MB }, { path: 'b', bytes: 12 * MB }, { path: 'c', bytes: 11 * MB + 1 }],
      limits,
    )
    expect(total.ok).toBe(false)
    expect(total.totalOverBy).toBe(1)
  })

  it('lists the largest file first and names every offender in the report', () => {
    const r = evaluateBudget(
      [{ path: 'small', bytes: 5 }, { path: 'big', bytes: 13 * MB }, { path: 'mid', bytes: 2 * MB }],
      limits,
    )
    expect(r.largest.map((f) => f.path)).toEqual(['big', 'mid', 'small'])
    const text = formatReport(r, limits)
    expect(text).toContain('BUDGET FAILED')
    expect(text).toContain('big is 13.00 MB')
    expect(text).toContain('by 1.00 MB')
  })

  it('formats sizes', () => {
    expect(formatBytes(988)).toBe('988 B')
    expect(formatBytes(5_701_872)).toBe('5.70 MB')
  })

  // **Validates: Requirements 16.3**
  it('ok is exactly "no file over and total not over" for any file set', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 16 * MB }), { maxLength: 8 }),
        (sizes) => {
          const files = sizes.map((bytes, i) => ({ path: `f${i}`, bytes }))
          const r = evaluateBudget(files, limits)
          const sum = sizes.reduce((a, b) => a + b, 0)
          expect(r.totalBytes).toBe(sum)
          expect(r.ok).toBe(sizes.every((s) => s <= limits.perAssetBytes) && sum <= limits.totalBytes)
        },
      ),
    )
  })
})
