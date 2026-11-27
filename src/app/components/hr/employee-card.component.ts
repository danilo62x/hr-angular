import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { PeopleService } from '../../core/services/people.service';
import { departmentName } from '../../data/query';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import { EmployeeStatusPillComponent } from './status-pill.component';
import type { Employee } from '../../data/types';

@Component({
  selector: 'app-employee-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent, EmployeeStatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      *transloco="let t"
      type="button"
      (click)="cardClick.emit()"
      class="surface-card flex w-full flex-col items-center rounded-2xl border p-5 text-center shadow-theme-xs transition hover:shadow-theme-md"
    >
      <app-avatar [src]="employee.avatar" [name]="employee.name" size="xl" [status]="employee.status === 'active' ? 'online' : undefined" />
      <p class="mt-3 text-sm font-semibold text-heading">{{ employee.name }}</p>
      <p class="text-xs text-muted">{{ employee.role }}</p>
      <div class="mt-3">
        <app-employee-status-pill [status]="employee.status" />
      </div>
      <div class="mt-4 flex w-full items-center justify-center gap-2 border-t border-themed pt-3 text-xs text-muted">
        <app-icon name="briefcase" [size]="13" />
        {{ deptName() }}
      </div>
      <span class="sr-only">{{ t('employees.viewProfile') }}</span>
    </button>
  `,
})
export class EmployeeCardComponent {
  private people = inject(PeopleService);
  @Input({ required: true }) employee!: Employee;
  @Output() cardClick = new EventEmitter<void>();

  deptName() {
    return departmentName(this.people.departments(), this.employee.departmentId);
  }
}
