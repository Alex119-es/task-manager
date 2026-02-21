import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * NotFoundComponent - Página de error 404.
 *
 * Se muestra cuando el usuario navega a una URL que NO existe.
 * Configurada en app.routes.ts con path: '**' (comodín).
 *
 * ¿Por qué es necesaria?
 * Sin esta página, si alguien escribe /ruta-que-no-existe,
 * Angular no sabría qué mostrar. Con la ruta '**', capturamos
 * TODAS las URLs no definidas y mostramos un mensaje amigable.
 */
@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found-container">
      <h1>404</h1>
      <h2>Página no encontrada</h2>
      <p>La página que buscas no existe o ha sido movida.</p>
      <a routerLink="/" class="btn btn-primary">Volver al Inicio</a>
    </div>
  `,
  styles: [`
    .not-found-container {
      text-align: center;
      padding: 4rem 0;
    }
    h1 {
      font-size: 6rem;
      color: #e94560;
      margin-bottom: 0;
      line-height: 1;
    }
    h2 {
      color: #1a1a2e;
      margin-bottom: 0.5rem;
    }
    p {
      color: #888;
      margin-bottom: 2rem;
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
  `]
})
export class NotFoundComponent {}
