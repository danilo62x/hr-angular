import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent } from '../ui/badge.component';
import type { EmployeeStatus, JobStatus, LeaveStatus } from '../../data/types';

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray';

const EMPLOYEE_COLOR: Record<EmployeeStatus, Color> = {
  active: 'success',
  vacation: 'brand',
  leave: 'warning',
  terminated: 'gray',
};

const LEAVE_COLOR: Record<LeaveStatus, Color> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'error',
};

const JOB_COLOR: Record<JobStatus, Color> = {
  open: 'success',
  paused: 'warning',
  closed: 'gray',
};

@Component({
  selector: 'app-employee-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-badge *transloco="let t" [color]="color()" [dot]="true">{{ t('employees.statuses.' + status) }}</app-badge>`,
})
export class EmployeeStatusPillComponent {
  @Input({ required: true }) status!: EmployeeStatus;
  color() {
    return EMPLOYEE_COLOR[this.status];
  }
}

@Component({
  selector: 'app-leave-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-badge *transloco="let t" [color]="color()" [dot]="true">{{ t('leave.statuses.' + status) }}</app-badge>`,
})
export class LeaveStatusPillComponent {
  @Input({ required: true }) status!: LeaveStatus;
  color() {
    return LEAVE_COLOR[this.status];
  }
}

@Component({
  selector: 'app-job-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<app-badge *transloco="let t" [color]="color()" [dot]="true">{{ t('jobs.statuses.' + status) }}</app-badge>`,
})
export class JobStatusPillComponent {
  @Input({ required: true }) status!: JobStatus;
  color() {
    return JOB_COLOR[this.status];
  }
}
