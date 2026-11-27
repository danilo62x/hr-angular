import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../../components/ui/icon-base.component';
import { usePageTitle } from '../../core/page-title';

const STATS = [
  { value: '120+', key: 'people' },
  { value: '78', key: 'nps' },
  { value: '85%', key: 'remote' },
  { value: '3.4', key: 'tenure' },
];

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('about.title') }}</h1>
        <p class="mx-auto mt-4 max-w-2xl text-lg text-muted">{{ t('about.subtitle') }}</p>
      </div>

      <div class="surface-card mt-12 rounded-2xl border p-6 md:p-8">
        <h2 class="text-xl font-semibold text-heading">{{ t('about.storyTitle') }}</h2>
        <p class="mt-3 text-sm text-muted">{{ t('about.story') }}</p>
      </div>

      <div class="mt-6 grid gap-6 md:grid-cols-2">
        <div class="surface-card rounded-2xl border p-6">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <app-icon name="rocket" [size]="22" />
          </span>
          <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('about.missionTitle') }}</h3>
          <p class="mt-2 text-sm text-muted">{{ t('about.mission') }}</p>
        </div>
        <div class="surface-card rounded-2xl border p-6">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <app-icon name="eye" [size]="22" />
          </span>
          <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('about.visionTitle') }}</h3>
          <p class="mt-2 text-sm text-muted">{{ t('about.vision') }}</p>
        </div>
      </div>

      <div class="mt-12">
        <h2 class="text-center text-xl font-semibold text-heading">{{ t('about.statsTitle') }}</h2>
        <div class="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          @for (s of stats; track s.key) {
            <div class="surface-card rounded-2xl border p-5 text-center">
              <p class="text-2xl font-bold text-heading sm:text-3xl">{{ s.value }}</p>
              <p class="mt-1 text-xs text-muted">{{ t('landing.stats.' + s.key) }}</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class AboutPageComponent {
  readonly stats = STATS;
  constructor() {
    usePageTitle('about.title');
  }
}
