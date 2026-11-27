import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { TimeService } from '../../core/services/time.service';
import { PeopleService } from '../../core/services/people.service';
import { employeeById } from '../../data/query';
import { formatDate } from '../../lib/format';
import type { LeaveType } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, type TabItem } from '../../components/ui/tabs.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { LeaveRequestRowComponent } from '../../components/hr/leave-request-row.component';
import { usePageTitle } from '../../core/page-title';

const TYPE_COLOR: Record<LeaveType, 'brand' | 'warning' | 'error' | 'success' | 'gray'> = {
  vacation: 'brand',
  sick: 'error',
  personal: 'warning',
  maternity: 'success',
  remote: 'gray',
};

@Component({
  selector: 'app-leave-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    TabsComponent,
    AvatarComponent,
    BadgeComponent,
    EmptyStateComponent,
    LeaveRequestRowComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('leave.title')" [subtitle]="t('leave.subtitle')" />
      <div class="surface-card rounded-2xl border p-6">
        <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
          @if (tab() === 0) {
            <div class="surface-card overflow-hidden rounded-xl border">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead>
                    <tr class="border-b border-themed text-muted">
                      <th class="px-5 py-3 font-medium">{{ t('leave.columns.employee') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('leave.columns.type') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('leave.columns.period') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('leave.columns.days') }}</th>
                      <th class="px-5 py-3 font-medium">{{ t('leave.columns.status') }}</th>
                      <th class="px-5 py-3 text-right font-medium">{{ t('leave.columns.actions') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (r of sorted(); track r.id) {
                      <tr appLeaveRequestRow [request]="r"></tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          } @else {
            @if (upcoming().length === 0) {
              <app-empty-state icon="calendar" [title]="t('leave.empty')" />
            } @else {
              <div class="surface-card rounded-xl border p-5">
                <ul class="space-y-3">
                  @for (r of upcoming(); track r.id) {
                    <li class="flex items-center gap-4 rounded-xl border border-themed p-4">
                      <app-avatar [src]="emp(r.employeeId)?.avatar" [name]="emp(r.employeeId)?.name" size="sm" />
                      <div class="flex-1">
                        <p class="text-sm font-medium text-heading">{{ emp(r.employeeId)?.name }}</p>
                        <p class="text-xs text-muted">
                          {{ date(r.from) }} → {{ date(r.to) }} · {{ t('leave.daysCount', { count: r.days }) }}
                        </p>
                      </div>
                      <app-badge [color]="typeColor(r.type)">{{ t('leave.types.' + r.type) }}</app-badge>
                    </li>
                  }
                </ul>
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class LeavePageComponent {
  private time = inject(TimeService);
  private people = inject(PeopleService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly tab = signal(0);

  readonly tabs = computed<TabItem[]>(() => [
    { label: this.transloco.translate('leave.pendingTab'), icon: 'calendar-check' },
    { label: this.transloco.translate('leave.calendarTab'), icon: 'calendar' },
  ]);

  readonly sorted = computed(() =>
    [...this.time.requests()].sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1))
  );
  readonly upcoming = computed(() =>
    this.time.requests().filter((r) => r.status === 'approved').sort((a, b) => a.from.localeCompare(b.from))
  );

  constructor() {
    usePageTitle('leave.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  emp(id: number) {
    return employeeById(this.people.employees(), id);
  }
  date(iso: string) {
    return formatDate(iso, this.lang());
  }
  typeColor(type: LeaveType) {
    return TYPE_COLOR[type];
  }
}
