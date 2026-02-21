import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * HomeComponent - Página principal pública.
 *
 * Es la primera página que ve cualquier visitante.
 * Si el usuario ya está logueado, le muestra un enlace al Dashboard.
 * Si no, le invita a registrarse o iniciar sesión.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="home-container">
      <h1>📋 Task Manager</h1>
      <p class="subtitle">Gestiona tus tareas de forma simple y eficiente</p>

      @if (authService.isAuthenticated()) {
        <div class="welcome-box">
          <h2>¡Bienvenido, {{ authService.currentUser()?.nombre }}!</h2>
          <p>Ya estás conectado. Accede a tu panel de tareas.</p>
          <div class="home-actions">
            <a routerLink="/dashboard" class="btn btn-primary">Ir al Dashboard</a>
            <a routerLink="/tareas" class="btn btn-secondary">Ver Tareas</a>
          </div>
        </div>
      } @else {
        <div class="welcome-box">
          <h2>Organiza tu día a día</h2>
          <p>Crea una cuenta gratuita y empieza a gestionar tus tareas ahora.</p>
          <div class="features">
            <div class="feature">
              <span class="feature-icon">✅</span>
              <h3>Crea tareas</h3>
              <p>Añade tareas con título y descripción</p>
            </div>
            <div class="feature">
              <span class="feature-icon">📊</span>
              <h3>Dashboard</h3>
              <p>Visualiza el estado de tus tareas</p>
            </div>
            <div class="feature">
              <span class="feature-icon">🔒</span>
              <h3>Seguro</h3>
              <p>Autenticación JWT y roles de usuario</p>
            </div>
          </div>
          <div class="home-actions">
            <a routerLink="/register" class="btn btn-primary">Crear Cuenta</a>
            <a routerLink="/login" class="btn btn-secondary">Iniciar Sesión</a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .home-container {
      text-align: center;
      padding: 2rem 0;
    }
    h1 {
      font-size: 2.5rem;
      color: #1a1a2e;
      margin-bottom: 0.5rem;
    }
    .subtitle {
      font-size: 1.2rem;
      color: #666;
      margin-bottom: 2rem;
    }
    .welcome-box {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      max-width: 700px;
      margin: 0 auto;
    }
    .welcome-box h2 {
      color: #1a1a2e;
      margin-bottom: 0.5rem;
    }
    .welcome-box > p {
      color: #666;
      margin-bottom: 1.5rem;
    }
    .features {
      display: flex;
      gap: 1.5rem;
      margin-bottom: 2rem;
      justify-content: center;
    }
    .feature {
      flex: 1;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 8px;
    }
    .feature-icon {
      font-size: 2rem;
    }
    .feature h3 {
      margin: 0.5rem 0 0.3rem;
      color: #1a1a2e;
    }
    .feature p {
      font-size: 0.85rem;
      color: #888;
    }
    .home-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }
    .btn {
      padding: 0.7rem 1.5rem;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      transition: all 0.3s;
    }
    .btn-primary {
      background: #e94560;
      color: white;
    }
    .btn-primary:hover {
      background: #d63851;
    }
    .btn-secondary {
      background: #f0f0f0;
      color: #333;
    }
    .btn-secondary:hover {
      background: #e0e0e0;
    }
  `]
})
export class HomeComponent {
  constructor(public authService: AuthService) {}
}
