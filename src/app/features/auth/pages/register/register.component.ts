import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

/**
 * RegisterComponent - Formulario de registro de nuevos usuarios.
 *
 * Validaciones implementadas:
 * 1. Nombre: obligatorio
 * 2. Email: obligatorio + formato válido
 * 3. Contraseña: obligatorio + mínimo 6 caracteres
 * 4. Confirmar contraseña: debe coincidir con la contraseña
 *
 * ¿Qué es un validador personalizado?
 * Angular tiene validadores predefinidos (required, email, minLength...),
 * pero a veces necesitas uno propio. Aquí creamos 'passwordsMatchValidator'
 * para verificar que las dos contraseñas coinciden.
 *
 * Un validador personalizado es una función que recibe un AbstractControl
 * y devuelve null (si es válido) o un objeto de errores (si es inválido).
 */
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Crear Cuenta</h2>
        <p class="auth-subtitle">Regístrate para empezar a gestionar tus tareas</p>

        @if (errorMessage()) {
          <div class="alert alert-error">{{ errorMessage() }}</div>
        }

        @if (successMessage()) {
          <div class="alert alert-success">{{ successMessage() }}</div>
        }

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">

          <!-- Campo Nombre -->
          <div class="form-group">
            <label for="nombre">Nombre</label>
            <input
              id="nombre"
              type="text"
              formControlName="nombre"
              placeholder="Tu nombre"
              [class.input-error]="campoInvalido('nombre')"
            >
            @if (campoInvalido('nombre')) {
              <span class="error-text">El nombre es obligatorio</span>
            }
          </div>

          <!-- Campo Email -->
          <div class="form-group">
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="tu@email.com"
              [class.input-error]="campoInvalido('email')"
            >
            @if (campoInvalido('email')) {
              <span class="error-text">Introduce un email válido</span>
            }
          </div>

          <!-- Campo Contraseña -->
          <div class="form-group">
            <label for="password">Contraseña</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="Mínimo 6 caracteres"
              [class.input-error]="campoInvalido('password')"
            >
            @if (campoInvalido('password')) {
              <span class="error-text">La contraseña debe tener al menos 6 caracteres</span>
            }
          </div>

          <!-- Campo Confirmar Contraseña -->
          <div class="form-group">
            <label for="confirmPassword">Confirmar Contraseña</label>
            <input
              id="confirmPassword"
              type="password"
              formControlName="confirmPassword"
              placeholder="Repite la contraseña"
              [class.input-error]="campoInvalido('confirmPassword') || passwordsNoCoinciden()"
            >
            @if (campoInvalido('confirmPassword')) {
              <span class="error-text">Confirma tu contraseña</span>
            }
            @if (passwordsNoCoinciden()) {
              <span class="error-text">Las contraseñas no coinciden</span>
            }
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-block"
            [disabled]="registerForm.invalid || loading()"
          >
            @if (loading()) {
              Creando cuenta...
            } @else {
              Crear Cuenta
            }
          </button>
        </form>

        <p class="auth-footer">
          ¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión aquí</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      padding: 2rem 0;
    }
    .auth-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    }
    h2 {
      text-align: center;
      color: #1a1a2e;
      margin-bottom: 0.3rem;
    }
    .auth-subtitle {
      text-align: center;
      color: #888;
      margin-bottom: 1.5rem;
      font-size: 0.9rem;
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
    input {
      width: 100%;
      padding: 0.7rem;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 1rem;
      transition: border-color 0.3s;
      box-sizing: border-box;
    }
    input:focus {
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
    .alert {
      padding: 0.8rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
    .alert-error {
      background: #ffeaea;
      color: #e74c3c;
      border: 1px solid #f5c6cb;
    }
    .alert-success {
      background: #e8f5e9;
      color: #2e7d32;
      border: 1px solid #c8e6c9;
    }
    .btn {
      padding: 0.7rem 1.5rem;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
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
    .btn-block {
      width: 100%;
    }
    .auth-footer {
      text-align: center;
      margin-top: 1.2rem;
      color: #888;
      font-size: 0.9rem;
    }
    .auth-footer a {
      color: #e94560;
      text-decoration: none;
      font-weight: 600;
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    /**
     * Crear el formulario con validador personalizado a nivel de GRUPO.
     *
     * ¿Qué es un validador a nivel de grupo?
     * Los validadores normales (required, email) validan UN campo.
     * Pero para comparar DOS campos (password vs confirmPassword),
     * necesitamos un validador que tenga acceso a TODO el formulario.
     * Por eso lo pasamos en el segundo parámetro de fb.group().
     */
    this.registerForm = this.fb.group({
      nombre: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordsMatchValidator
    });
  }

  /**
   * Validador personalizado: verifica que password y confirmPassword coinciden.
   *
   * @param control - El FormGroup completo (tiene acceso a todos los campos)
   * @returns null si las contraseñas coinciden, o un error 'passwordsMismatch' si no
   */
  passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (password && confirmPassword && password !== confirmPassword) {
      return { passwordsMismatch: true };
    }
    return null; // null = sin errores = válido
  }

  /** Comprobar si un campo individual es inválido */
  campoInvalido(campo: string): boolean {
    const control = this.registerForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  /** Comprobar si las contraseñas no coinciden (error a nivel de grupo) */
  passwordsNoCoinciden(): boolean {
    return !!(
      this.registerForm.hasError('passwordsMismatch') &&
      this.registerForm.get('confirmPassword')?.touched
    );
  }

  /**
   * Enviar el formulario de registro.
   * Si es exitoso, redirige al dashboard automáticamente.
   */
  async onSubmit(): Promise<void> {
    if (this.registerForm.invalid) return;

    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const { nombre, email, password } = this.registerForm.value;
    const result = await this.authService.register(nombre, email, password);

    this.loading.set(false);

    if (result.success) {
      this.successMessage.set('¡Cuenta creada correctamente! Redirigiendo...');
      // Esperar 1 segundo para que el usuario vea el mensaje de éxito
      setTimeout(() => {
        this.router.navigate(['/dashboard']);
      }, 1000);
    } else {
      this.errorMessage.set(result.error || 'Error al crear la cuenta');
    }
  }
}
