import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { TimeService } from '../../core/services/time.service';
import { timeEntriesByPeriod } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { StatsCardComponent } from '../../components/ui/stats-card.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { TimeEntryRowComponent } from '../../components/hr/time-entry-row.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-time-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, StatsCardComponent, EmptyStateComponent, TimeEntryRowComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('time.title')" [subtitle]="t('time.subtitle')" [hasAction]="true">
        <div class="flex items-center gap-2">
          <label class="flex items-center gap-1.5 text-xs text-muted">
            {{ t('time.from') }}
            <input type="date" [value]="time.period().from" (change)="setFrom($any($event.target).value)" [class]="inputCls" />
          </label>
          <label class="flex items-center gap-1.5 text-xs text-muted">
            {{ t('time.to') }}
            <input type="date" [value]="time.period().to" (change)="setTo($any($event.target).value)" [class]="inputCls" />
          </label>
        </div>
      </app-page-header>

      <div class="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <app-stats-card [title]="t('time.summary.present')" [value]="summary().present" icon="check-circle" accent="success" />
        <app-stats-card [title]="t('time.summary.late')" [value]="summary().late" icon="clock" accent="warning" />
        <app-stats-card [title]="t('time.summary.absent')" [value]="summary().absent" icon="x-circle" accent="error" />
        <app-stats-card [title]="t('time.summary.balance')" [value]="summary().balance + 'h'" icon="trending-up" accent="brand" />
      </div>

      @if (rows().length === 0) {
        <app-empty-state icon="clock" [title]="t('time.empty')" />
      } @else {
        <div class="surface-card overflow-hidden rounded-xl border">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-themed text-muted">
                  <th class="px-5 py-3 font-medium">{{ t('time.columns.employee') }}</th>
                  <th class="px-5 py-3 font-medium">{{ t('time.columns.date') }}</th>
                  <th class="px-5 py-3 font-medium">{{ t('time.columns.clockIn') }}</th>
                  <th class="px-5 py-3 font-medium">{{ t('time.columns.clockOut') }}</th>
                  <th class="px-5 py-3 font-medium">{{ t('time.columns.late') }}</th>
                  <th class="px-5 py-3 font-medium">{{ t('time.columns.balance') }}</th>
                  <th class="px-5 py-3 font-medium">{{ t('time.columns.status') }}</th>
                </tr>
              </thead>
              <tbody>
                @for (e of rows(); track e.id) {
                  <tr appTimeEntryRow [entry]="e"></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </ng-container>
  `,
})
export class TimePageComponent {
  time = inject(TimeService);

  readonly inputCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';

  readonly rows = computed(() => timeEntriesByPeriod(this.time.entries(), this.time.period().from, this.time.period().to));

  readonly summary = computed(() => {
    const rows = this.rows();
    const present = rows.filter((e) => e.status === 'present' || e.status === 'remote').length;
    const late = rows.filter((e) => e.status === 'late').length;
    const absent = rows.filter((e) => e.status === 'absent').length;
    const balance = rows.reduce((s, e) => s + (e.balance ?? 0), 0);
    return { present, late, absent, balance: Math.round(balance * 10) / 10 };
  });

  constructor() {
    usePageTitle('time.title');
  }

  setFrom(v: string) {
    this.time.setPeriod(v, this.time.period().to);
  }
  setTo(v: string) {
    this.time.setPeriod(this.time.period().from, v);
  }
}
