import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PeopleService } from '../../core/services/people.service';
import { UiService } from '../../core/services/ui.service';
import { employeeById } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import type { Payslip } from '../../data/types';

@Component({
  selector: 'app-payslip-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-2xl border p-5 shadow-theme-xs" *transloco="let t">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <app-avatar [src]="emp()?.avatar" [name]="emp()?.name" size="md" />
          <div>
            <p class="text-sm font-semibold text-heading">{{ emp()?.name ?? '—' }}</p>
            <p class="text-xs text-muted">{{ emp()?.role ?? '' }}</p>
          </div>
        </div>
        <button
          type="button"
          (click)="exportPayslip()"
          class="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
          [attr.aria-label]="t('payroll.export')"
          [title]="t('payroll.export')"
        >
          <app-icon name="download" [size]="16" />
        </button>
      </div>

      <dl class="mt-4 space-y-1.5 text-sm">
        @for (e of payslip.earnings; track e.labelKey) {
          <div class="flex justify-between">
            <dt class="text-muted">{{ t('payroll.items.' + e.labelKey) }}</dt>
            <dd class="font-medium text-success-600">+{{ cur(e.amount) }}</dd>
          </div>
        }
        @for (d of payslip.deductions; track d.labelKey) {
          <div class="flex justify-between">
            <dt class="text-muted">{{ t('payroll.items.' + d.labelKey) }}</dt>
            <dd class="font-medium text-error-600">−{{ cur(d.amount) }}</dd>
          </div>
        }
      </dl>

      <div class="mt-4 flex items-center justify-between border-t border-themed pt-3">
        <span class="text-xs text-muted">
          {{ t('payroll.gross') }}: {{ cur(totalEarn()) }} · {{ t('payroll.deductionsTotal') }}: {{ cur(totalDed()) }}
        </span>
      </div>
      <div class="mt-2 flex items-center justify-between">
        <span class="text-sm font-medium text-heading">{{ t('payroll.net') }}</span>
        <span class="text-lg font-bold text-brand-600 dark:text-brand-400">{{ cur(payslip.net) }}</span>
      </div>
    </div>
  `,
})
export class PayslipCardComponent {
  private people = inject(PeopleService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @Input({ required: true }) payslip!: Payslip;

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  emp() {
    return employeeById(this.people.employees(), this.payslip.employeeId);
  }
  cur(v: number) {
    return formatCurrency(v, this.lang());
  }
  totalEarn() {
    return this.payslip.earnings.reduce((s, e) => s + e.amount, 0);
  }
  totalDed() {
    return this.payslip.deductions.reduce((s, e) => s + e.amount, 0);
  }
  exportPayslip() {
    this.ui.notify(this.transloco.translate('payroll.exported'), 'success');
  }
}
