// Domain model for the HR / People-management template. Human-readable labels
// render via i18n keys (statuses, stages, leave types); raw values (names,
// emails, numbers) live in the mock data and stores directly.

export type EmployeeStatus = 'active' | 'vacation' | 'leave' | 'terminated'
export type ContractType = 'clt' | 'pj' | 'intern'

export interface Department {
  id: number
  name: string
  /** lucide-ish icon name resolved by IconBase */
  icon: string
  /** hex accent used in charts / chips */
  color: string
}

export interface Employee {
  id: number
  name: string
  email: string
  phone: string
  avatar: string
  role: string
  departmentId: number
  managerId: number | null
  admission: string
  salary: number
  status: EmployeeStatus
  contract: ContractType
  location: string
  birthday: string
}

export type JobLevel = 'junior' | 'mid' | 'senior' | 'lead'
export type WorkMode = 'remote' | 'hybrid' | 'onsite'
export type JobStatus = 'open' | 'paused' | 'closed'

export interface Job {
  id: number
  slug: string
  title: string
  departmentId: number
  level: JobLevel
  location: string
  mode: WorkMode
  contract: ContractType
  status: JobStatus
  salaryFrom: number
  salaryTo: number
  openings: number
  postedAt: string
  /** i18n-independent description bullets are stored as plain strings */
  summary: string
  requirements: string[]
  benefits: string[]
}

export type StageId = 'triagem' | 'entrevista' | 'teste' | 'proposta' | 'contratado' | 'reprovado'

export interface Stage {
  id: StageId
  /** i18n key suffix under `stages.<id>` */
  nameKey: string
  color: string
}

export interface Candidate {
  id: number
  name: string
  email: string
  avatar: string
  jobId: number
  stage: StageId
  /** evaluation score 0–5 */
  rating: number
  appliedAt: string
  source: string
  /** mock résumé summary */
  resume: string
}

export type TimeStatus = 'present' | 'late' | 'absent' | 'remote'

export interface TimeEntry {
  id: number
  employeeId: number
  date: string
  clockIn: string | null
  clockOut: string | null
  /** minutes late (0 if on time) */
  lateMinutes: number
  /** worked hours that day */
  workedHours: number
  /** running hour-bank delta in hours (can be negative) */
  balance: number
  status: TimeStatus
}

export type LeaveType = 'vacation' | 'sick' | 'personal' | 'maternity' | 'remote'
export type LeaveStatus = 'pending' | 'approved' | 'rejected'

export interface LeaveRequest {
  id: number
  employeeId: number
  type: LeaveType
  from: string
  to: string
  days: number
  status: LeaveStatus
  reason: string
  requestedAt: string
}

export interface PayslipItem {
  labelKey: string
  amount: number
}

export interface Payslip {
  id: number
  employeeId: number
  /** competence month, e.g. "2026-05" */
  period: string
  gross: number
  earnings: PayslipItem[]
  deductions: PayslipItem[]
  net: number
}

export interface SeriesPoint {
  categories: string[]
  values: number[]
}

export interface DashboardSeries {
  /** month labels */
  categories: string[]
  headcount: number[]
  hires: number[]
  terminations: number[]
}
