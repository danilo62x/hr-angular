import { Injectable, effect, signal } from '@angular/core';
import { CANDIDATES, JOBS } from '../../data/mock';
import type { Candidate, Job, StageId } from '../../data/types';

const STORAGE_KEY = 'hr-recruit';

interface Persisted {
  jobs: Job[];
  candidates: Candidate[];
  jobFilter: number | '';
}

function load(): Persisted {
  const fallback: Persisted = { jobs: JOBS, candidates: CANDIDATES, jobFilter: '' };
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

let seq = 2000;
const nextId = () => ++seq;
const _PEOPLE = ['1500648767791-00dcc994a43e','1494790108377-be9c29b29330','1507003211169-0a1dd7228f2d','1438761681033-6461ffad8d80','1633332755192-727a05c4013d','1573496359142-b8d87734a5a2'];
function _hash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
const av = (id: number) => `https://images.unsplash.com/photo-${_PEOPLE[_hash(`cand-${id}`) % _PEOPLE.length]}?w=120&h=120&fit=crop&q=70&auto=format`;
const today = () => new Date().toISOString().slice(0, 10);

@Injectable({ providedIn: 'root' })
export class RecruitService {
  private initial = load();

  readonly jobs = signal<Job[]>(this.initial.jobs);
  readonly candidates = signal<Candidate[]>(this.initial.candidates);
  readonly jobFilter = signal<number | ''>(this.initial.jobFilter);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            jobs: this.jobs(),
            candidates: this.candidates(),
            jobFilter: this.jobFilter(),
          })
        );
      } catch {}
    });
  }

  addCandidate(c: Omit<Candidate, 'id' | 'avatar' | 'appliedAt'>): Candidate {
    const id = nextId();
    const candidate: Candidate = { ...c, id, avatar: av(id), appliedAt: today() };
    this.candidates.update((arr) => [candidate, ...arr]);
    return candidate;
  }
  updateCandidate(id: number, patch: Partial<Candidate>) {
    this.candidates.update((arr) => arr.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }
  removeCandidate(id: number) {
    this.candidates.update((arr) => arr.filter((c) => c.id !== id));
  }
  /** Kanban: move a candidate to a new pipeline stage. */
  moveStage(id: number, stage: StageId) {
    this.candidates.update((arr) => arr.map((c) => (c.id === id ? { ...c, stage } : c)));
  }

  addJob(j: Omit<Job, 'id' | 'postedAt'>): Job {
    const id = nextId();
    const job: Job = { ...j, id, postedAt: today() };
    this.jobs.update((arr) => [job, ...arr]);
    return job;
  }
  updateJob(id: number, patch: Partial<Job>) {
    this.jobs.update((arr) => arr.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  }
  setJobFilter(jobId: number | '') {
    this.jobFilter.set(jobId);
  }
}
