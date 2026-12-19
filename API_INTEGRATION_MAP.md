# API Integration Map

| Module | Service | Endpoints used |
|---|---|---|
| Auth | AuthService | POST /api/auth/login, /refresh, /logout; GET /api/admin/me |
| Dashboard | DashboardService | GET /api/admin/dashboard/summary |
| Analytics | AnalyticsService | GET /api/admin/analytics/ai, /analytics/registrations |
| Users | UsersService | GET /api/admin/users, /users/{id}, /users/{id}/usage; PUT /users/{id}/subscription; POST /users/{id}/subscription/activate-term, /change-plan |
| Subscriptions | SubscriptionsService | GET /api/admin/subscriptions, /subscriptions/{id}, /subscriptions/users/{userId}/audit |
| Subscription Requests | SubscriptionRequestsService | GET /api/admin/subscription-requests, /{id}; POST /{id}/approve, /{id}/reject |
| Redemption Codes | RedemptionCodesService | POST /api/admin/redemption-codes; GET list and /{id}; POST /{id}/revoke |
| Support | SupportService | summary, tickets, ticket detail, messages, status, assignee, notes, read |
| FAQ | FaqService | GET list and /{id}; POST; PUT /{id}; PATCH /{id}/active |
| AI Spending (read-only) | AiSpendService | GET /api/admin/ai-spend/overview, /periods, /reservations |
| App Releases | AppReleaseService | POST /api/admin/app-updates/sync (no list/edit/delete exists) |

Not implemented because the backend has no endpoint: role changes, user deletion/suspension, budget editing, release listing/editing, support text search, public FAQ.
