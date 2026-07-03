import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './guards/auth.guard';
import { LoginComponent } from './pages/login/login.component';
import { AdminComponent } from './pages/admin/admin.component';
import { ShopComponent } from './pages/shop/shop.component';

export const routes: Routes = [
  // Public route
  {
    path: 'login',
    component: LoginComponent,
  },

  // Protected routes
  {
    path: 'admin',
    component: AdminComponent,
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'shop',
    component: ShopComponent,
    canActivate: [authGuard],
  },

  // Default redirect
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full',
  },

  // Wildcard - redirect to login
  {
    path: '**',
    redirectTo: '/login',
  },
];
