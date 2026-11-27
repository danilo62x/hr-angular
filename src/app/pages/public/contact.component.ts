import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormControl } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '../../core/services/ui.service';
import { COMPANY } from '../../data/mock';
import { IconComponent } from '../../components/ui/icon-base.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [ReactiveFormsModule, TranslocoModule, IconComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('contact.title') }}</h1>
        <p class="mx-auto mt-4 max-w-xl text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-8 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <div class="surface-card rounded-2xl border p-6 md:p-8">
            <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
              <div class="grid gap-4 sm:grid-cols-2">
                <app-form-field [control]="fc('name')" name="name" [label]="t('contact.name')" [errorText]="t('contact.name')" />
                <app-form-field [control]="fc('email')" name="email" [label]="t('contact.email')" type="email" [errorText]="t('contact.email')" />
              </div>
              <app-form-field [control]="fc('subject')" name="subject" [label]="t('contact.subject')" />
              <app-form-field [control]="fc('message')" name="message" [label]="t('contact.message')" control-type="textarea" [rows]="5" [errorText]="t('contact.message')" />
              <button type="submit" class="rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
                {{ t('contact.send') }}
              </button>
            </form>
          </div>
        </div>

        <div class="space-y-4">
          <h2 class="text-sm font-semibold text-heading">{{ t('contact.infoTitle') }}</h2>
          @for (i of info(); track i.label) {
            <div class="surface-card flex items-center gap-3 rounded-xl border p-4">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="i.icon" [size]="18" />
              </span>
              <div>
                <p class="text-xs text-muted">{{ i.label }}</p>
                <p class="text-sm font-medium text-heading">{{ i.value }}</p>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private fb = inject(FormBuilder);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: [''],
    message: ['', Validators.required],
  });

  constructor() {
    usePageTitle('contact.title');
  }

  fc(name: string) {
    return this.form.get(name) as FormControl;
  }
  info() {
    return [
      { icon: 'mail', label: this.transloco.translate('contact.email_'), value: 'rh@nimbus.com' },
      { icon: 'phone', label: this.transloco.translate('contact.phone'), value: '+55 11 4000-1234' },
      { icon: 'map-pin', label: this.transloco.translate('contact.address'), value: COMPANY.city },
    ];
  }
  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.ui.notifySuccess(this.transloco.translate('contact.success'));
    this.form.reset({ name: '', email: '', subject: '', message: '' });
  }
}
