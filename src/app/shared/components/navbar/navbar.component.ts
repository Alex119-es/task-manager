import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

/**
 * NavbarComponent - Barra de navegación dinámica.
 *
 * ¿Por qué "dinámica"?
 * Porque los enlaces que muestra CAMBIAN según el estado de autenticación:
 * - Si NO estás logueado: muestra Home, Login, Registro
 * - Si ESTÁS logueado: muestra Home, Dashboard, Tareas, Logout
 *
 * ¿Cómo sabe si estás logueado?
 * Usa AuthService.isAuthenticated() que es un computed Signal.
 * Cuando el signal cambia (login/logout), Angular actualiza el navbar
 * AUTOMÁTICAMENTE. No necesitas hacer nada más.
 *
 * ¿Qué es RouterLink?
 * Es como un <a href="..."> pero para Angular.
 * La diferencia: <a href> recarga TODA la página.
 * RouterLink solo cambia el componente visible (SPA = Single Page Application).
 *
 * ¿Qué es RouterLinkActive?
 * Añade una clase CSS al enlace de la ruta ACTIVA.
 * Así puedes resaltar en qué página estás (ej: subrayar "Dashboard" cuando estás en /dashboard).
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="navbar-brand">
        <a routerLink="/" class="logo">📋 Task Manager</a>
      </div>

      <div class="navbar-links">
        <!-- Enlace público: siempre visible -->
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
          Inicio
        </a>

        <!-- Enlaces para usuarios NO autenticados -->
        @if (!authService.isAuthenticated()) {
          <a routerLink="/login" routerLinkActive="active">Iniciar Sesión</a>
          <a routerLink="/register" routerLinkActive="active">Registrarse</a>
        }

        <!-- Enlaces para usuarios AUTENTICADOS -->
        @if (authService.isAuthenticated()) {
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/tareas" routerLinkActive="active">Tareas</a>

          <span class="user-info">
            👤 {{ authService.currentUser()?.nombre }}
            @if (authService.isAdmin()) {
              <span class="badge-admin">ADMIN</span>
            }
          </span>

          <button class="btn-logout" (click)="authService.logout()">
            Cerrar Sesión
          </button>
        }
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.8rem 2rem;
      background: #1a1a2e;
      color: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    }
    .logo {
      font-size: 1.3rem;
      font-weight: bold;
      color: #e94560;
      text-decoration: none;
    }
    .navbar-links {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .navbar-links a {
      color: #ccc;
      text-decoration: none;
      padding: 0.4rem 0.8rem;
      border-radius: 6px;
      transition: all 0.3s;
    }
    .navbar-links a:hover {
      color: white;
      background: rgba(255,255,255,0.1);
    }
    .navbar-links a.active {
      color: #e94560;
      background: rgba(233,69,96,0.1);
    }
    .user-info {
      color: #aaa;
      font-size: 0.9rem;
      margin-left: 0.5rem;
    }
    .badge-admin {
      background: #e94560;
      color: white;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 0.7rem;
      margin-left: 4px;
    }
    .btn-logout {
      background: transparent;
      border: 1px solid #e94560;
      color: #e94560;
      padding: 0.4rem 0.8rem;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s;
    }
    .btn-logout:hover {
      background: #e94560;
      color: white;
    }
  `]
})
export class NavbarComponent {
  /**
   * Inyectamos AuthService como PUBLIC para usarlo directamente en el template.
   *
   * ¿Por qué public y no private?
   * Porque el template HTML necesita acceder a authService.isAuthenticated(),
   * authService.currentUser(), etc. Si fuera private, el template no podría usarlo.
   */
  constructor(public authService: AuthService) {}
}
