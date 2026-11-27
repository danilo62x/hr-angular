import { Injectable, effect, signal } from '@angular/core';
import { DEPARTMENTS, EMPLOYEES } from '../../data/mock';
import type { Department, Employee } from '../../data/types';
import type { EmployeeFilters } from '../../data/query';

const STORAGE_KEY = 'hr-people';

interface Persisted {
  employees: Employee[];
  departments: Department[];
  filters: EmployeeFilters;
}

const EMPTY_FILTERS: EmployeeFilters = { query: '', departmentId: '', status: '', contract: '' };

function load(): Persisted {
  const fallback: Persisted = { employees: EMPLOYEES, departments: DEPARTMENTS, filters: EMPTY_FILTERS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

let seq = 1000;
const nextId = () => ++seq;
const _PEOPLE = ['1500648767791-00dcc994a43e','1494790108377-be9c29b29330','1507003211169-0a1dd7228f2d','1438761681033-6461ffad8d80','1633332755192-727a05c4013d','1573496359142-b8d87734a5a2'];
function _hash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
const av = (id: number) => `https://images.unsplash.com/photo-${_PEOPLE[_hash(`hr-${id}`) % _PEOPLE.length]}?w=160&h=160&fit=crop&q=70&auto=format`;

@Injectable({ providedIn: 'root' })
export class PeopleService {
  private initial = load();

  readonly employees = signal<Employee[]>(this.initial.employees);
  readonly departments = signal<Department[]>(this.initial.departments);
  readonly filters = signal<EmployeeFilters>(this.initial.filters);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            employees: this.employees(),
            departments: this.departments(),
            filters: this.filters(),
          })
        );
      } catch {}
    });
  }

  addEmployee(e: Omit<Employee, 'id' | 'avatar'>): Employee {
    const id = nextId();
    const employee: Employee = { ...e, id, avatar: av(id) };
    this.employees.update((arr) => [employee, ...arr]);
    return employee;
  }
  updateEmployee(id: number, patch: Partial<Employee>) {
    this.employees.update((arr) => arr.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }
  removeEmployee(id: number) {
    this.employees.update((arr) => arr.filter((e) => e.id !== id));
  }
  setFilters(patch: Partial<EmployeeFilters>) {
    this.filters.update((f) => ({ ...f, ...patch }));
  }
  resetFilters() {
    this.filters.set(EMPTY_FILTERS);
  }
}
