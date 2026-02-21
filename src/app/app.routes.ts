import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

/**
 * Rutas de la aplicación.
 *
 * ¿Qué es una ruta?
 * Es la relación entre una URL y un componente. Cuando el usuario
 * escribe "/login" en el navegador, Angular muestra el LoginComponent.
 *
 * ¿Qué es lazy loading (loadComponent)?
 * En vez de cargar TODOS los componentes al inicio (lento),
 * Angular carga cada componente CUANDO el usuario navega a esa ruta.
 * Esto hace que la app arranque más rápido.
 *
 * ¿Qué es canActivate?
 * Un array de "guards" (porteros) que se ejecutan ANTES de cargar la ruta.
 * Si algún guard devuelve false, la ruta NO se carga.
 *
 * Mapa visual de rutas:
 * /              → Home (pública)
 * /login         → Login (pública)
 * /register      → Registro (pública)
 * /dashboard     → Dashboard (protegida: solo usuarios logueados)
 * /tareas        → Lista de tareas (protegida)
 * /tareas/:id    → Detalle de tarea (protegida)
 * /tareas/nueva  → Crear tarea (protegida)
 * /tareas/editar/:id → Editar tarea (protegida: solo admin)
 * **             → 404 Not Found (cualquier ruta que no exista)
 */
export const routes: Routes = [
  // === RUTAS PÚBLICAS (cualquier persona puede acceder) ===
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    title: 'Task Manager - Inicio'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login/login.component').then(m => m.LoginComponent),
    title: 'Iniciar Sesión'
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/pages/register/register.component').then(m => m.RegisterComponent),
    title: 'Crear Cuenta'
  },

  // === RUTAS PRIVADAS (requieren autenticación) ===
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard], // ← Solo usuarios logueados
    title: 'Dashboard'
  },
  {
    path: 'tareas',
    loadComponent: () => import('./features/tareas/pages/list/tarea-list.component').then(m => m.TareaListComponent),
    canActivate: [authGuard],
    title: 'Mis Tareas'
  },
  {
    // IMPORTANTE: 'nueva' debe ir ANTES de ':id' porque Angular evalúa las rutas en orden.
    // Si ':id' fuera primero, Angular interpretaría 'nueva' como un ID.
    path: 'tareas/nueva',
    loadComponent: () => import('./features/tareas/pages/create/tarea-create.component').then(m => m.TareaCreateComponent),
    canActivate: [authGuard],
    title: 'Nueva Tarea'
  },
  {
    // :id es un PARÁMETRO de ruta. Por ejemplo: /tareas/abc-123
    // El componente puede leer este valor con ActivatedRoute.
    path: 'tareas/:id',
    loadComponent: () => import('./features/tareas/pages/detail/tarea-detail.component').then(m => m.TareaDetailComponent),
    canActivate: [authGuard],
    title: 'Detalle de Tarea'
  },
  {
    path: 'tareas/editar/:id',
    loadComponent: () => import('./features/tareas/pages/edit/tarea-edit.component').then(m => m.TareaEditComponent),
    canActivate: [authGuard, roleGuard], // ← Solo admin puede editar
    title: 'Editar Tarea'
  },

  // === RUTA 404 (cualquier URL que no coincida con las anteriores) ===
  {
    // '**' es un comodín: captura TODA ruta que no haya coincidido antes.
    // DEBE ser la ÚLTIMA ruta del array.
    path: '**',
    loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent),
    title: 'Página no encontrada'
  }
];
