import { Routes } from '@angular/router';
import { authGuard } from './guard/auth-guard';
import { homeGuard } from './guard/home-guard';
import { roleGuard } from './guard/role-guard';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Dashboard } from './pages/admin/dashboard/dashboard';
import { Logs } from './pages/admin/logs/logs';
import { ManageProducts } from './pages/admin/manage-products/manage-products';
import { ManageUsers } from './pages/admin/manage-users/manage-users';
import { ConfirmEmail } from './pages/auth/confirm-email/confirm-email';
import { ForgetPassword } from './pages/auth/forget-password/forget-password';
import { Login } from './pages/auth/login/login';
import { ResetPassword } from './pages/auth/reset-password/reset-password';
import { Signup } from './pages/auth/signup/signup';
import { Error } from './pages/error/error';
import { About } from './pages/user/about/about';
import { Cart } from './pages/user/cart/cart';
import { Home } from './pages/user/home/home';
import { ProductDetails } from './pages/user/product-details/product-details';
import { Products } from './pages/user/products/products';
import { Profile } from './pages/user/profile/profile';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: Home, title: 'Home — NTI Shop' },
      { path: 'about', component: About, title: 'About — NTI Shop' },
      { path: 'cart', component: Cart, title: 'Shopping Cart — NTI Shop' },
      { path: 'products', component: Products, title: 'Products — NTI Shop' },
      {
        path: 'products/:id',
        component: ProductDetails,
        canActivate: [authGuard],
        title: 'Product Details — NTI Shop',
      },
      {
        path: 'me',
        component: Profile,
        canActivate: [authGuard],
        title: 'My Profile — NTI Shop',
      },
    ],
  },
  {
    path: 'auth',
    component: AuthLayout,
    canActivate: [homeGuard],
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: Login, title: 'Login — NTI Shop' },
      { path: 'signup', component: Signup, title: 'Sign Up — NTI Shop' },
      {
        path: 'confirm-email',
        component: ConfirmEmail,
        title: 'Confirm Email — NTI Shop',
      },
      {
        path: 'forget-password',
        component: ForgetPassword,
        title: 'Forgot Password — NTI Shop',
      },
      {
        path: 'reset-password/:token',
        component: ResetPassword,
        title: 'Reset Password — NTI Shop',
      },
    ],
  },
  {
    path: 'admin',
    component: AdminLayout,
    data: { role: 'admin' },
    canActivate: [roleGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard, title: 'Dashboard — Admin' },
      {
        path: 'products',
        component: ManageProducts,
        title: 'Manage Products — Admin',
      },
      { path: 'users', component: ManageUsers, title: 'Manage Users — Admin' },
      { path: 'logs', component: Logs, title: 'System Logs — Admin' },
    ],
  },
  { path: '**', component: Error, title: '404 — Not Found' },
];
