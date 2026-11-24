// Enforces the steering rule in `.kiro/steering/project.md`: `src/core/` is pure TypeScript.
// No react, three, howler or DOM imports, and no imports that reach out of `src/core/`.
import { describe, expect, it } from 'vitest'

const sources = import.meta.glob('../src/core/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const files: [string, string][] = Object.entries(sources).map(([path, src]) => [
  path.replace('../src/core/', ''),
  src,
])

/** Every module specifier in `import ... from '...'`, `export ... from '...'` and `import('...')`. */
function specifiers(src: string): string[] {
  const out: string[] = []
  const re = /(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/gm
  for (let m = re.exec(src); m; m = re.exec(src)) out.push(m[1])
  return out
}

describe('src/core purity', () => {
  it('has core modules to check', () => {
    expect(files.length).toBeGreaterThan(0)
  })

  it.each(files)('%s imports only sibling core modules', (file, src) => {
    const bad = specifiers(src).filter((s) => !s.startsWith('./'))
    expect(bad, `${file} must not import ${bad.join(', ')}`).toEqual([])
  })

  it('catches a forbidden import', () => {
    const sample = "import * as THREE from 'three'\nimport { x } from './flags'\nexport { y } from '../state/store'"
    expect(specifiers(sample).filter((s) => !s.startsWith('./'))).toEqual(['three', '../state/store'])
  })
})
