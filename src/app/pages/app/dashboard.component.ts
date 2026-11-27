import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '../../core/services/auth.service';
import { PeopleService } from '../../core/services/people.service';
import { TimeService } from '../../core/services/time.service';
import { PayrollService } from '../../core/services/payroll.service';
import {
  computeMetrics,
  headByDepartment,
  hiresVsTerminations,
  headcountSeries,
  birthdays,
  pendingRequests,
  employeeById,
} from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { StatsCardComponent } from '../../components/ui/stats-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { LeaveStatusPillComponent } from '../../components/hr/status-pill.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslocoModule,
    PageHeaderComponent,
    StatsCardComponent,
    ApexChartComponent,
    AvatarComponent,
    IconComponent,
    LeaveStatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-stats-card [title]="t('dashboard.kpis.headcount')" [value]="m().headcount" icon="users" accent="brand" trend="up" trendValue="4%" />
        <app-stats-card [title]="t('dashboard.kpis.turnover')" [value]="m().turnover + '%'" icon="trending-down" accent="success" trend="down" trendValue="1.2%" />
        <app-stats-card [title]="t('dashboard.kpis.absenteeism')" [value]="m().absenteeism + '%'" icon="calendar-check" accent="warning" />
        <app-stats-card [title]="t('dashboard.kpis.payroll')" [value]="cur(m().payrollCost)" icon="file-text" accent="info" trend="up" trendValue="3%" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.headcountTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="area" [height]="300" [series]="[{ name: t('dashboard.kpis.headcount'), data: head.values }]" [options]="headOptions" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.departmentTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="300" [series]="deptSeries" [options]="deptOptions" />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.hiresTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart
              type="bar"
              [height]="300"
              [series]="[
                { name: t('dashboard.hires'), data: hires.hires },
                { name: t('dashboard.terminations'), data: hires.terminations }
              ]"
              [options]="hiresOptions"
            />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.birthdaysTitle') }}</h3>
          @if (bdays.length === 0) {
            <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noBirthdays') }}</p>
          } @else {
            <ul class="mt-4 space-y-3">
              @for (e of bdays; track e.id) {
                <li class="flex items-center gap-3">
                  <app-avatar [src]="e.avatar" [name]="e.name" size="sm" />
                  <div class="flex-1">
                    <p class="text-sm font-medium text-heading">{{ e.name }}</p>
                    <p class="text-xs text-muted">{{ e.role }}</p>
                  </div>
                  <span class="flex items-center gap-1 text-xs text-muted">
                    <app-icon name="gift" [size]="14" class="text-brand-500" />
                    {{ day(e.birthday) }}/06
                  </span>
                </li>
              }
            </ul>
          }
        </div>
      </div>

      <div class="mt-5 surface-card rounded-2xl border p-5">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.pendingTitle') }}</h3>
          <a routerLink="/app/ferias" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
        </div>
        @if (pending.length === 0) {
          <p class="mt-6 text-center text-sm text-muted">{{ t('dashboard.noPending') }}</p>
        } @else {
          <ul class="mt-4 divide-y divide-themed">
            @for (r of pending; track r.id) {
              <li class="flex items-center gap-3 py-3">
                <app-avatar [src]="empById(r.employeeId)?.avatar" [name]="empById(r.employeeId)?.name" size="sm" />
                <div class="flex-1">
                  <p class="text-sm font-medium text-heading">{{ empById(r.employeeId)?.name }}</p>
                  <p class="text-xs text-muted">{{ t('leave.types.' + r.type) }} · {{ t('leave.daysCount', { count: r.days }) }}</p>
                </div>
                <app-leave-status-pill [status]="r.status" />
              </li>
            }
          </ul>
        }
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private people = inject(PeopleService);
  private time = inject(TimeService);
  private payroll = inject(PayrollService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly m = computed(() =>
    computeMetrics(this.people.employees(), this.time.entries(), this.payroll.payslips(), this.payroll.period())
  );
  private byDept = headByDepartment(this.people.employees(), this.people.departments());
  readonly deptSeries = this.byDept.map((d) => d.count);
  readonly hires = hiresVsTerminations();
  readonly head = headcountSeries();
  readonly bdays = birthdays(this.people.employees(), 5); // June (mock "current" month)
  readonly pending = pendingRequests(this.time.requests()).slice(0, 5);

  readonly headOptions: ApexOptions = {
    chart: { type: 'area' },
    xaxis: { categories: this.head.categories },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    colors: ['#465fff'],
  };

  readonly deptOptions: ApexOptions = {
    labels: this.byDept.map((d) => d.department.name),
    colors: this.byDept.map((d) => d.department.color),
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '68%' } } },
  };

  readonly hiresOptions: ApexOptions = {
    chart: { type: 'bar' },
    plotOptions: { bar: { columnWidth: '45%', borderRadius: 3 } },
    xaxis: { categories: this.hires.categories },
    legend: { show: true, position: 'top' },
    colors: ['#12b76a', '#f04438'],
  };

  constructor() {
    usePageTitle('dashboard.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  cur(v: number) {
    return formatCurrency(v, this.lang());
  }
  empById(id: number) {
    return employeeById(this.people.employees(), id);
  }
  day(iso: string) {
    return new Date(iso).getDate();
  }
}
