// Asset-budget check (task 3.3, requirements 15.4 and 16.3). Node built-ins only.
// Walks public/ and src/assets/, prints the largest files, and exits 1 when a file or the
// total is over its limit. Limits and evaluation live in scripts/budget-core.mjs.
import { existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { evaluateBudget, formatReport, LIMITS } from './budget-core.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIRS = ['public', 'src/assets']

function walk(dir, out) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (entry.isFile()) {
      out.push({ path: relative(root, full).split('\\').join('/'), bytes: statSync(full).size })
    }
  }
}

const files = []
for (const d of DIRS) {
  const full = join(root, d)
  if (existsSync(full)) walk(full, files)
  else console.warn(`check-budget: ${d}/ does not exist, skipped`)
}

const result = evaluateBudget(files, LIMITS)
const report = formatReport(result, LIMITS)
if (result.ok) {
  console.log(report)
} else {
  console.error(report)
  process.exitCode = 1
}
