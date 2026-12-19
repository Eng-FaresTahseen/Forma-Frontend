import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { adminGuard } from '../../core/guards/admin.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/login/login.component').then((m) => m.LoginComponent),
    title: 'Forma Admin — Login',
  },
  {
    path: 'access-denied',
    loadComponent: () =>
      import('./auth/access-denied.component').then(
        (m) => m.AccessDeniedComponent
      ),
    title: 'Forma Admin — Access Denied',
  },
  {
    path: '',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./shell/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
        title: 'Forma Admin — Dashboard',
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('./analytics/analytics.component').then(
            (m) => m.AnalyticsComponent
          ),
        title: 'Forma Admin — Analytics',
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./users/user-list/user-list.component').then(
            (m) => m.UserListComponent
          ),
        title: 'Forma Admin — Users',
      },
      {
        path: 'users/:userId',
        loadComponent: () =>
          import('./users/user-detail/user-detail.component').then(
            (m) => m.UserDetailComponent
          ),
        title: 'Forma Admin — User detail',
      },
      {
        path: 'subscriptions',
        loadComponent: () =>
          import(
            './subscriptions/subscription-list/subscription-list.component'
          ).then((m) => m.SubscriptionListComponent),
        title: 'Forma Admin — Subscriptions',
      },
      {
        path: 'subscriptions/:subscriptionId',
        loadComponent: () =>
          import(
            './subscriptions/subscription-detail/subscription-detail.component'
          ).then((m) => m.SubscriptionDetailComponent),
        title: 'Forma Admin — Subscription audit',
      },
      {
        path: 'support',
        loadComponent: () =>
          import('./support/ticket-list/ticket-list.component').then(
            (m) => m.TicketListComponent
          ),
        title: 'Forma Admin — Support',
      },
      {
        path: 'support/:ticketId',
        loadComponent: () =>
          import('./support/ticket-detail/ticket-detail.component').then(
            (m) => m.TicketDetailComponent
          ),
        title: 'Forma Admin — Ticket',
      },
      {
        path: 'faq',
        loadComponent: () =>
          import('./faq/faq-list/faq-list.component').then(
            (m) => m.FaqListComponent
          ),
        title: 'Forma Admin — FAQ',
      },
      {
        path: 'faq/new',
        loadComponent: () =>
          import('./faq/faq-form/faq-form.component').then(
            (m) => m.FaqFormComponent
          ),
        title: 'Forma Admin — New FAQ',
      },
      {
        path: 'faq/:faqId/edit',
        loadComponent: () =>
          import('./faq/faq-form/faq-form.component').then(
            (m) => m.FaqFormComponent
          ),
        title: 'Forma Admin — Edit FAQ',
      },
      {
        path: 'subscription-requests',
        loadComponent: () =>
          import('./subscription-requests/subscription-requests.component').then(
            (m) => m.SubscriptionRequestsComponent
          ),
        title: 'Forma Admin — Subscription Requests',
      },
      {
        path: 'redemption-codes',
        loadComponent: () =>
          import('./redemption-codes/redemption-codes.component').then(
            (m) => m.RedemptionCodesComponent
          ),
        title: 'Forma Admin — Redemption Codes',
      },
      {
        path: 'ai-spend',
        loadComponent: () =>
          import('./ai-spend/ai-spend.component').then((m) => m.AiSpendComponent),
        title: 'Forma Admin — AI Spending',
      },
      {
        path: 'app-releases',
        loadComponent: () =>
          import('./app-releases/app-releases.component').then(
            (m) => m.AppReleasesComponent
          ),
        title: 'Forma Admin — App Releases',
      },
    ],
  },
];
