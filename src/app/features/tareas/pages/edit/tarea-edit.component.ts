import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TareaService } from '../../services/tarea.service';
import { Tarea } from '../../../../shared/models/tarea.model';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';

/**
 * TareaEditComponent - Formulario de edición de una tarea existente.
 *
 * SOLO ADMIN puede acceder a esta página (protegido por authGuard + roleGuard).
 *
 * ¿Qué es "formulario pre-rellenado"?
 * Cuando editas una tarea, los campos del formulario ya tienen los valores
 * actuales de la tarea. Así cambias solo lo que necesites.
 *
 * ¿Cómo se pre-rellena?
 * 1. Obtenemos el ID de la URL (ActivatedRoute)
 * 2. Buscamos la tarea en la BD (TareaService.getById)
 * 3. Llenamos el formulario con patchValue() o setValue()
 */
@Component({
  selector: 'app-tarea-edit',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LoaderComponent],
  template: `
    <div class="edit-container">
      <a routerLink="/tareas" class="back-link">← Volver a la lista</a>

      @if (loadingInit()) {
        <app-loader />
      } @else if (!tarea()) {
        <div class="error-state">
          <h2>Tarea no encontrada</h2>
          <a routerLink="/tareas" class="btn btn-primary">Volver a la lista</a>
        </div>
      } @else {
        <div class="form-card">
          <h1>✏️ Editar Tarea</h1>

          @if (errorMessage()) {
            <div class="alert alert-error">{{ errorMessage() }}</div>
          }

          <form [formGroup]="tareaForm" (ngSubmit)="onSubmit()">

            <!-- Título -->
            <div class="form-group">
              <label for="titulo">Título *</label>
              <input
                id="titulo"
                type="text"
                formControlName="titulo"
                [class.input-error]="campoInvalido('titulo')"
              >
              @if (campoInvalido('titulo')) {
                <span class="error-text">El título es obligatorio</span>
              }
            </div>

            <!-- Descripción -->
            <div class="form-group">
              <label for="descripcion">Descripción</label>
              <textarea
                id="descripcion"
                formControlName="descripcion"
                rows="4"
              ></textarea>
            </div>

            <!-- Estado completada -->
            <div class="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  formControlName="completada"
                >
                Tarea completada
              </label>
            </div>

            <div class="form-actions">
              <button
                type="submit"
                class="btn btn-primary"
                [disabled]="tareaForm.invalid || loading()"
              >
                @if (loading()) {
                  Guardando...
                } @else {
                  Guardar Cambios
                }
              </button>
              <a routerLink="/tareas" class="btn btn-secondary">Cancelar</a>
            </div>
          </form>
        </div>
      }
    </div>
  `,
  styles: [`
    .edit-container {
      padding: 1rem 0;
    }
    .back-link {
      color: #e94560;
      text-decoration: none;
      font-weight: 600;
      display: inline-block;
      margin-bottom: 1rem;
    }
    .form-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      max-width: 600px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.08);
    }
    h1 {
      color: #1a1a2e;
      margin-bottom: 1.5rem;
    }
    .form-group {
      margin-bottom: 1.2rem;
    }
    label {
      display: block;
      margin-bottom: 0.4rem;
      font-weight: 600;
      color: #333;
      font-size: 0.9rem;
    }
    input[type="text"], textarea {
      width: 100%;
      padding: 0.7rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
      box-sizing: border-box;
      font-family: inherit;
    }
    input:focus, textarea:focus {
      outline: none;
      border-color: #e94560;
    }
    input.input-error {
      border-color: #e74c3c;
    }
    .checkbox-group label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
    }
    .checkbox-group input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }
    .error-text {
      color: #e74c3c;
      font-size: 0.8rem;
      margin-top: 0.3rem;
      display: block;
    }
    .alert-error {
      background: #ffeaea;
      color: #e74c3c;
      border: 1px solid #f5c6cb;
      padding: 0.8rem;
      border-radius: 8px;
      margin-bottom: 1rem;
    }
    .error-state {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 12px;
    }
    .form-actions {
      display: flex;
      gap: 0.8rem;
      margin-top: 1rem;
    }
    .btn {
      padding: 0.7rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
      text-decoration: none;
    }
    .btn-primary {
      background: #e94560;
      color: white;
    }
    .btn-primary:hover:not(:disabled) {
      background: #d63851;
    }
    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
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
export class TareaEditComponent implements OnInit {
  tareaForm: FormGroup;
  tarea = signal<Tarea | null>(null);
  loadingInit = signal(true);
  loading = signal(false);
  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private tareaService: TareaService
  ) {
    this.tareaForm = this.fb.group({
      titulo: ['', [Validators.required]],
      descripcion: [''],
      completada: [false]
    });
  }

  /**
   * Al inicializar, cargar la tarea y pre-rellenar el formulario.
   *
   * ¿Qué es patchValue()?
   * Llena los campos del formulario con los valores proporcionados.
   * A diferencia de setValue(), patchValue() no exige que pases TODOS los campos.
   * Puedes pasar solo los que quieras rellenar.
   */
  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      const tarea = await this.tareaService.getById(id);
      if (tarea) {
        this.tarea.set(tarea);
        // Pre-rellenar el formulario con los datos actuales de la tarea
        this.tareaForm.patchValue({
          titulo: tarea.titulo,
          descripcion: tarea.descripcion,
          completada: tarea.completada
        });
      }
    }

    this.loadingInit.set(false);
  }

  campoInvalido(campo: string): boolean {
    const control = this.tareaForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  /**
   * Guardar los cambios de la tarea editada.
   */
  async onSubmit(): Promise<void> {
    if (this.tareaForm.invalid || !this.tarea()?.id) return;

    this.loading.set(true);
    this.errorMessage.set('');

    const resultado = await this.tareaService.update(
      this.tarea()!.id!,
      this.tareaForm.value
    );

    this.loading.set(false);

    if (resultado) {
      this.router.navigate(['/tareas']);
    } else {
      this.errorMessage.set('Error al actualizar la tarea.');
    }
  }
}
