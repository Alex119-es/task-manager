import { Injectable, signal, computed } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';
import { User } from '../../shared/models/user.model';

/**
 * AuthService - Servicio principal de autenticación.
 *
 * ¿Qué es @Injectable({ providedIn: 'root' })?
 * Le dice a Angular: "Crea UNA SOLA instancia de este servicio para TODA la app".
 * Esto se llama patrón SINGLETON. Así, cuando el NavbarComponent y el LoginComponent
 * usan AuthService, ambos comparten el MISMO estado (el mismo usuario logueado).
 *
 * ¿Qué es un Signal?
 * Es una variable REACTIVA de Angular. Cuando su valor cambia, Angular
 * actualiza automáticamente cualquier componente que lo esté usando en su template.
 * Es como un "observable simplificado" introducido en Angular 16+.
 *
 * ¿Qué es Supabase?
 * Es un Backend as a Service (BaaS). Nos da: base de datos PostgreSQL,
 * autenticación con JWT, y API REST automática. Todo gratis para proyectos pequeños.
 *
 * ¿Qué es JWT?
 * JSON Web Token. Es un "pase" codificado que se envía en cada petición HTTP
 * para demostrar que el usuario está autenticado. Supabase lo genera automáticamente
 * cuando un usuario hace login.
 *
 * @example
 * // En un componente:
 * authService = inject(AuthService);
 * // Verificar si está autenticado:
 * if (authService.isAuthenticated()) { ... }
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  /**
   * Cliente de Supabase. Se crea UNA VEZ con la URL y la clave del proyecto.
   * Este cliente maneja: autenticación, base de datos, storage, etc.
   */
  private supabase: SupabaseClient;

  /**
   * Signal que almacena el usuario actual.
   * - null = no hay usuario logueado
   * - User = usuario logueado con sus datos
   *
   * ¿Por qué signal() y no una variable normal?
   * Porque cuando cambie (login/logout), Angular actualizará automáticamente
   * el navbar, los guards, etc. Sin signal tendríamos que hacerlo manualmente.
   */
  private currentUserSignal = signal<User | null>(null);

  /**
   * Signal que indica si la app está cargando el estado de autenticación.
   * Se usa para mostrar un spinner mientras se verifica si hay sesión activa.
   */
  private loadingSignal = signal<boolean>(true);

  /**
   * Computed: valor DERIVADO de currentUserSignal.
   * Se recalcula automáticamente cuando currentUserSignal cambia.
   *
   * ¿Qué es computed()?
   * Es como una fórmula de Excel: si la celda de la que depende cambia,
   * el resultado se recalcula solo. Aquí: si currentUserSignal cambia,
   * isAuthenticated se recalcula automáticamente.
   */
  isAuthenticated = computed(() => this.currentUserSignal() !== null);

  /** Devuelve el usuario actual (o null). Es de solo lectura desde fuera. */
  currentUser = computed(() => this.currentUserSignal());

  /** Devuelve true si el usuario actual tiene rol 'admin'. */
  isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');

  /** Indica si se está cargando el estado de autenticación. */
  loading = computed(() => this.loadingSignal());

  /**
   * Constructor: se ejecuta UNA VEZ cuando Angular crea el servicio.
   *
   * ¿Qué es inject(Router)?
   * Es la forma moderna de inyectar dependencias en Angular.
   * El Router nos permite navegar programáticamente (ej: después del login, ir al dashboard).
   *
   * ¿Qué hace createClient()?
   * Crea la conexión con nuestro proyecto de Supabase.
   * Es como hacer "new DatabaseConnection(url, password)" en Java.
   */
  constructor(private router: Router) {
    // Crear el cliente de Supabase con las credenciales del environment
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseKey
    );

    // Al iniciar la app, comprobar si ya hay una sesión activa
    // (por ejemplo, si el usuario cerró el navegador y vuelve a entrar)
    this.initializeAuth();
  }

  /**
   * Inicializa el estado de autenticación.
   * 1. Comprueba si hay una sesión guardada (en localStorage)
   * 2. Escucha cambios de autenticación (login, logout, token expirado)
   *
   * ¿Por qué async?
   * Porque getSession() es una llamada asíncrona (puede tardar).
   * async/await nos permite escribir código asíncrono como si fuera síncrono.
   */
  private async initializeAuth(): Promise<void> {
    try {
      // Obtener la sesión actual (si existe)
      const { data: { session } } = await this.supabase.auth.getSession();

      if (session?.user) {
        // Si hay sesión, extraer los datos del usuario
        this.setUserFromSession(session.user);
      }
    } catch (error) {
      console.error('Error al inicializar autenticación:', error);
    } finally {
      // Indicar que ya terminamos de cargar (mostrar la app)
      this.loadingSignal.set(false);
    }

    /**
     * Escuchar cambios en la autenticación en tiempo real.
     * Esto se activa cuando:
     * - El usuario hace login → event = 'SIGNED_IN'
     * - El usuario hace logout → event = 'SIGNED_OUT'
     * - El token JWT se refresca → event = 'TOKEN_REFRESHED'
     */
    this.supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        this.setUserFromSession(session.user);
      } else if (event === 'SIGNED_OUT') {
        this.currentUserSignal.set(null);
      }
    });
  }

  /**
   * Extrae los datos del usuario de Supabase y los guarda en nuestro signal.
   *
   * ¿Qué es user_metadata?
   * Supabase guarda datos extra del usuario en un objeto llamado user_metadata.
   * Cuando un usuario se registra, podemos guardar ahí su nombre y rol.
   *
   * @param supabaseUser - El objeto de usuario que devuelve Supabase
   */
  private setUserFromSession(supabaseUser: any): void {
    const user: User = {
      id: supabaseUser.id,
      email: supabaseUser.email ?? '',
      nombre: supabaseUser.user_metadata?.['nombre'] ?? 'Usuario',
      role: supabaseUser.user_metadata?.['role'] ?? 'user'
    };
    this.currentUserSignal.set(user);
  }

  /**
   * Registrar un nuevo usuario.
   *
   * ¿Qué hace signUp()?
   * Crea un nuevo usuario en Supabase con email y contraseña.
   * Supabase automáticamente:
   * 1. Hashea la contraseña (nunca se guarda en texto plano)
   * 2. Genera un JWT (token de autenticación)
   * 3. Guarda al usuario en su base de datos interna
   *
   * @param nombre - Nombre del usuario
   * @param email - Email del usuario (debe ser único)
   * @param password - Contraseña (mínimo 6 caracteres, lo exige Supabase)
   * @returns Promesa con el resultado del registro
   */
  async register(nombre: string, email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nombre: nombre,
            role: 'user' // Por defecto, todos los usuarios nuevos son 'user'
          }
        }
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // Si el registro es exitoso y hay sesión, el usuario ya está logueado
      if (data.user) {
        this.setUserFromSession(data.user);
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Error inesperado en el registro' };
    }
  }

  /**
   * Iniciar sesión con email y contraseña.
   *
   * ¿Qué hace signInWithPassword()?
   * Envía las credenciales a Supabase, que:
   * 1. Verifica que el email existe
   * 2. Compara el hash de la contraseña
   * 3. Si es correcto, genera un nuevo JWT
   * 4. Devuelve la sesión con el token
   *
   * @param email - Email del usuario
   * @param password - Contraseña del usuario
   * @returns Promesa con el resultado del login
   */
  async login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        this.setUserFromSession(data.user);
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Error inesperado en el login' };
    }
  }

  /**
   * Cerrar sesión del usuario.
   *
   * ¿Qué hace signOut()?
   * 1. Invalida el JWT en Supabase (ya no sirve)
   * 2. Borra la sesión del localStorage del navegador
   * 3. Nuestro listener (onAuthStateChange) detecta el SIGNED_OUT
   *    y pone currentUserSignal en null automáticamente
   */
  async logout(): Promise<void> {
    await this.supabase.auth.signOut();
    this.currentUserSignal.set(null);
    this.router.navigate(['/login']);
  }

  /**
   * Obtener el cliente de Supabase.
   * Lo necesitan otros servicios (como TareaService) para hacer queries a la BD.
   *
   * @returns La instancia del cliente Supabase
   */
  getSupabaseClient(): SupabaseClient {
    return this.supabase;
  }
}
