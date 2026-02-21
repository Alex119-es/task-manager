import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { TareaService } from '../../services/tarea.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Tarea } from '../../../../shared/models/tarea.model';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';

/**
 * TareaDetailComponent - Vista de detalle de UNA tarea.
 *
 * ¿Qué es ActivatedRoute?
 * Es un servicio de Angular que te da información sobre la ruta ACTUAL.
 * Si la URL es /tareas/abc-123, ActivatedRoute te da acceso al parámetro 'abc-123'.
 *
 * ¿Cómo lee el parámetro :id de la URL?
 * this.route.snapshot.paramMap.get('id')
 * - snapshot: una "foto" de la ruta en este momento
 * - paramMap: mapa de parámetros de la URL
 * - get('id'): obtiene el valor del parámetro ':id'
 */
@Component({
  selector: 'app-tarea-detail',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  template: `
    <div class="detail-container">
      <a routerLink="/tareas" class="back-link">← Volver a la lista</a>

      @if (loading()) {
        <app-loader />
      } @else if (tarea()) {
        <div class="detail-card">
          <div class="detail-header">
            <h1>
              @if (tarea()!.completada) { ✅ } @else { ⏳ }
              {{ tarea()!.titulo }}
            </h1>
            <span class="status-badge" [class.completada]="tarea()!.completada">
              {{ tarea()!.completada ? 'Completada' : 'Pendiente' }}
            </span>
          </div>

          <div class="detail-body">
            <div class="detail-field">
              <label>Descripción</label>
              <p>{{ tarea()!.descripcion || 'Sin descripción' }}</p>
            </div>

            <div class="detail-field">
              <label>Fecha de creación</label>
              <p>{{ tarea()!.created_at ? formatearFecha(tarea()!.created_at!) : 'No disponible' }}</p>
            </div>
          </div>

          <div class="detail-actions">
            @if (authService.isAdmin()) {
              <a [routerLink]="['/tareas/editar', tarea()!.id]" class="btn btn-edit">
                ✏️ Editar
              </a>
              <button class="btn btn-danger" (click)="confirmarEliminar()">
                🗑️ Eliminar
              </button>
            }
          </div>
        </div>
      } @else {
        <div class="error-state">
          <h2>Tarea no encontrada</h2>
          <p>La tarea que buscas no existe.</p>
          <a routerLink="/tareas" class="btn btn-primary">Volver a la lista</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-container {
      padding: 1rem 0;
    }
    .back-link {
      color: #e94560;
      text-decoration: none;
      font-weight: 600;
      display: inline-block;
      margin-bottom: 1rem;
    }
    .back-link:hover {
      text-decoration: underline;
    }
    .detail-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 15px rgba(0,0,0,0.08);
    }
    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
      gap: 1rem;
    }
    .detail-header h1 {
      margin: 0;
      color: #1a1a2e;
      font-size: 1.5rem;
    }
    .status-badge {
      padding: 0.4rem 0.8rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
      background: #fff3cd;
      color: #856404;
      white-space: nowrap;
    }
    .status-badge.completada {
      background: #d4edda;
      color: #155724;
    }
    .detail-field {
      margin-bottom: 1.2rem;
    }
    .detail-field label {
      display: block;
      font-weight: 600;
      color: #888;
      font-size: 0.85rem;
      text-transform: uppercase;
      margin-bottom: 0.3rem;
    }
    .detail-field p {
      color: #333;
      font-size: 1rem;
      margin: 0;
    }
    .detail-actions {
      display: flex;
      gap: 0.8rem;
      margin-top: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid #eee;
    }
    .error-state {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.08);
    }
    .btn {
      padding: 0.6rem 1.2rem;
      border: none;
      border-radius: 8px;
      text-decoration: none;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }
    .btn-primary {
      background: #e94560;
      color: white;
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
  `]
})
export class TareaDetailComponent implements OnInit {
  tarea = signal<Tarea | null>(null);
  loading = signal(true);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tareaService: TareaService,
    public authService: AuthService
  ) {}

  /**
   * Al inicializar, lee el ID de la URL y busca la tarea en la BD.
   */
  async ngOnInit(): Promise<void> {
    // Obtener el parámetro :id de la URL
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      const tarea = await this.tareaService.getById(id);
      this.tarea.set(tarea);
    }

    this.loading.set(false);
  }

  /**
   * Formatear fecha ISO a formato legible.
   */
  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Confirmar y eliminar la tarea actual.
   */
  async confirmarEliminar(): Promise<void> {
    const tarea = this.tarea();
    if (!tarea?.id) return;

    const confirmado = window.confirm(
      `¿Estás seguro de que quieres eliminar "${tarea.titulo}"?`
    );

    if (confirmado) {
      const eliminada = await this.tareaService.delete(tarea.id);
      if (eliminada) {
        this.router.navigate(['/tareas']);
      }
    }
  }
}
