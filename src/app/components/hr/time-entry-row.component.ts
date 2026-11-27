import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PeopleService } from '../../core/services/people.service';
import { employeeById } from '../../data/query';
import { formatDayMonth } from '../../lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import type { TimeEntry, TimeStatus } from '../../data/types';

const STATUS_COLOR: Record<TimeStatus, 'success' | 'warning' | 'error' | 'brand'> = {
  present: 'success',
  late: 'warning',
  absent: 'error',
  remote: 'brand',
};

@Component({
  selector: '[appTimeEntryRow]',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, BadgeComponent],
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
      <td class="px-5 py-3 text-sm text-muted">{{ dayMonth() }}</td>
      <td class="px-5 py-3 text-sm text-body">{{ entry.clockIn ?? '—' }}</td>
      <td class="px-5 py-3 text-sm text-body">{{ entry.clockOut ?? '—' }}</td>
      <td class="px-5 py-3 text-sm text-body">
        @if (entry.lateMinutes > 0) {
          <span class="text-warning-600">{{ t('time.lateBy', { min: entry.lateMinutes }) }}</span>
        } @else {
          —
        }
      </td>
      <td [class]="'px-5 py-3 text-sm font-medium ' + (entry.balance < 0 ? 'text-error-600' : 'text-success-600')">
        {{ entry.balance > 0 ? '+' : '' }}{{ entry.balance }}h
      </td>
      <td class="px-5 py-3">
        <app-badge [color]="statusColor()" [dot]="true">{{ t('time.statuses.' + entry.status) }}</app-badge>
      </td>
    </ng-container>
  `,
})
export class TimeEntryRowComponent {
  private people = inject(PeopleService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) entry!: TimeEntry;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  emp() {
    return employeeById(this.people.employees(), this.entry.employeeId);
  }
  dayMonth() {
    return formatDayMonth(this.entry.date, this.lang());
  }
  statusColor() {
    return STATUS_COLOR[this.entry.status];
  }
}
