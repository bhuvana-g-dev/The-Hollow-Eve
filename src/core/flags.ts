import { COMPOSITES, INTERACTABLES, TASKS, type InteractDef, type Task, type Zone } from './content'

export type Flags = Readonly<Record<string, true>>

/**
 * Set a flag and any composite flags it completes.
 * Returns the new flags and the flags that were newly set (in order).
 * Setting a flag that is already set changes nothing.
 */
export function applyFlag(flags: Flags, flag: string): { flags: Flags; added: string[] } {
  if (flags[flag]) return { flags, added: [] }
  const next: Record<string, true> = { ...flags, [flag]: true }
  const added = [flag]
  let changed = true
  while (changed) {
    changed = false
    for (const [composite, parts] of Object.entries(COMPOSITES)) {
      if (!next[composite] && parts.every((p) => next[p])) {
        next[composite] = true
        added.push(composite)
        changed = true
      }
    }
  }
  return { flags: next, added }
}

export interface TaskView {
  task: Task
  doneSteps: boolean[]
  doneCount: number
  complete: boolean
}

/** Index of the first task that still has an undone step, or TASKS.length when all are done. */
export function activeTaskIndex(flags: Flags): number {
  const i = TASKS.findIndex((t) => !t.steps.every((s) => flags[s.flag]))
  return i === -1 ? TASKS.length : i
}

export function taskView(task: Task, flags: Flags): TaskView {
  const doneSteps = task.steps.map((s) => !!flags[s.flag])
  const doneCount = doneSteps.filter(Boolean).length
  return { task, doneSteps, doneCount, complete: doneCount === task.steps.length }
}

export interface InteractResult {
  ok: boolean
  text?: string
  setFlag?: string
  give?: string
  consume?: string
  opens?: InteractDef['opens']
  doc?: string
  fx?: InteractDef['fx']
}

/**
 * Whether a zone may fire: its flag is not set yet and every flag it requires is set.
 * Plain loop, no allocation, so the controller can call it every frame.
 */
export function zoneReady(zone: Zone, flags: Flags): boolean {
  if (flags[zone.flag]) return false
  const req = zone.requires
  if (req) for (let i = 0; i < req.length; i++) if (!flags[req[i]]) return false
  return true
}

/** Text of the first mandatory sub-objective still missing for a step, for a caption. */
export function missingSubText(stepFlag: string, flags: Flags): string | null {
  for (const t of TASKS) {
    for (const s of t.steps) {
      if (s.flag !== stepFlag || !s.subs) continue
      for (const sub of s.subs) if (!sub.optional && !flags[sub.flag]) return sub.text
    }
  }
  return null
}

/** Whether an interactable currently offers a prompt. */
export function isAvailable(def: InteractDef, flags: Flags): boolean {
  if (def.hiddenWhen && flags[def.hiddenWhen]) return false
  if (def.shownWhen && !flags[def.shownWhen]) return false
  return true
}

/** Decide what an interaction does. Pure: the caller applies the result. */
export function resolveInteraction(
  def: InteractDef,
  flags: Flags,
  inventory: readonly string[],
): InteractResult {
  if (!isAvailable(def, flags)) return { ok: false }
  if (def.requires && !inventory.includes(def.requires.item)) {
    return { ok: false, text: def.requires.refusal }
  }
  return {
    ok: true,
    text: def.text,
    setFlag: def.setFlag,
    give: def.give,
    consume: def.consume,
    opens: def.opens,
    doc: def.doc,
    fx: def.fx,
  }
}

export function findInteractable(id: string): InteractDef | undefined {
  return INTERACTABLES.find((i) => i.id === id)
}
