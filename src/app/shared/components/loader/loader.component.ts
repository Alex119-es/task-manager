import { Component } from '@angular/core';

/**
 * LoaderComponent - Spinner de carga reutilizable.
 *
 * ¿Para qué sirve?
 * Muestra una animación de "cargando..." mientras se hacen peticiones HTTP.
 * Mejora la experiencia del usuario: sabe que algo está pasando y no piensa
 * que la app se ha "colgado".
 *
 * ¿Cómo se usa?
 * En cualquier template:
 * @if (tareaService.loading()) {
 *   <app-loader></app-loader>
 * }
 *
 * El @if es la nueva sintaxis de Angular 21 (antes era *ngIf).
 */
@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    <div class="loader-overlay">
      <div class="spinner"></div>
      <p>Cargando...</p>
    </div>
  `,
  styles: [`
    .loader-overlay {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #e94560;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    p {
      margin-top: 0.5rem;
      color: #888;
      font-size: 0.9rem;
    }
  `]
})
export class LoaderComponent {}
