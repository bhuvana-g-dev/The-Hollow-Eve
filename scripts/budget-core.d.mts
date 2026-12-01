export const MB: number
export interface BudgetLimits {
  perAssetBytes: number
  totalBytes: number
}
export interface SizedFile {
  path: string
  bytes: number
}
export interface BudgetResult {
  ok: boolean
  totalBytes: number
  largest: SizedFile[]
  overAsset: (SizedFile & { overBy: number })[]
  totalOverBy: number
}
export const LIMITS: Readonly<BudgetLimits>
export function formatBytes(bytes: number): string
export function evaluateBudget(files: SizedFile[], limits?: BudgetLimits): BudgetResult
export function formatReport(result: BudgetResult, limits?: BudgetLimits, top?: number): string
