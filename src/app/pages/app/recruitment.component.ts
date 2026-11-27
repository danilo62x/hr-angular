import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { RecruitService } from '../../core/services/recruit.service';
import { UiService } from '../../core/services/ui.service';
import { PIPELINE_STAGES, getStage } from '../../data/stages';
import { candidatesByStage, jobTitle } from '../../data/query';
import { formatDate } from '../../lib/format';
import type { Candidate, StageId } from '../../data/types';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { CandidateCardComponent } from '../../components/hr/candidate-card.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { usePageTitle } from '../../core/page-title';

@Component({
  selector: 'app-recruitment-page',
  standalone: true,
  imports: [
    TranslocoModule,
    PageHeaderComponent,
    CandidateCardComponent,
    ModalComponent,
    AvatarComponent,
    IconComponent,
    BadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('ats.title')" [subtitle]="t('ats.subtitle')" [hasAction]="true">
        <select
          [value]="recruit.jobFilter()"
          (change)="setJobFilter($any($event.target).value)"
          class="h-10 rounded-lg border border-themed bg-card-bg px-3 text-sm text-body focus-ring surface-card"
        >
          <option value="">{{ t('ats.allJobs') }}</option>
          @for (j of recruit.jobs(); track j.id) {
            <option [value]="j.id">{{ j.title }}</option>
          }
        </select>
      </app-page-header>

      <div class="flex gap-4 overflow-x-auto pb-4">
        @for (stage of stages; track stage.id) {
          <div
            (dragover)="onDragOver($event, stage.id)"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop(stage.id)"
            [class]="
              'flex w-72 shrink-0 flex-col rounded-2xl border p-3 transition ' +
              (overStage() === stage.id ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed surface-card')
            "
          >
            <div class="mb-3 flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="h-2.5 w-2.5 rounded-full" [style.backgroundColor]="stage.color"></span>
                <span class="text-sm font-semibold text-heading">{{ t('stages.' + stage.nameKey) }}</span>
                <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">{{ listFor(stage.id).length }}</span>
              </div>
            </div>

            <div class="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style="min-height: 80px">
              @for (cand of listFor(stage.id); track cand.id) {
                <app-candidate-card
                  [candidate]="cand"
                  [dragging]="dragId() === cand.id"
                  (dragStart)="handleDragStart($event, cand.id)"
                  (dragEnd)="endDrag()"
                  (cardClick)="active.set(cand)"
                />
              }
              @if (listFor(stage.id).length === 0) {
                <div class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-6 text-xs text-muted">
                  {{ t('ats.dropHere') }}
                </div>
              }
            </div>
          </div>
        }
      </div>

      <app-modal [open]="active() !== null" (closed)="active.set(null)" [title]="t('ats.candidate.title')" size="md">
        @if (active(); as a) {
          <div class="space-y-5">
            <div class="flex items-center gap-3">
              <app-avatar [src]="a.avatar" [name]="a.name" size="lg" />
              <div>
                <p class="text-base font-semibold text-heading">{{ a.name }}</p>
                <p class="text-sm text-muted">{{ a.email }}</p>
              </div>
            </div>

            <dl class="grid grid-cols-2 gap-4 text-sm">
              <div><dt class="text-xs text-muted">{{ t('ats.candidate.appliedFor') }}</dt><dd class="font-medium text-heading">{{ job(a.jobId) }}</dd></div>
              <div><dt class="text-xs text-muted">{{ t('ats.candidate.source') }}</dt><dd class="font-medium text-heading">{{ a.source }}</dd></div>
              <div><dt class="text-xs text-muted">{{ t('ats.candidate.appliedAt') }}</dt><dd class="font-medium text-heading">{{ date(a.appliedAt) }}</dd></div>
              <div>
                <dt class="text-xs text-muted">{{ t('ats.candidate.rating') }}</dt>
                <dd class="mt-0.5 flex items-center gap-0.5">
                  @for (i of [0, 1, 2, 3, 4]; track i) {
                    <app-icon name="star" [size]="14" [class]="i < a.rating ? 'text-warning-500' : 'text-gray-300 dark:text-gray-600'" />
                  }
                </dd>
              </div>
            </dl>

            <div>
              <p class="text-xs text-muted">{{ t('ats.candidate.resume') }}</p>
              <p class="mt-1 rounded-lg border border-themed p-3 text-sm text-body">{{ a.resume }}</p>
            </div>

            <div>
              <p class="mb-2 text-xs text-muted">{{ t('ats.moveTo') }}</p>
              <div class="flex flex-wrap gap-2">
                @for (s of stages; track s.id) {
                  <button type="button" [disabled]="s.id === a.stage" (click)="moveActive(a, s.id)" class="disabled:opacity-40">
                    <app-badge [color]="s.id === a.stage ? 'brand' : 'gray'" [dot]="true">{{ t('stages.' + s.nameKey) }}</app-badge>
                  </button>
                }
              </div>
            </div>
          </div>
        }
      </app-modal>
    </ng-container>
  `,
})
export class RecruitmentPageComponent {
  recruit = inject(RecruitService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly stages = PIPELINE_STAGES;
  readonly dragId = signal<number | null>(null);
  readonly overStage = signal<StageId | null>(null);
  readonly active = signal<Candidate | null>(null);

  private grouped = computed(() => candidatesByStage(this.recruit.candidates(), this.recruit.jobFilter()));

  constructor() {
    usePageTitle('ats.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  setJobFilter(v: string) {
    this.recruit.setJobFilter(v ? Number(v) : '');
  }
  listFor(stage: StageId) {
    return this.grouped()[stage] ?? [];
  }
  job(id: number) {
    return jobTitle(this.recruit.jobs(), id);
  }
  date(iso: string) {
    return formatDate(iso, this.lang());
  }

  private move(id: number, stage: StageId) {
    const cand = this.recruit.candidates().find((c) => c.id === id);
    if (cand && cand.stage !== stage) {
      this.recruit.moveStage(id, stage);
      this.ui.notifySuccess(
        this.transloco.translate('ats.moved', { stage: this.transloco.translate('stages.' + getStage(stage).nameKey) })
      );
    }
  }

  handleDragStart(e: DragEvent, id: number) {
    this.dragId.set(id);
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(id));
    }
  }
  onDragOver(e: DragEvent, stage: StageId) {
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    if (this.overStage() !== stage) this.overStage.set(stage);
  }
  onDragLeave(e: DragEvent) {
    const related = e.relatedTarget as Node | null;
    if (!(e.currentTarget as HTMLElement).contains(related)) this.overStage.set(null);
  }
  onDrop(stage: StageId) {
    const id = this.dragId();
    if (id != null) this.move(id, stage);
    this.endDrag();
  }
  endDrag() {
    this.dragId.set(null);
    this.overStage.set(null);
  }
  moveActive(a: Candidate, stage: StageId) {
    this.move(a.id, stage);
    this.active.set({ ...a, stage });
  }
}
