import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TareaService } from '../../services/tarea.service';

/**
 * TareaCreateComponent - Formulario para crear una nueva tarea.
 *
 * Solo usuarios AUTENTICADOS pueden acceder (protegido por authGuard).
 * Tanto usuarios normales como admin pueden crear tareas.
 */
@Component({
  selector: 'app-tarea-create',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="create-container">
      <a routerLink="/tareas" class="back-link">← Volver a la lista</a>

      <div class="form-card">
        <h1>➕ Nueva Tarea</h1>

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
              placeholder="¿Qué necesitas hacer?"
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
              placeholder="Descripción detallada (opcional)"
              rows="4"
            ></textarea>
          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="tareaForm.invalid || loading()"
            >
              @if (loading()) {
                Creando...
              } @else {
                Crear Tarea
              }
            </button>
            <a routerLink="/tareas" class="btn btn-secondary">Cancelar</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .create-container {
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
    input, textarea {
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
export class TareaCreateComponent {
  tareaForm: FormGroup;
  loading = signal(false);
  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private tareaService: TareaService,
    private router: Router
  ) {
    this.tareaForm = this.fb.group({
      titulo: ['', [Validators.required]],
      descripcion: ['']
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.tareaForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  /**
   * Crear la tarea y redirigir a la lista.
   */
  async onSubmit(): Promise<void> {
    if (this.tareaForm.invalid) return;

    this.loading.set(true);
    this.errorMessage.set('');

    const tarea = await this.tareaService.create(this.tareaForm.value);

    this.loading.set(false);

    if (tarea) {
      this.router.navigate(['/tareas']);
    } else {
      this.errorMessage.set('Error al crear la tarea. Inténtalo de nuevo.');
    }
  }
}
