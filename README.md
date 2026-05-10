# Carly Portal

Internal listing & procurement workspace for Carly's used-car operations. Built with **Angular 17 (standalone components, signals)** + **TailwindCSS**, designed to be wired to a **SQL Server** backend.

## Modules

| Module | Path | What it does |
| --- | --- | --- |
| Dashboard | `/dashboard` | KPI tiles, daily listing/inspection charts, team performance, recent activity |
| Notifications | `/notifications` | Aged inventory (10/30/90d), price drift > 10%, review/approval pending > 3d |
| Pricing Suggester | `/pricing` | Live cars with AI suggested price, Δ%, raise/lower/hold, one-click apply |
| Listed Cars | `/listed-cars` | Tabbed list (Live / Reserved / Sold out / Deactivated / Deleted) with admin actions |
| Car Inspection | `/inspection` | Draft → Reviewed → Published pipeline with action history; edits to published cars roll them back to Reviewed |
| Settings | `/settings` | User management (admin/viewer), thresholds, audit |

## Roles

- **admin** — full access; can change car status, edit prices, approve/publish, manage users
- **viewer** — read-only across the portal; action buttons render disabled

Demo profiles are seeded — pick **Admin** or **Viewer** on the login screen.

## Run locally

```bash
cd ~/Desktop/carly-portal
npm install
npm start            # opens http://localhost:4200
```

## AI pricing — local vs production

The Pricing Suggester returns suggestions via `core/services/pricing-ai.service.ts`.

- **Local mode (default).** The service returns the seeded suggestion already attached to each car. No API key needed. Re-compute is simulated with a short delay.
- **Production.** Replace `getSuggestion` with a call to your own backend endpoint. The backend should call the Anthropic Messages API using a server-held key — never call Claude directly from the browser.

```ts
// pricing-ai.service.ts (production sketch)
async getSuggestion(carId: string) {
  const car = this.cars.cars().find((c) => c.id === carId);
  if (!car) return null;
  const r = await fetch('/api/pricing/suggest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      car: {
        make: car.make, model: car.model, year: car.year,
        mileageKm: car.mileageKm, condition: car.condition,
        costPriceSar: car.costPriceSar
      },
      market: 'SA'
    })
  });
  return r.json();
}
```

On the backend (e.g. .NET service), use `claude-opus-4-7` with the messages API and a prompt that includes Saudi market context (recent comparable listings, condition adjustments, etc.).

## SQL Server backend (next steps)

The frontend is currently driven by mock services in `core/services/mock-data.ts` and `core/services/*.service.ts`. To wire to SQL Server:

1. Replace `CarService`, `NotificationService`, `UserService`, `AnalyticsService` with HTTP-backed implementations (use `HttpClient`, already provided in `app.config.ts`).
2. Suggested tables:
   - `Cars` (id, vin, make, model, year, mileage_km, condition, cost_sar, list_sar, ai_suggested_sar, ai_suggestion, status, inspection_stage, inspector_id, listing_owner_id, listed_at, updated_at)
   - `CarHistory` (id, car_id, actor_id, action, field, before, after, at)
   - `Users` (id, name, email, role, team, active, created_at)
   - `Notifications` (id, kind, severity, car_id, title, message, created_at, read_by_user_id)
3. Recommended views: `vw_LiveCars`, `vw_PendingPublish`, `vw_AgedInventory`.
4. Notification generation can run as a SQL Agent job that inserts rows based on the same rules wired into `mock-data.ts`.

## Project structure

```
src/app/
├── core/                # Auth, guards, models, services
├── shared/              # Reusable UI (icon, avatar, status pill, pipes)
├── layout/shell/        # Sidebar + topbar shell
└── features/            # One folder per module
    ├── login/
    ├── dashboard/
    ├── notifications/
    ├── pricing-suggester/
    ├── listed-cars/
    ├── car-inspection/
    └── settings/
```

All routes outside `/login` are guarded by `authGuard`. `/settings` additionally requires `adminGuard`.
