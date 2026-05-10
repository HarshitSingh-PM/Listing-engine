import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { adminGuard } from '@core/guards/admin.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('@features/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('@layout/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('@features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        data: { title: 'Dashboard' }
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('@features/notifications/notifications.component').then(
            (m) => m.NotificationsComponent
          ),
        data: { title: 'Notifications' }
      },
      {
        path: 'pricing',
        loadComponent: () =>
          import('@features/pricing-suggester/pricing-suggester.component').then(
            (m) => m.PricingSuggesterComponent
          ),
        data: { title: 'Pricing Suggester' }
      },
      {
        path: 'listed-cars',
        loadComponent: () =>
          import('@features/listed-cars/listed-cars.component').then(
            (m) => m.ListedCarsComponent
          ),
        data: { title: 'Listed Cars' }
      },
      {
        path: 'inspection',
        loadComponent: () =>
          import('@features/car-inspection/car-inspection.component').then(
            (m) => m.CarInspectionComponent
          ),
        data: { title: 'Car Inspection' }
      },
      {
        path: 'inspection/:id',
        loadComponent: () =>
          import('@features/car-inspection/car-detail.component').then(
            (m) => m.CarDetailComponent
          ),
        data: { title: 'Car Detail' }
      },
      {
        path: 'settings',
        canActivate: [adminGuard],
        loadComponent: () =>
          import('@features/settings/settings.component').then((m) => m.SettingsComponent),
        data: { title: 'Settings' }
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
