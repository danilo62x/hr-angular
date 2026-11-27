import { Injectable, effect, signal } from '@angular/core';
import { PAYSLIPS } from '../../data/mock';
import type { Payslip } from '../../data/types';

const STORAGE_KEY = 'hr-payroll';

interface Persisted {
  period: string;
}

function load(): Persisted {
  const fallback: Persisted = { period: '2026-05' };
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

@Injectable({ providedIn: 'root' })
export class PayrollService {
  private initial = load();

  readonly payslips = signal<Payslip[]>(PAYSLIPS);
  readonly period = signal<string>(this.initial.period);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ period: this.period() }));
      } catch {}
    });
  }

  setPeriod(period: string) {
    this.period.set(period);
  }
}
