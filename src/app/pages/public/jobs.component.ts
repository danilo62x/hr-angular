import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { RecruitService } from '../../core/services/recruit.service';
import { PeopleService } from '../../core/services/people.service';
import { filterJobs } from '../../data/query';
import { IconComponent } from '../../components/ui/icon-base.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { JobCardComponent } from '../../components/hr/job-card.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-jobs-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent, EmptyStateComponent, JobCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" *transloco="let t">
      <div class="max-w-2xl">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('jobs.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('jobs.subtitle') }}</p>
      </div>

      <div class="mt-8 flex flex-col gap-3 sm:flex-row">
        <div class="relative flex-1">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <app-icon name="search" [size]="18" />
          </span>
          <input
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            [placeholder]="t('jobs.search')"
            class="h-11 w-full rounded-lg border border-themed bg-card-bg pl-10 pr-3 text-sm text-body focus-ring surface-card"
          />
        </div>
        <select [value]="dept()" (change)="setDept($any($event.target).value)" [class]="selectCls">
          <option value="">{{ t('jobs.filters.allDepartments') }}</option>
          @for (d of people.departments(); track d.id) {
            <option [value]="d.id">{{ d.name }}</option>
          }
        </select>
        <select [value]="mode()" (change)="mode.set($any($event.target).value)" [class]="selectCls">
          <option value="">{{ t('jobs.filters.allModes') }}</option>
          @for (m of modes; track m) {
            <option [value]="m">{{ t('jobs.modes.' + m) }}</option>
          }
        </select>
      </div>

      @if (rows().length === 0) {
        <app-empty-state icon="briefcase" [title]="t('jobs.empty')" />
      } @else {
        <div class="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          @for (job of rows(); track job.id) {
            <app-job-card [job]="job" />
          }
        </div>
      }
    </div>
  `,
})
export class JobsPageComponent {
  recruit = inject(RecruitService);
  people = inject(PeopleService);

  readonly query = signal('');
  readonly dept = signal<number | ''>('');
  readonly mode = signal('');
  readonly modes = ['remote', 'hybrid', 'onsite'] as const;
  readonly selectCls = 'h-11 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';

  readonly rows = computed(() =>
    filterJobs(this.recruit.jobs(), { query: this.query(), departmentId: this.dept(), mode: this.mode() }).filter(
      (j) => j.status !== 'closed'
    )
  );

  constructor() {
    usePageTitle('jobs.title');
  }

  setDept(v: string) {
    this.dept.set(v ? Number(v) : '');
  }
}
