import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TareaService } from '../../services/tarea.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Tarea } from '../../../../shared/models/tarea.model';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';

/**
 * TareaListComponent - Página de listado de TODAS las tareas.
 *
 * Funcionalidades:
 * - Muestra la lista completa de tareas
 * - Botón para crear nueva tarea (todos los usuarios autenticados)
 * - Botón para editar (solo admin)
 * - Botón para eliminar con confirmación (solo admin)
 * - Mensajes de éxito/error después de operaciones CRUD
 * - Spinner de carga mientras se obtienen los datos
 *
 * ¿Qué es @for?
 * Es la nueva sintaxis de Angular 21 para iterar (antes era *ngFor).
 * @for (tarea of tareas; track tarea.id) es como un "for each" en Java/Python.
 * 'track tarea.id' le dice a Angular cómo identificar cada elemento,
 * para que actualice solo los que cambiaron (optimización de rendimiento).
 */
@Component({
  selector: 'app-tarea-list',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  template: `
    <div class="list-container">
      <div class="list-header">
        <h1>📋 Mis Tareas</h1>
        <a routerLink="/tareas/nueva" class="btn btn-primary">+ Nueva Tarea</a>
      </div>

      <!-- Mensajes de feedback -->
      @if (tareaService.mensajeExito()) {
        <div class="alert alert-success">{{ tareaService.mensajeExito() }}</div>
      }
      @if (tareaService.mensajeError()) {
        <div class="alert alert-error">{{ tareaService.mensajeError() }}</div>
      }

      <!-- Spinner de carga -->
      @if (tareaService.loading()) {
        <app-loader />
      } @else {
        <!-- Lista de tareas -->
        @if (tareaService.tareas().length === 0) {
          <div class="empty-state">
            <p>No hay tareas todavía. ¡Crea tu primera tarea!</p>
            <a routerLink="/tareas/nueva" class="btn btn-primary">Crear Tarea</a>
          </div>
        } @else {
          <div class="tareas-grid">
            <!--
              @for: itera sobre el array de tareas.
              track tarea.id: Angular usa el ID para saber qué elementos
              cambiaron y solo re-renderizar esos (optimización).
            -->
            @for (tarea of tareaService.tareas(); track tarea.id) {
              <div class="tarea-card" [class.completada]="tarea.completada">
                <div class="tarea-header">
                  <h3>
                    @if (tarea.completada) { ✅ } @else { ⏳ }
                    {{ tarea.titulo }}
                  </h3>
                </div>
                <p class="tarea-desc">{{ tarea.descripcion || 'Sin descripción' }}</p>
                <div class="tarea-actions">
                  <!-- Ver detalle: todos los usuarios -->
                  <a [routerLink]="['/tareas', tarea.id]" class="btn btn-small btn-secondary">
                    Ver detalle
                  </a>

                  <!-- Editar y Eliminar: SOLO ADMIN -->
                  @if (authService.isAdmin()) {
                    <a [routerLink]="['/tareas/editar', tarea.id]" class="btn btn-small btn-edit">
                      ✏️ Editar
                    </a>
                    <button class="btn btn-small btn-danger" (click)="confirmarEliminar(tarea)">
                      🗑️ Eliminar
                    </button>
                  }
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .list-container {
      padding: 1rem 0;
    }
    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    .list-header h1 {
      color: #1a1a2e;
      margin: 0;
    }
    .tareas-grid {
      display: grid;
      gap: 1rem;
    }
    .tarea-card {
      background: white;
      border-radius: 12px;
      padding: 1.2rem;
      box-shadow: 0 4px 15px rgba(0,0,0,0.08);
      border-left: 4px solid #f39c12;
      transition: all 0.3s;
    }
    .tarea-card:hover {
      box-shadow: 0 6px 20px rgba(0,0,0,0.12);
    }
    .tarea-card.completada {
      border-left-color: #27ae60;
      opacity: 0.85;
    }
    .tarea-header h3 {
      margin: 0 0 0.5rem;
      color: #1a1a2e;
      font-size: 1.1rem;
    }
    .tarea-desc {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 1rem;
    }
    .tarea-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .empty-state {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.08);
    }
    .empty-state p {
      color: #888;
      margin-bottom: 1rem;
    }
    .alert {
      padding: 0.8rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
    .alert-success {
      background: #e8f5e9;
      color: #2e7d32;
      border: 1px solid #c8e6c9;
    }
    .alert-error {
      background: #ffeaea;
      color: #e74c3c;
      border: 1px solid #f5c6cb;
    }
    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      font-size: 0.85rem;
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
    .btn-edit {
      background: #3498db;
      color: white;
    }
    .btn-edit:hover {
      background: #2980b9;
    }
    .btn-danger {
      background: #e74c3c;
      color: white;
    }
    .btn-danger:hover {
      background: #c0392b;
    }
    .btn-small {
      padding: 0.4rem 0.8rem;
      font-size: 0.8rem;
    }
  `]
})
export class TareaListComponent implements OnInit {

  constructor(
    public tareaService: TareaService,
    public authService: AuthService
  ) {}

  /**
   * Al inicializar el componente, cargar todas las tareas de la BD.
   */
  async ngOnInit(): Promise<void> {
    await this.tareaService.getAll();
  }

  /**
   * Confirmar antes de eliminar una tarea.
   *
   * ¿Qué es window.confirm()?
   * Muestra un diálogo nativo del navegador con "Aceptar" y "Cancelar".
   * Es la forma más simple de pedir confirmación al usuario.
   * En una app más avanzada, usaríamos un modal personalizado.
   *
   * @param tarea - La tarea que se quiere eliminar
   */
  async confirmarEliminar(tarea: Tarea): Promise<void> {
    const confirmado = window.confirm(
      `¿Estás seguro de que quieres eliminar la tarea "${tarea.titulo}"?`
    );

    if (confirmado && tarea.id) {
      await this.tareaService.delete(tarea.id);
    }
  }
}
