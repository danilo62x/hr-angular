import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PeopleService } from '../../core/services/people.service';
import { TimeService } from '../../core/services/time.service';
import { UiService } from '../../core/services/ui.service';
import { employeeById } from '../../data/query';
import { formatDate } from '../../lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import { IconComponent } from '../ui/icon-base.component';
import { LeaveStatusPillComponent } from './status-pill.component';
import type { LeaveRequest, LeaveType } from '../../data/types';

const TYPE_COLOR: Record<LeaveType, 'brand' | 'warning' | 'error' | 'success' | 'gray'> = {
  vacation: 'brand',
  sick: 'error',
  personal: 'warning',
  maternity: 'success',
  remote: 'gray',
};

@Component({
  selector: '[appLeaveRequestRow]',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, BadgeComponent, IconComponent, LeaveStatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5' },
  template: `
    <ng-container *transloco="let t">
      <td class="px-5 py-3">
        <div class="flex items-center gap-3">
          <app-avatar [src]="emp()?.avatar" [name]="emp()?.name" size="sm" />
          <span class="text-sm font-medium text-heading">{{ emp()?.name ?? '—' }}</span>
        </div>
      </td>
      <td class="px-5 py-3">
        <app-badge [color]="typeColor()">{{ t('leave.types.' + request.type) }}</app-badge>
      </td>
      <td class="px-5 py-3 text-sm text-muted">{{ from() }} → {{ to() }}</td>
      <td class="px-5 py-3 text-sm text-body">{{ t('leave.daysCount', { count: request.days }) }}</td>
      <td class="px-5 py-3">
        <app-leave-status-pill [status]="request.status" />
      </td>
      <td class="px-5 py-3">
        @if (request.status === 'pending') {
          <div class="flex justify-end gap-1">
            <button
              type="button"
              (click)="approve()"
              class="rounded-md p-1.5 text-success-600 hover:bg-success-50 dark:hover:bg-success-500/10"
              [attr.aria-label]="t('leave.approve')"
              [title]="t('leave.approve')"
            >
              <app-icon name="check" [size]="16" />
            </button>
            <button
              type="button"
              (click)="reject()"
              class="rounded-md p-1.5 text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10"
              [attr.aria-label]="t('leave.reject')"
              [title]="t('leave.reject')"
            >
              <app-icon name="x" [size]="16" />
            </button>
          </div>
        } @else {
          <span class="block text-right text-xs text-muted">{{ t('leave.resolved') }}</span>
        }
      </td>
    </ng-container>
  `,
})
export class LeaveRequestRowComponent {
  private people = inject(PeopleService);
  private time = inject(TimeService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) request!: LeaveRequest;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  emp() {
    return employeeById(this.people.employees(), this.request.employeeId);
  }
  from() {
    return formatDate(this.request.from, this.lang());
  }
  to() {
    return formatDate(this.request.to, this.lang());
  }
  typeColor() {
    return TYPE_COLOR[this.request.type];
  }
  approve() {
    this.time.approve(this.request.id);
    this.ui.notify(this.transloco.translate('leave.approved'), 'success');
  }
  reject() {
    this.time.reject(this.request.id);
    this.ui.notify(this.transloco.translate('leave.rejected'), 'warning');
  }
}
