import { ChangeDetectionStrategy, Component, Input, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormControl } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { RecruitService } from '../../core/services/recruit.service';
import { PeopleService } from '../../core/services/people.service';
import { UiService } from '../../core/services/ui.service';
import { departmentName } from '../../data/query';
import { formatCurrency } from '../../lib/format';
import { IconComponent } from '../../components/ui/icon-base.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { BreadcrumbComponent } from '../../components/ui/breadcrumb.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { JobStatusPillComponent } from '../../components/hr/status-pill.component';
import { usePageTitle, setLiteralTitle } from '../../core/page-title';

@Component({
  selector: 'app-job-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    TranslocoModule,
    IconComponent,
    BadgeComponent,
    ModalComponent,
    EmptyStateComponent,
    BreadcrumbComponent,
    FormFieldComponent,
    JobStatusPillComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      @if (job(); as j) {
        <div class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <app-breadcrumb [items]="[{ label: t('nav.jobs'), href: '/vagas' }, { label: j.title }]" />

          <div class="surface-card mt-6 rounded-2xl border p-6 md:p-8">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 class="text-2xl font-bold text-heading md:text-3xl">{{ j.title }}</h1>
                <p class="mt-1 text-sm text-muted">{{ deptName(j.departmentId) }}</p>
              </div>
              <app-job-status-pill [status]="j.status" />
            </div>

            <div class="mt-5 flex flex-wrap gap-2">
              <app-badge color="gray" icon="map-pin">{{ j.location }}</app-badge>
              <app-badge color="gray" icon="briefcase">{{ t('jobs.modes.' + j.mode) }}</app-badge>
              <app-badge color="gray">{{ t('jobs.levels.' + j.level) }}</app-badge>
              <app-badge color="gray">{{ t('employees.contracts.' + j.contract) }}</app-badge>
            </div>

            <div class="mt-6 rounded-xl border border-themed p-4">
              <p class="text-xs text-muted">{{ t('jobs.salaryRange') }}</p>
              <p class="mt-1 text-lg font-bold text-brand-600 dark:text-brand-400">{{ cur(j.salaryFrom) }} – {{ cur(j.salaryTo) }}</p>
            </div>

            <div class="mt-6">
              <h2 class="text-base font-semibold text-heading">{{ t('jobs.about') }}</h2>
              <p class="mt-2 text-sm text-muted">{{ j.summary }}</p>
            </div>

            <div class="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <h2 class="text-base font-semibold text-heading">{{ t('jobs.requirements') }}</h2>
                <ul class="mt-3 space-y-2">
                  @for (r of j.requirements; track r) {
                    <li class="flex items-start gap-2 text-sm text-body">
                      <app-icon name="check" [size]="16" class="mt-0.5 text-brand-500" /> {{ r }}
                    </li>
                  }
                </ul>
              </div>
              <div>
                <h2 class="text-base font-semibold text-heading">{{ t('jobs.benefits') }}</h2>
                <ul class="mt-3 space-y-2">
                  @for (b of j.benefits; track b) {
                    <li class="flex items-start gap-2 text-sm text-body">
                      <app-icon name="heart" [size]="16" class="mt-0.5 text-success-500" /> {{ b }}
                    </li>
                  }
                </ul>
              </div>
            </div>

            <button
              type="button"
              (click)="modalOpen.set(true)"
              [disabled]="j.status !== 'open'"
              class="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50 sm:w-auto sm:px-8"
            >
              <app-icon name="user-plus" [size]="18" /> {{ t('jobs.apply') }}
            </button>
          </div>

          <app-modal [open]="modalOpen()" (closed)="modalOpen.set(false)" [title]="t('jobs.applyForm.title', { job: j.title })" size="md">
            <form [formGroup]="form" (ngSubmit)="submit(j.id)" class="space-y-4">
              <app-form-field [control]="fc('name')" name="name" [label]="t('jobs.applyForm.name')" [errorText]="t('jobs.applyForm.name')" />
              <div class="grid gap-4 sm:grid-cols-2">
                <app-form-field [control]="fc('email')" name="email" [label]="t('jobs.applyForm.email')" type="email" [errorText]="t('jobs.applyForm.email')" />
                <app-form-field [control]="fc('phone')" name="phone" [label]="t('jobs.applyForm.phone')" />
              </div>
              <app-form-field [control]="fc('linkedin')" name="linkedin" [label]="t('jobs.applyForm.linkedin')" placeholder="https://linkedin.com/in/..." />
              <app-form-field [control]="fc('message')" name="message" [label]="t('jobs.applyForm.message')" control-type="textarea" [rows]="3" />
              <div class="flex justify-end gap-2 pt-2">
                <button type="button" (click)="modalOpen.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                  {{ t('common.cancel') }}
                </button>
                <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                  {{ t('jobs.applyForm.submit') }}
                </button>
              </div>
            </form>
          </app-modal>
        </div>
      } @else {
        <div class="mx-auto max-w-3xl px-4 py-20">
          <app-empty-state icon="briefcase" [title]="t('jobs.empty')">
            <a routerLink="/vagas" class="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {{ t('jobs.title') }}
            </a>
          </app-empty-state>
        </div>
      }
    </ng-container>
  `,
})
export class JobDetailPageComponent {
  private recruit = inject(RecruitService);
  private people = inject(PeopleService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);
  private lang = signal(this.transloco.getActiveLang());
  private slugSig = signal<string | undefined>(undefined);

  @Input() set slug(v: string | undefined) {
    this.slugSig.set(v);
  }

  readonly modalOpen = signal(false);
  readonly job = computed(() => this.recruit.jobs().find((j) => j.slug === this.slugSig()));

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    linkedin: [''],
    message: [''],
  });

  constructor() {
    usePageTitle('jobs.title');
    this.transloco.langChanges$.subscribe((l) => {
      this.lang.set(l);
      const j = this.job();
      if (j) setLiteralTitle(j.title);
    });
  }

  fc(name: string) {
    return this.form.get(name) as FormControl;
  }
  deptName(id: number) {
    return departmentName(this.people.departments(), id);
  }
  cur(v: number) {
    return formatCurrency(v, this.lang());
  }

  submit(jobId: number) {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.value;
    this.recruit.addCandidate({
      name: v.name,
      email: v.email,
      jobId,
      stage: 'triagem',
      rating: 0,
      source: 'Site de carreiras',
      resume: v.message || '—',
    });
    this.ui.notifySuccess(this.transloco.translate('jobs.applyForm.success'));
    this.form.reset({ name: '', email: '', phone: '', linkedin: '', message: '' });
    this.modalOpen.set(false);
  }
}
