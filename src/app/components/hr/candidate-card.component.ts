import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { RecruitService } from '../../core/services/recruit.service';
import { jobTitle } from '../../data/query';
import { formatDate } from '../../lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import type { Candidate } from '../../data/types';

@Component({
  selector: 'app-candidate-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      *transloco="let t"
      draggable="true"
      (dragstart)="dragStart.emit($event)"
      (dragend)="dragEnd.emit()"
      (click)="cardClick.emit()"
      [class]="
        'surface-card cursor-grab rounded-xl border p-3 shadow-theme-xs transition active:cursor-grabbing hover:shadow-theme-md ' +
        (dragging ? 'opacity-40' : '')
      "
    >
      <div class="flex items-center gap-2.5">
        <app-avatar [src]="candidate.avatar" [name]="candidate.name" size="sm" />
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-heading">{{ candidate.name }}</p>
          <p class="truncate text-xs text-muted">{{ job() }}</p>
        </div>
      </div>

      <div class="mt-3 flex items-center justify-between border-t border-themed pt-3">
        <span class="flex items-center gap-0.5" [attr.aria-label]="candidate.rating + '/5'">
          @for (i of [0, 1, 2, 3, 4]; track i) {
            <app-icon name="star" [size]="12" [class]="i < candidate.rating ? 'text-warning-500' : 'text-gray-300 dark:text-gray-600'" />
          }
        </span>
        <span class="flex items-center gap-1 text-xs text-muted">
          <app-icon name="clock" [size]="12" />
          {{ applied() }}
        </span>
      </div>
      <span class="sr-only">{{ t('ats.dragHint') }}</span>
    </div>
  `,
})
export class CandidateCardComponent {
  private recruit = inject(RecruitService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) candidate!: Candidate;
  @Input() dragging = false;
  @Output() dragStart = new EventEmitter<DragEvent>();
  @Output() dragEnd = new EventEmitter<void>();
  @Output() cardClick = new EventEmitter<void>();

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  job() {
    return jobTitle(this.recruit.jobs(), this.candidate.jobId);
  }
  applied() {
    return formatDate(this.candidate.appliedAt, this.lang());
  }
}
