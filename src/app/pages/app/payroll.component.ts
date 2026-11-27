import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PayrollService } from '../../core/services/payroll.service';
import { payslipsByPeriod, payrollTotal } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { StatsCardComponent } from '../../components/ui/stats-card.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { PayslipCardComponent } from '../../components/hr/payslip-card.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-payroll-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, StatsCardComponent, EmptyStateComponent, PayslipCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('payroll.title')" [subtitle]="t('payroll.subtitle')" [hasAction]="true">
        <select
          [value]="payroll.period()"
          (change)="payroll.setPeriod($any($event.target).value)"
          class="h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card"
        >
          @for (p of periods(); track p) {
            <option [value]="p">{{ periodLabel(p) }}</option>
          }
        </select>
      </app-page-header>

      <div class="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <app-stats-card [title]="t('payroll.total')" [value]="cur(total())" icon="file-text" accent="brand" />
        <app-stats-card [title]="t('payroll.headcount')" [value]="rows().length" icon="users" accent="info" />
        <app-stats-card [title]="t('payroll.average')" [value]="cur(average())" icon="dollar" accent="success" />
      </div>

      @if (rows().length === 0) {
        <app-empty-state icon="file-text" [title]="t('common.noResults')" />
      } @else {
        <div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          @for (p of rows(); track p.id) {
            <app-payslip-card [payslip]="p" />
          }
        </div>
      }
    </ng-container>
  `,
})
export class PayrollPageComponent {
  payroll = inject(PayrollService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly periods = computed(() =>
    Array.from(new Set(this.payroll.payslips().map((p) => p.period))).sort().reverse()
  );
  readonly rows = computed(() => payslipsByPeriod(this.payroll.payslips(), this.payroll.period()));
  readonly total = computed(() => payrollTotal(this.payroll.payslips(), this.payroll.period()));
  readonly average = computed(() => (this.rows().length ? Math.round(this.total() / this.rows().length) : 0));

  constructor() {
    usePageTitle('payroll.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  cur(v: number) {
    return formatCurrency(v, this.lang());
  }
  periodLabel(p: string) {
    const [y, m] = p.split('-');
    return new Intl.DateTimeFormat(this.lang(), { month: 'long', year: 'numeric' }).format(new Date(Number(y), Number(m) - 1, 1));
  }
}
