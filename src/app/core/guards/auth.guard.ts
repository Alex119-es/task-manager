import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * AuthGuard - Protege rutas que requieren autenticación.
 *
 * ¿Qué es un Guard en Angular?
 * Es como un "portero" de discoteca. Antes de dejarte entrar a una ruta (página),
 * comprueba si tienes permiso. Si no lo tienes, te redirige a otra página.
 *
 * ¿Qué es CanActivateFn?
 * Es una función que Angular ejecuta ANTES de cargar una ruta.
 * Devuelve true (puedes pasar) o false (no puedes pasar).
 *
 * ¿Cómo se usa?
 * En app.routes.ts:
 * { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] }
 *
 * Flujo:
 * 1. Usuario intenta acceder a /dashboard
 * 2. Angular ejecuta authGuard ANTES de cargar el componente
 * 3. Si el usuario está logueado → true → se carga DashboardComponent
 * 4. Si NO está logueado → false → se redirige a /login
 *
 * ¿Qué es inject()?
 * Es la forma moderna de "inyección de dependencias" en Angular.
 * inject(AuthService) le pide a Angular: "Dame la instancia de AuthService".
 * Solo funciona dentro de un contexto de inyección (guards, servicios, componentes...).
 *
 * @returns true si el usuario está autenticado, redirige a /login si no
 */
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // isAuthenticated() es un computed signal: devuelve true/false
  if (authService.isAuthenticated()) {
    return true; // ✅ El usuario está logueado, puede acceder
  }

  // ❌ No está logueado, redirigir a la página de login
  // router.createUrlTree() crea un objeto de navegación (mejor que router.navigate para guards)
  return router.createUrlTree(['/login']);
};
