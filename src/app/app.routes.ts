import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },
  { path: 'esqueci-senha', loadComponent: () => import('./pages/public/forgot-password.component').then((m) => m.ForgotPasswordPageComponent) },

  // App (guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'funcionarios', loadComponent: () => import('./pages/app/employees.component').then((m) => m.EmployeesPageComponent) },
      { path: 'recrutamento', loadComponent: () => import('./pages/app/recruitment.component').then((m) => m.RecruitmentPageComponent) },
      { path: 'ponto', loadComponent: () => import('./pages/app/time.component').then((m) => m.TimePageComponent) },
      { path: 'ferias', loadComponent: () => import('./pages/app/leave.component').then((m) => m.LeavePageComponent) },
      { path: 'folha', loadComponent: () => import('./pages/app/payroll.component').then((m) => m.PayrollPageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public careers site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/careers.component').then((m) => m.CareersPageComponent) },
      { path: 'vagas', loadComponent: () => import('./pages/public/jobs.component').then((m) => m.JobsPageComponent) },
      { path: 'vagas/:slug', loadComponent: () => import('./pages/public/job-detail.component').then((m) => m.JobDetailPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
