import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { TareaService } from '../../../tareas/services/tarea.service';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';

/**
 * DashboardComponent - Panel principal del usuario autenticado.
 *
 * Muestra un resumen de las tareas del usuario:
 * - Total de tareas
 * - Tareas completadas
 * - Tareas pendientes
 *
 * ¿Qué es OnInit?
 * Es un "lifecycle hook" (gancho del ciclo de vida) de Angular.
 * ngOnInit() se ejecuta UNA VEZ después de que Angular crea el componente.
 * Es el lugar ideal para cargar datos (como las tareas de la BD).
 *
 * ¿Por qué no cargar datos en el constructor?
 * El constructor se usa solo para inyección de dependencias.
 * La lógica de inicialización va en ngOnInit() porque Angular
 * garantiza que los inputs y dependencias ya están listos.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, LoaderComponent],
  template: `
    <div class="dashboard-container">
      <h1>Dashboard</h1>
      <p class="welcome">Bienvenido, <strong>{{ authService.currentUser()?.nombre }}</strong>
        @if (authService.isAdmin()) {
          <span class="badge-admin">ADMIN</span>
        } @else {
          <span class="badge-user">USUARIO</span>
        }
      </p>

      @if (loading()) {
        <app-loader />
      } @else {
        <!-- Tarjetas de resumen -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-number">{{ totalTareas() }}</div>
            <div class="stat-label">Total Tareas</div>
          </div>
          <div class="stat-card completadas">
            <div class="stat-number">{{ tareasCompletadas() }}</div>
            <div class="stat-label">Completadas</div>
          </div>
          <div class="stat-card pendientes">
            <div class="stat-number">{{ tareasPendientes() }}</div>
            <div class="stat-label">Pendientes</div>
          </div>
        </div>

        <!-- Acciones rápidas -->
        <div class="quick-actions">
          <h2>Acciones Rápidas</h2>
          <div class="actions-grid">
            <a routerLink="/tareas" class="action-card">
              📋 Ver todas las tareas
            </a>
            <a routerLink="/tareas/nueva" class="action-card">
              ➕ Crear nueva tarea
            </a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 1rem 0;
    }
    h1 {
      color: #1a1a2e;
      margin-bottom: 0.3rem;
    }
    .welcome {
      color: #666;
      margin-bottom: 2rem;
      font-size: 1.1rem;
    }
    .badge-admin {
      background: #e94560;
      color: white;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 700;
      margin-left: 8px;
    }
    .badge-user {
      background: #3498db;
      color: white;
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 700;
      margin-left: 8px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
      box-shadow: 0 4px 15px rgba(0,0,0,0.08);
      border-left: 4px solid #1a1a2e;
    }
    .stat-card.completadas {
      border-left-color: #27ae60;
    }
    .stat-card.pendientes {
      border-left-color: #f39c12;
    }
    .stat-number {
      font-size: 2.5rem;
      font-weight: 700;
      color: #1a1a2e;
    }
    .stat-label {
      color: #888;
      font-size: 0.9rem;
      margin-top: 0.3rem;
    }
    .quick-actions h2 {
      color: #1a1a2e;
      margin-bottom: 1rem;
    }
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }
    .action-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
      text-decoration: none;
      color: #333;
      font-weight: 600;
      box-shadow: 0 4px 15px rgba(0,0,0,0.08);
      transition: all 0.3s;
      font-size: 1.1rem;
    }
    .action-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.12);
      color: #e94560;
    }
  `]
})
export class DashboardComponent implements OnInit {
  loading = signal(true);
  totalTareas = signal(0);
  tareasCompletadas = signal(0);
  tareasPendientes = signal(0);

  constructor(
    public authService: AuthService,
    private tareaService: TareaService
  ) {}

  /**
   * Se ejecuta al inicializar el componente.
   * Carga las tareas y calcula las estadísticas.
   */
  async ngOnInit(): Promise<void> {
    const tareas = await this.tareaService.getAll();
    this.totalTareas.set(tareas.length);
    this.tareasCompletadas.set(tareas.filter(t => t.completada).length);
    this.tareasPendientes.set(tareas.filter(t => !t.completada).length);
    this.loading.set(false);
  }
}
