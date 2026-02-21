import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

/**
 * LoginComponent - Formulario de inicio de sesión.
 *
 * ¿Qué son los Reactive Forms?
 * Angular tiene dos formas de crear formularios:
 * 1. Template-driven: la lógica está en el HTML (más simple, menos control)
 * 2. Reactive Forms: la lógica está en TypeScript (más control, validaciones complejas)
 *
 * Usamos Reactive Forms porque:
 * - Las validaciones se definen en TypeScript (más testeable)
 * - Podemos acceder al estado del formulario programáticamente
 * - Es la opción recomendada para formularios complejos
 *
 * ¿Qué es FormBuilder?
 * Un servicio de Angular que simplifica la creación de formularios reactivos.
 * En vez de escribir: new FormGroup({ email: new FormControl('', [Validators.required]) })
 * Escribimos: this.fb.group({ email: ['', [Validators.required]] })
 *
 * ¿Qué es Validators?
 * Funciones de validación predefinidas:
 * - Validators.required → no puede estar vacío
 * - Validators.email → debe tener formato de email válido
 * - Validators.minLength(6) → mínimo 6 caracteres
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Iniciar Sesión</h2>
        <p class="auth-subtitle">Accede a tu cuenta para gestionar tus tareas</p>

        <!-- Mensaje de error -->
        @if (errorMessage()) {
          <div class="alert alert-error">{{ errorMessage() }}</div>
        }

        <!--
          [formGroup]="loginForm" → conecta este <form> con nuestro FormGroup de TypeScript.
          (ngSubmit)="onSubmit()" → cuando se envía el form, ejecuta onSubmit().
        -->
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">

          <!-- Campo Email -->
          <div class="form-group">
            <label for="email">Email</label>
            <!--
              formControlName="email" → conecta este input con el FormControl 'email'.
              Angular sincroniza automáticamente el valor del input con el FormControl.
            -->
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="tu@email.com"
              [class.input-error]="campoInvalido('email')"
            >
            <!--
              Mostrar error solo si:
              1. El campo se ha "tocado" (el usuario hizo click y salió)
              2. El campo tiene errores de validación
            -->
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

          <!--
            [disabled]="loginForm.invalid || loading()"
            - Si el formulario tiene errores, el botón está deshabilitado
            - Si se está enviando (loading), también se deshabilita para evitar doble envío
          -->
          <button
            type="submit"
            class="btn btn-primary btn-block"
            [disabled]="loginForm.invalid || loading()"
          >
            @if (loading()) {
              Iniciando sesión...
            } @else {
              Iniciar Sesión
            }
          </button>
        </form>

        <p class="auth-footer">
          ¿No tienes cuenta? <a routerLink="/register">Regístrate aquí</a>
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
export class LoginComponent {
  /** Formulario reactivo con sus validaciones */
  loginForm: FormGroup;

  /** Signal para el estado de carga (cuando se envía el formulario) */
  loading = signal(false);

  /** Signal para mostrar mensajes de error */
  errorMessage = signal('');

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    /**
     * Crear el formulario con FormBuilder.
     * Cada campo es un array: [valorInicial, [validadores]]
     */
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  /**
   * Comprobar si un campo es inválido (para mostrar errores en el template).
   *
   * ¿Qué es 'touched'?
   * Un campo está "touched" cuando el usuario hizo click en él y luego salió.
   * No mostramos errores hasta que el usuario ha interactuado con el campo.
   *
   * @param campo - Nombre del campo del formulario
   * @returns true si el campo es inválido Y ha sido tocado
   */
  campoInvalido(campo: string): boolean {
    const control = this.loginForm.get(campo);
    return !!(control && control.invalid && control.touched);
  }

  /**
   * Enviar el formulario de login.
   *
   * ¿Qué es async/await?
   * Las llamadas a Supabase son ASÍNCRONAS (tardan un tiempo en responder).
   * async/await nos permite escribir código asíncrono de forma legible:
   * - Sin await: authService.login().then(result => { ... })
   * - Con await: const result = await authService.login()  ← más limpio
   */
  async onSubmit(): Promise<void> {
    if (this.loginForm.invalid) return;

    this.loading.set(true);
    this.errorMessage.set('');

    const { email, password } = this.loginForm.value;
    const result = await this.authService.login(email, password);

    this.loading.set(false);

    if (result.success) {
      // Login exitoso → ir al dashboard
      this.router.navigate(['/dashboard']);
    } else {
      // Login fallido → mostrar error
      this.errorMessage.set(result.error || 'Error al iniciar sesión');
    }
  }
}
