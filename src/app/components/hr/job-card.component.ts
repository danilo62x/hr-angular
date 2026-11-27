import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PeopleService } from '../../core/services/people.service';
import { RecruitService } from '../../core/services/recruit.service';
import { candidateCount, departmentName } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';
import { BadgeComponent } from '../ui/badge.component';
import { JobStatusPillComponent } from './status-pill.component';
import type { Job } from '../../data/types';

@Component({
  selector: 'app-job-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, BadgeComponent, JobStatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex flex-col rounded-2xl border p-5 transition hover:shadow-theme-md" *transloco="let t">
      <div class="flex items-start justify-between gap-3">
        <div>
          <h3 class="text-base font-semibold text-heading">{{ job.title }}</h3>
          <p class="mt-1 text-xs text-muted">{{ deptName() }}</p>
        </div>
        <app-job-status-pill [status]="job.status" />
      </div>

      <div class="mt-4 flex flex-wrap gap-2">
        <app-badge color="gray" icon="map-pin">{{ job.location }}</app-badge>
        <app-badge color="gray" icon="briefcase">{{ t('jobs.modes.' + job.mode) }}</app-badge>
        <app-badge color="gray">{{ t('jobs.levels.' + job.level) }}</app-badge>
      </div>

      <p class="mt-4 line-clamp-2 text-sm text-muted">{{ job.summary }}</p>

      <p class="mt-4 text-sm font-semibold text-brand-600 dark:text-brand-400">
        {{ cur(job.salaryFrom) }} – {{ cur(job.salaryTo) }}
      </p>

      <div class="mt-4 flex items-center justify-between border-t border-themed pt-4">
        @if (variant === 'public') {
          <span class="text-xs text-muted">{{ t('jobs.openings', { count: job.openings }) }}</span>
          <a
            [routerLink]="'/vagas/' + job.slug"
            class="flex items-center gap-1.5 rounded-lg bg-brand-500 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('jobs.viewJob') }} <app-icon name="arrow-right" [size]="14" />
          </a>
        } @else {
          <span class="flex items-center gap-1.5 text-xs text-muted">
            <app-icon name="users" [size]="14" />
            {{ t('jobs.candidates', { count: candCount() }) }}
          </span>
        }
      </div>
    </div>
  `,
})
export class JobCardComponent {
  private people = inject(PeopleService);
  private recruit = inject(RecruitService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) job!: Job;
  @Input() variant: 'public' | 'admin' = 'public';

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  deptName() {
    return departmentName(this.people.departments(), this.job.departmentId);
  }
  candCount() {
    return candidateCount(this.recruit.candidates(), this.job.id);
  }
  cur(v: number) {
    return formatCurrency(v, this.lang());
  }
}
