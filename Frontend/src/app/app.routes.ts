import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadComponent: () => import('./auth/auth.component'),
    children: [
      {
        path: 'login',
        title: 'Login',
        loadComponent: () => import('./auth/login/login.component'),
      },
      {
        path: 'register',
        title: 'Register',
        loadComponent: () => import('./auth/register/register.component'),
      },
    ],
  },
  {
    // canActivate: [authGuard],
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard.component'),
    children: [
      {
        path: 'home',
        title: 'Home',
        loadComponent: () => import('./pages/home/home.component'),
      },
      {
        path: 'homeAuth',
        title: 'HomeAuth',
        loadComponent: () => import('./pages/homeAuth/homeAuth.component'),
      },
      {
        path: 'SaludFisica',
        title: 'SaludFisica',
        loadComponent: () =>
          import('./pages/salud-fisica/salud-fisica.component'),
      },
      {
        path: 'SaludMental',
        title: 'SaludMental',
        loadComponent: () =>
          import('./pages/salud-mental/salud-mental.component'),
      },
      {
        path: 'nutricion',
        title: 'nutricion',
        loadComponent: () =>
          import('./pages/nutricion/nutricion.component'),
      },
      {
        path: 'perfil',
        title: 'PerfilUser',
        loadComponent: () =>
          import('./views/user/perfilUser/perfilUser.component'),
        children: [
          {
            path: 'editProfile',
            title: 'EditProfile',
            loadComponent: () =>
              import('./views/user/perfilUser/editUser/editUser.component'),
          },
          {
            path: 'editPhysicaldata',
            title: 'EditPhysicaldata',
            loadComponent: () =>
              import ('./views/user/perfilUser/editPhysicalDataUser/editPhysicalDataUser.component'),
          }
        ],
      },
      {
        path: 'rutinas',
        title: 'rutinas',
        loadComponent: () => import('./pages/routines/routines.component'),
      },
      {
        path: 'reportes',
        title: 'reportes',
        loadComponent: () =>
          import('./pages/body-report/body-report.component'),
      },
    ],
  },
  {
    path: '',
    redirectTo: 'dashboard/home',
    pathMatch: 'full',
  },
];
