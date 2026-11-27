import { Injectable, effect, signal } from '@angular/core';
import { LEAVE_REQUESTS, TIME_ENTRIES } from '../../data/mock';
import type { LeaveRequest, TimeEntry } from '../../data/types';

const STORAGE_KEY = 'hr-time';

interface Persisted {
  entries: TimeEntry[];
  requests: LeaveRequest[];
  period: { from: string; to: string };
}

function load(): Persisted {
  const fallback: Persisted = {
    entries: TIME_ENTRIES,
    requests: LEAVE_REQUESTS,
    period: { from: '2026-05-25', to: '2026-05-29' },
  };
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

let seq = 3000;
const nextId = () => ++seq;

@Injectable({ providedIn: 'root' })
export class TimeService {
  private initial = load();

  readonly entries = signal<TimeEntry[]>(this.initial.entries);
  readonly requests = signal<LeaveRequest[]>(this.initial.requests);
  readonly period = signal<{ from: string; to: string }>(this.initial.period);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            entries: this.entries(),
            requests: this.requests(),
            period: this.period(),
          })
        );
      } catch {}
    });
  }

  approve(id: number) {
    this.requests.update((arr) => arr.map((r) => (r.id === id ? { ...r, status: 'approved' } : r)));
  }
  reject(id: number) {
    this.requests.update((arr) => arr.map((r) => (r.id === id ? { ...r, status: 'rejected' } : r)));
  }
  addRequest(r: Omit<LeaveRequest, 'id' | 'status' | 'requestedAt'>): LeaveRequest {
    const id = nextId();
    const request: LeaveRequest = { ...r, id, status: 'pending', requestedAt: new Date().toISOString().slice(0, 10) };
    this.requests.update((arr) => [request, ...arr]);
    return request;
  }
  setPeriod(from: string, to: string) {
    this.period.set({ from, to });
  }
}
