import type {
  Candidate,
  Department,
  Employee,
  Job,
  LeaveRequest,
  Payslip,
  StageId,
  TimeEntry,
} from './types'
import { STAGES } from './stages'
import { DASHBOARD_SERIES } from './mock'

// ---- Employees ----------------------------------------------------------

export interface EmployeeFilters {
  query?: string
  departmentId?: number | ''
  status?: string
  contract?: string
}

export function searchEmployees(list: Employee[], query: string): Employee[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (e) =>
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.role.toLowerCase().includes(q)
  )
}

export function filterEmployees(list: Employee[], f: EmployeeFilters): Employee[] {
  let out = list
  if (f.query) out = searchEmployees(out, f.query)
  if (f.departmentId) out = out.filter((e) => e.departmentId === Number(f.departmentId))
  if (f.status) out = out.filter((e) => e.status === f.status)
  if (f.contract) out = out.filter((e) => e.contract === f.contract)
  return out
}

/** Client-side pagination helper. */
export function paginate<T>(list: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return list.slice(start, start + pageSize)
}

export function departmentName(departments: Department[], id: number): string {
  return departments.find((d) => d.id === id)?.name ?? '—'
}

export function managerName(employees: Employee[], id: number | null): string {
  if (id == null) return '—'
  return employees.find((e) => e.id === id)?.name ?? '—'
}

export function employeeById(employees: Employee[], id: number): Employee | undefined {
  return employees.find((e) => e.id === id)
}

// ---- Candidates / ATS ---------------------------------------------------

/** Candidates grouped by stage id, preserving stage order. Optionally filter by job. */
export function candidatesByStage(list: Candidate[], jobId?: number | ''): Record<StageId, Candidate[]> {
  const out = {} as Record<StageId, Candidate[]>
  for (const s of STAGES) out[s.id] = []
  for (const c of list) {
    if (jobId && c.jobId !== Number(jobId)) continue
    ;(out[c.stage] ??= []).push(c)
  }
  return out
}

export function jobTitle(jobs: Job[], id: number): string {
  return jobs.find((j) => j.id === id)?.title ?? '—'
}

// ---- Jobs (public careers filters) --------------------------------------

export interface JobFilters {
  query?: string
  departmentId?: number | ''
  mode?: string
  status?: string
}

export function filterJobs(list: Job[], f: JobFilters): Job[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter((j) => j.title.toLowerCase().includes(q) || j.summary.toLowerCase().includes(q))
  }
  if (f.departmentId) out = out.filter((j) => j.departmentId === Number(f.departmentId))
  if (f.mode) out = out.filter((j) => j.mode === f.mode)
  if (f.status) out = out.filter((j) => j.status === f.status)
  return out
}

export function candidateCount(candidates: Candidate[], jobId: number): number {
  return candidates.filter((c) => c.jobId === jobId).length
}

// ---- Time & leave -------------------------------------------------------

export function timeEntriesByPeriod(list: TimeEntry[], from?: string, to?: string): TimeEntry[] {
  return list.filter((e) => (!from || e.date >= from) && (!to || e.date <= to))
}

export function pendingRequests(requests: LeaveRequest[]): LeaveRequest[] {
  return requests.filter((r) => r.status === 'pending')
}

// ---- Payslips -----------------------------------------------------------

export function payslipsByPeriod(list: Payslip[], period: string): Payslip[] {
  return list.filter((p) => p.period === period)
}

export function payrollTotal(list: Payslip[], period: string): number {
  return payslipsByPeriod(list, period).reduce((s, p) => s + p.net, 0)
}

// ---- Derived dashboard metrics -----------------------------------------

export interface HrMetrics {
  headcount: number
  /** annualized turnover % over the dashboard period */
  turnover: number
  /** absenteeism % over the recorded period */
  absenteeism: number
  /** current-month net payroll cost */
  payrollCost: number
}

export function headcount(employees: Employee[]): number {
  return employees.filter((e) => e.status !== 'terminated').length
}

/** Turnover = terminations over the period / average headcount, as a %. */
export function turnover(employees: Employee[]): number {
  const terminations = DASHBOARD_SERIES.terminations.reduce((s, n) => s + n, 0)
  const avgHead = DASHBOARD_SERIES.headcount.reduce((s, n) => s + n, 0) / DASHBOARD_SERIES.headcount.length
  void employees
  return Math.round((terminations / avgHead) * 100)
}

/** Absenteeism = absent entries / total entries, as a %. */
export function absenteeism(entries: TimeEntry[]): number {
  if (entries.length === 0) return 0
  const absent = entries.filter((e) => e.status === 'absent').length
  return Math.round((absent / entries.length) * 1000) / 10
}

export function computeMetrics(
  employees: Employee[],
  entries: TimeEntry[],
  payslips: Payslip[],
  period: string
): HrMetrics {
  return {
    headcount: headcount(employees),
    turnover: turnover(employees),
    absenteeism: absenteeism(entries),
    payrollCost: payrollTotal(payslips, period),
  }
}

/** Active headcount by department, for the donut chart. */
export function headByDepartment(employees: Employee[], departments: Department[]) {
  return departments.map((d) => ({
    department: d,
    count: employees.filter((e) => e.departmentId === d.id && e.status !== 'terminated').length,
  }))
}

/** Hires vs terminations series for the dashboard column chart. */
export function hiresVsTerminations() {
  return {
    categories: DASHBOARD_SERIES.categories,
    hires: DASHBOARD_SERIES.hires,
    terminations: DASHBOARD_SERIES.terminations,
  }
}

export function headcountSeries() {
  return { categories: DASHBOARD_SERIES.categories, values: DASHBOARD_SERIES.headcount }
}

/** Employees whose birthday falls in the given month (0-indexed; defaults to now). */
export function birthdays(employees: Employee[], month = new Date().getMonth()): Employee[] {
  return employees
    .filter((e) => e.status !== 'terminated' && new Date(e.birthday).getMonth() === month)
    .sort((a, b) => new Date(a.birthday).getDate() - new Date(b.birthday).getDate())
}
