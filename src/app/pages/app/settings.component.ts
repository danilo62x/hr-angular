import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormControl } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { PeopleService } from '../../core/services/people.service';
import { UiService } from '../../core/services/ui.service';
import { COMPANY } from '../../data/mock';
import { headByDepartment } from '../../data/query';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, type TabItem } from '../../components/ui/tabs.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    TabsComponent,
    AvatarComponent,
    SwitchToggleComponent,
    IconComponent,
    FormFieldComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card rounded-2xl border p-6">
        <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="max-w-xl space-y-4">
                <div class="flex items-center gap-4">
                  <app-avatar [name]="auth.user()?.name" size="lg" />
                  <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                    {{ t('settings.profile.changePhoto') }}
                  </button>
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field [control]="pc('name')" name="name" [label]="t('settings.profile.name')" />
                  <app-form-field [control]="pc('email')" name="email" [label]="t('settings.profile.email')" type="email" />
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field [control]="pc('role')" name="role" [label]="t('settings.profile.role')" />
                  <app-form-field [control]="pc('company')" name="company" [label]="t('settings.profile.company')" />
                </div>
                <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('settings.profile.save') }}
                </button>
              </form>
            }
            @case (1) {
              <form [formGroup]="companyForm" (ngSubmit)="saveCompany()" class="max-w-xl space-y-4">
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field [control]="cc('name')" name="cname" [label]="t('settings.company.name')" />
                  <app-form-field [control]="cc('legalName')" name="legalName" [label]="t('settings.company.legalName')" />
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <app-form-field [control]="cc('cnpj')" name="cnpj" [label]="t('settings.company.cnpj')" />
                  <app-form-field [control]="cc('city')" name="city" [label]="t('settings.company.city')" />
                </div>
                <button type="submit" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('settings.company.save') }}
                </button>
              </form>
            }
            @case (2) {
              <div>
                <p class="mb-4 text-sm text-muted">{{ t('settings.departments.desc') }}</p>
                <ul class="space-y-2">
                  @for (d of deptRows; track d.department.id) {
                    <li class="flex items-center gap-3 rounded-xl border border-themed p-3">
                      <span class="flex h-9 w-9 items-center justify-center rounded-lg text-white" [style.backgroundColor]="d.department.color">
                        <app-icon [name]="d.department.icon" [size]="16" />
                      </span>
                      <span class="flex-1 text-sm font-medium text-heading">{{ d.department.name }}</span>
                      <span class="text-xs text-muted">{{ t('settings.departments.people', { count: d.count }) }}</span>
                    </li>
                  }
                </ul>
              </div>
            }
            @default {
              <div class="max-w-xl">
                @for (k of notifKeys; track k) {
                  <div class="flex items-center justify-between border-b border-themed py-4 last:border-0">
                    <div>
                      <p class="text-sm font-medium text-heading">{{ t('settings.notifications.' + k) }}</p>
                      <p class="text-xs text-muted">{{ t('settings.notifications.' + k + 'Desc') }}</p>
                    </div>
                    <app-switch-toggle [checked]="notif()[k]" (changed)="setNotif(k, $event)" />
                  </div>
                }
                <button type="button" (click)="saveNotif()" class="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  auth = inject(AuthService);
  private people = inject(PeopleService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  readonly tab = signal(0);

  readonly tabs = computed<TabItem[]>(() => [
    { label: this.transloco.translate('settings.tabs.profile'), icon: 'user' },
    { label: this.transloco.translate('settings.tabs.company'), icon: 'building' },
    { label: this.transloco.translate('settings.tabs.departments'), icon: 'briefcase' },
    { label: this.transloco.translate('settings.tabs.notifications'), icon: 'bell' },
  ]);

  readonly deptRows = headByDepartment(this.people.employees(), this.people.departments());

  readonly notifKeys = ['email', 'push', 'candidates', 'leave'] as const;
  readonly notif = signal<Record<string, boolean>>({ email: true, push: false, candidates: true, leave: true });

  profileForm: FormGroup = this.fb.group({
    name: [this.auth.user()?.name ?? ''],
    email: [this.auth.user()?.email ?? ''],
    role: [this.auth.user()?.role ?? ''],
    company: [this.auth.user()?.company ?? ''],
  });

  companyForm: FormGroup = this.fb.group({
    name: [COMPANY.name],
    legalName: [COMPANY.legalName],
    cnpj: [COMPANY.cnpj],
    city: [COMPANY.city],
  });

  constructor() {
    usePageTitle('settings.title');
  }

  pc(name: string) {
    return this.profileForm.get(name) as FormControl;
  }
  cc(name: string) {
    return this.companyForm.get(name) as FormControl;
  }
  saveProfile() {
    this.auth.updateProfile(this.profileForm.value);
    this.ui.notifySuccess(this.transloco.translate('settings.profile.saved'));
  }
  saveCompany() {
    this.ui.notifySuccess(this.transloco.translate('settings.company.saved'));
  }
  setNotif(key: string, val: boolean) {
    this.notif.update((n) => ({ ...n, [key]: val }));
  }
  saveNotif() {
    this.ui.notifySuccess(this.transloco.translate('settings.notifications.saved'));
  }
}
