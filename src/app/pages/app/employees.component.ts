import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { PeopleService } from '../../core/services/people.service';
import { UiService } from '../../core/services/ui.service';
import { filterEmployees, departmentName, managerName } from '../../data/query';
import { formatCurrency, formatDate, tenure } from '../../lib/format';
import type { Employee } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, type DataColumn } from '../../components/ui/data-table.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { DrawerComponent } from '../../components/ui/drawer.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { EmployeeStatusPillComponent } from '../../components/hr/status-pill.component';
import { EmployeeCardComponent } from '../../components/hr/employee-card.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-employees-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    DataTableComponent,
    AvatarComponent,
    DrawerComponent,
    IconComponent,
    EmployeeStatusPillComponent,
    EmployeeCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('employees.title')" [subtitle]="t('employees.subtitle')" [hasAction]="true">
        <div class="flex items-center gap-1 rounded-lg border border-themed p-1">
          <button
            type="button"
            (click)="view.set('table')"
            [class]="'flex h-8 w-8 items-center justify-center rounded-md ' + (view() === 'table' ? 'bg-brand-500 text-white' : 'text-muted')"
            [attr.aria-label]="t('employees.viewTable')"
          >
            <app-icon name="bar-chart" [size]="16" />
          </button>
          <button
            type="button"
            (click)="view.set('grid')"
            [class]="'flex h-8 w-8 items-center justify-center rounded-md ' + (view() === 'grid' ? 'bg-brand-500 text-white' : 'text-muted')"
            [attr.aria-label]="t('employees.viewGrid')"
          >
            <app-icon name="grid" [size]="16" />
          </button>
        </div>
      </app-page-header>

      <div class="mb-4 flex flex-wrap gap-3">
        <select
          [value]="people.filters().departmentId ?? ''"
          (change)="setDept($any($event.target).value)"
          [class]="selectCls"
        >
          <option value="">{{ t('employees.filters.allDepartments') }}</option>
          @for (d of people.departments(); track d.id) {
            <option [value]="d.id">{{ d.name }}</option>
          }
        </select>
        <select [value]="people.filters().status ?? ''" (change)="setStatus($any($event.target).value)" [class]="selectCls">
          <option value="">{{ t('employees.filters.allStatuses') }}</option>
          @for (s of statuses; track s) {
            <option [value]="s">{{ t('employees.statuses.' + s) }}</option>
          }
        </select>
        <select [value]="people.filters().contract ?? ''" (change)="setContract($any($event.target).value)" [class]="selectCls">
          <option value="">{{ t('employees.filters.allContracts') }}</option>
          @for (c of contracts; track c) {
            <option [value]="c">{{ t('employees.contracts.' + c) }}</option>
          }
        </select>
      </div>

      @if (view() === 'table') {
        <app-data-table [columns]="columns()" [data]="rows()" [pageSize]="8" />
      } @else {
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          @for (e of rows(); track e.id) {
            <app-employee-card [employee]="e" (cardClick)="selected.set(e)" />
          }
        </div>
      }

      <!-- Cell templates -->
      <ng-template #nameCell let-e>
        <button type="button" (click)="selected.set(e)" class="flex items-center gap-3 text-left">
          <app-avatar [src]="e.avatar" [name]="e.name" size="sm" />
          <div>
            <p class="font-medium text-heading hover:text-brand-600">{{ e.name }}</p>
            <p class="text-xs text-muted">{{ e.role }}</p>
          </div>
        </button>
      </ng-template>
      <ng-template #deptCell let-e><span class="text-muted">{{ deptName(e.departmentId) }}</span></ng-template>
      <ng-template #admissionCell let-e><span class="text-muted">{{ date(e.admission) }}</span></ng-template>
      <ng-template #salaryCell let-e><span class="font-medium text-heading">{{ cur(e.salary) }}</span></ng-template>
      <ng-template #statusCell let-e><app-employee-status-pill [status]="e.status" /></ng-template>
      <ng-template #actionsCell let-e>
        <div class="flex justify-end gap-1">
          <button type="button" (click)="selected.set(e)" class="rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" [attr.aria-label]="t('employees.viewProfile')">
            <app-icon name="eye" [size]="16" />
          </button>
          <button type="button" (click)="remove(e)" class="rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10" [attr.aria-label]="t('common.delete')">
            <app-icon name="trash" [size]="16" />
          </button>
        </div>
      </ng-template>

      <app-drawer [open]="selected() !== null" (closed)="selected.set(null)" [title]="t('employees.profile.title')">
        @if (selected(); as s) {
          <div class="space-y-6">
            <div class="flex flex-col items-center text-center">
              <app-avatar [src]="s.avatar" [name]="s.name" size="xl" />
              <p class="mt-3 text-lg font-semibold text-heading">{{ s.name }}</p>
              <p class="text-sm text-muted">{{ s.role }}</p>
              <div class="mt-3"><app-employee-status-pill [status]="s.status" /></div>
            </div>

            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-muted">{{ t('employees.profile.contact') }}</h4>
              <dl class="mt-3 space-y-2 text-sm">
                <div class="flex items-center gap-2 text-body"><app-icon name="mail" [size]="15" class="text-muted" /> {{ s.email }}</div>
                <div class="flex items-center gap-2 text-body"><app-icon name="phone" [size]="15" class="text-muted" /> {{ s.phone }}</div>
                <div class="flex items-center gap-2 text-body"><app-icon name="map-pin" [size]="15" class="text-muted" /> {{ s.location }}</div>
              </dl>
            </div>

            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-muted">{{ t('employees.profile.job') }}</h4>
              <dl class="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div><dt class="text-xs text-muted">{{ t('employees.columns.department') }}</dt><dd class="font-medium text-heading">{{ deptName(s.departmentId) }}</dd></div>
                <div><dt class="text-xs text-muted">{{ t('employees.columns.manager') }}</dt><dd class="font-medium text-heading">{{ mgrName(s.managerId) }}</dd></div>
                <div><dt class="text-xs text-muted">{{ t('employees.columns.admission') }}</dt><dd class="font-medium text-heading">{{ date(s.admission) }}</dd></div>
                <div><dt class="text-xs text-muted">{{ t('employees.profile.tenure') }}</dt><dd class="font-medium text-heading">{{ ten(s.admission) }}</dd></div>
                <div><dt class="text-xs text-muted">{{ t('employees.columns.contract') }}</dt><dd class="font-medium text-heading">{{ t('employees.contracts.' + s.contract) }}</dd></div>
                <div><dt class="text-xs text-muted">{{ t('employees.columns.salary') }}</dt><dd class="font-medium text-heading">{{ cur(s.salary) }}</dd></div>
              </dl>
            </div>

            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-muted">{{ t('employees.profile.documents') }}</h4>
              <ul class="mt-3 space-y-2">
                @for (d of ['doc1', 'doc2', 'doc3']; track d) {
                  <li class="flex items-center gap-2 rounded-lg border border-themed p-2.5 text-sm text-body">
                    <app-icon name="file-text" [size]="16" class="text-brand-500" />
                    <span class="flex-1">{{ t('employees.profile.' + d) }}</span>
                    <app-icon name="download" [size]="15" class="text-muted" />
                  </li>
                }
              </ul>
            </div>

            <div>
              <h4 class="text-xs font-semibold uppercase tracking-wider text-muted">{{ t('employees.profile.history') }}</h4>
              <ol class="mt-3 space-y-3 border-l border-themed pl-4">
                @for (e of ['event1', 'event2', 'event3']; track e) {
                  <li class="relative text-sm text-body">
                    <span class="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-brand-500"></span>
                    {{ t('employees.profile.' + e) }}
                  </li>
                }
              </ol>
            </div>
          </div>
        }
      </app-drawer>
    </ng-container>
  `,
})
export class EmployeesPageComponent {
  people = inject(PeopleService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly view = signal<'table' | 'grid'>('table');
  readonly selected = signal<Employee | null>(null);

  readonly statuses = ['active', 'vacation', 'leave', 'terminated'] as const;
  readonly contracts = ['clt', 'pj', 'intern'] as const;
  readonly selectCls = 'h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card';

  readonly rows = computed(() => filterEmployees(this.people.employees(), this.people.filters()));

  private nameCell = viewChild<TemplateRef<{ $implicit: Employee }>>('nameCell');
  private deptCell = viewChild<TemplateRef<{ $implicit: Employee }>>('deptCell');
  private admissionCell = viewChild<TemplateRef<{ $implicit: Employee }>>('admissionCell');
  private salaryCell = viewChild<TemplateRef<{ $implicit: Employee }>>('salaryCell');
  private statusCell = viewChild<TemplateRef<{ $implicit: Employee }>>('statusCell');
  private actionsCell = viewChild<TemplateRef<{ $implicit: Employee }>>('actionsCell');

  readonly columns = computed<DataColumn<Employee>[]>(() => [
    { key: 'name', header: this.transloco.translate('employees.columns.name'), cell: this.nameCell() },
    { key: 'departmentId', header: this.transloco.translate('employees.columns.department'), cell: this.deptCell() },
    { key: 'admission', header: this.transloco.translate('employees.columns.admission'), cell: this.admissionCell() },
    { key: 'salary', header: this.transloco.translate('employees.columns.salary'), cell: this.salaryCell() },
    { key: 'status', header: this.transloco.translate('employees.columns.status'), cell: this.statusCell() },
    { key: 'actions', header: '', sortable: false, align: 'right', cell: this.actionsCell() },
  ]);

  constructor() {
    usePageTitle('employees.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  setDept(v: string) {
    this.people.setFilters({ departmentId: v ? Number(v) : '' });
  }
  setStatus(v: string) {
    this.people.setFilters({ status: v });
  }
  setContract(v: string) {
    this.people.setFilters({ contract: v });
  }
  remove(e: Employee) {
    this.people.removeEmployee(e.id);
    this.ui.notifySuccess(this.transloco.translate('employees.removed'));
  }
  deptName(id: number) {
    return departmentName(this.people.departments(), id);
  }
  mgrName(id: number | null) {
    return managerName(this.people.employees(), id);
  }
  date(iso: string) {
    return formatDate(iso, this.lang());
  }
  cur(v: number) {
    return formatCurrency(v, this.lang());
  }
  ten(iso: string) {
    return tenure(iso, this.lang());
  }
}
