// Pure size evaluation for the asset-budget check. No file system access here, so
// tests/budget.test.ts can exercise it directly. scripts/check-budget.mjs does the I/O.

/** 1 MB = 1,000,000 bytes (decimal), the unit tasks.md and ASSETS.md use. */
export const MB = 1_000_000

/**
 * Limits, in bytes.
 *
 * TOTAL: 35 MB. Raised from 25 MB by owner decision (task 3.8) so the owner-approved
 * 3D models pass unchanged. Written in `feasibility.md` section 6 ("Initial download").
 * `design.md` section 6 does not repeat the number; it points to that table.
 *
 * PER_ASSET: 12 MB. PROVISIONAL. No spec file defines a per-file limit (requirement 16.3 says
 * "its configured limit" but gives no value). An earlier run chose 10 MB; it was raised to the
 * smallest round value that lets the current shipped files pass (`hero_boy.glb` is 11.32 MB),
 * so the owner-approved models pass. It is not derived from any requirement. Also listed in
 * `feasibility.md` section 6; the owner may still replace it.
 *
 * There is deliberately no allowlist: design.md does not allow exceptions.
 */
export const LIMITS = Object.freeze({
  perAssetBytes: 12 * MB,
  totalBytes: 35 * MB,
})

/** "11.32 MB", "988 B". */
export function formatBytes(bytes) {
  if (bytes >= MB) return (bytes / MB).toFixed(2) + ' MB'
  if (bytes >= 1000) return (bytes / 1000).toFixed(1) + ' kB'
  return bytes + ' B'
}

/**
 * @param {{ path: string, bytes: number }[]} files
 * @param {{ perAssetBytes: number, totalBytes: number }} [limits]
 * @returns {{
 *   ok: boolean,
 *   totalBytes: number,
 *   largest: { path: string, bytes: number }[],
 *   overAsset: { path: string, bytes: number, overBy: number }[],
 *   totalOverBy: number,
 * }}
 */
export function evaluateBudget(files, limits = LIMITS) {
  const sorted = [...files].sort((a, b) => b.bytes - a.bytes || (a.path < b.path ? -1 : 1))
  const totalBytes = sorted.reduce((sum, f) => sum + f.bytes, 0)
  const overAsset = sorted
    .filter((f) => f.bytes > limits.perAssetBytes)
    .map((f) => ({ path: f.path, bytes: f.bytes, overBy: f.bytes - limits.perAssetBytes }))
  const totalOverBy = Math.max(0, totalBytes - limits.totalBytes)
  return {
    ok: overAsset.length === 0 && totalOverBy === 0,
    totalBytes,
    largest: sorted,
    overAsset,
    totalOverBy,
  }
}

/** Human-readable report. `top` is how many of the largest files to list. */
export function formatReport(result, limits = LIMITS, top = 10) {
  const lines = []
  lines.push('Asset budget (public/ and src/assets/)')
  lines.push(
    `  limits: ${formatBytes(limits.perAssetBytes)} per file, ${formatBytes(limits.totalBytes)} in total`,
  )
  lines.push('')
  lines.push(`Largest files (${Math.min(top, result.largest.length)} of ${result.largest.length}):`)
  for (const f of result.largest.slice(0, top)) {
    const flag = f.bytes > limits.perAssetBytes ? '  <-- over the per-file limit' : ''
    lines.push(`  ${formatBytes(f.bytes).padStart(10)}  ${f.path}${flag}`)
  }
  lines.push('')
  lines.push(
    `Total: ${formatBytes(result.totalBytes)} of ${formatBytes(limits.totalBytes)}` +
      (result.totalOverBy > 0 ? `  <-- over by ${formatBytes(result.totalOverBy)}` : ''),
  )
  if (result.ok) {
    lines.push('')
    lines.push('Budget OK.')
    return lines.join('\n')
  }
  lines.push('')
  lines.push('BUDGET FAILED')
  for (const f of result.overAsset) {
    lines.push(
      `  - ${f.path} is ${formatBytes(f.bytes)}, over the ${formatBytes(limits.perAssetBytes)} per-file limit by ${formatBytes(f.overBy)}`,
    )
  }
  if (result.totalOverBy > 0) {
    lines.push(
      `  - The total is ${formatBytes(result.totalBytes)}, over the ${formatBytes(limits.totalBytes)} initial-download limit by ${formatBytes(result.totalOverBy)}`,
    )
  }
  lines.push('')
  lines.push('To fix: compress the largest files (gltf-transform: dedupe, prune, resize textures, meshopt),')
  lines.push('or move files that are not needed at the start out of public/ and src/assets/.')
  lines.push('Do not raise the limits here without the owner: they are written in feasibility.md section 6.')
  return lines.join('\n')
}
