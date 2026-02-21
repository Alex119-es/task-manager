import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * RoleGuard - Protege rutas que requieren rol de ADMINISTRADOR.
 *
 * ¿Cuál es la diferencia entre AuthGuard y RoleGuard?
 * - AuthGuard: ¿Estás logueado? → Sí/No
 * - RoleGuard: ¿Eres admin? → Sí/No
 *
 * RoleGuard se usa ADEMÁS de AuthGuard, no en su lugar.
 * Ejemplo en rutas:
 * { path: 'editar/:id', canActivate: [authGuard, roleGuard], component: EditComponent }
 *
 * Flujo:
 * 1. authGuard comprueba si está logueado → si no, redirige a /login
 * 2. roleGuard comprueba si es admin → si no, redirige a /dashboard
 *
 * ¿Por qué dos guards separados?
 * Principio de Responsabilidad Única: cada guard hace UNA cosa.
 * Así podemos reutilizarlos: hay rutas que solo necesitan AuthGuard (ver tareas)
 * y otras que necesitan ambos (editar/eliminar tareas).
 *
 * @returns true si el usuario es admin, redirige a /dashboard si no
 */
export const roleGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // isAdmin() comprueba si el role del usuario es 'admin'
  if (authService.isAdmin()) {
    return true; // ✅ Es admin, puede acceder
  }

  // ❌ No es admin, redirigir al dashboard (no tiene permisos suficientes)
  return router.createUrlTree(['/dashboard']);
};
