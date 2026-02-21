import { Injectable, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Tarea } from '../../../shared/models/tarea.model';

/**
 * TareaService - Servicio CRUD para la entidad Tarea.
 *
 * CRUD significa:
 * - Create (Crear): Añadir una nueva tarea a la base de datos
 * - Read (Leer): Obtener tareas de la base de datos
 * - Update (Actualizar): Modificar una tarea existente
 * - Delete (Eliminar): Borrar una tarea de la base de datos
 *
 * Este servicio se comunica directamente con Supabase (nuestra base de datos).
 * Supabase genera automáticamente una API REST para cada tabla que crees.
 *
 * ¿Cómo funciona supabase.from('tareas')?
 * Es como escribir "SELECT * FROM tareas" en SQL, pero con una API más amigable.
 * Supabase convierte estas llamadas en queries SQL reales en su base de datos PostgreSQL.
 *
 * @example
 * // En un componente:
 * tareaService = inject(TareaService);
 * tareas = tareaService.tareas; // Signal con la lista de tareas
 * await tareaService.cargarTareas(); // Cargar tareas de la BD
 */
@Injectable({
  providedIn: 'root'
})
export class TareaService {

  /**
   * Signal que almacena la lista de tareas.
   * Cuando cambia (crear, editar, borrar), la UI se actualiza automáticamente.
   */
  private tareasSignal = signal<Tarea[]>([]);

  /** Signal que indica si se están cargando las tareas (para mostrar spinner). */
  private loadingSignal = signal<boolean>(false);

  /** Signal para mensajes de éxito (ej: "Tarea creada correctamente"). */
  private mensajeExitoSignal = signal<string>('');

  /** Signal para mensajes de error (ej: "Error al crear la tarea"). */
  private mensajeErrorSignal = signal<string>('');

  /** Exponer las tareas como señal de solo lectura */
  tareas = this.tareasSignal.asReadonly();

  /** Exponer el estado de carga */
  loading = this.loadingSignal.asReadonly();

  /** Exponer mensajes de éxito */
  mensajeExito = this.mensajeExitoSignal.asReadonly();

  /** Exponer mensajes de error */
  mensajeError = this.mensajeErrorSignal.asReadonly();

  /**
   * Constructor: inyecta AuthService para obtener el cliente de Supabase.
   *
   * ¿Por qué necesitamos AuthService aquí?
   * Porque el cliente de Supabase se crea en AuthService (con las credenciales).
   * No queremos crear OTRO cliente, sino reutilizar el mismo.
   * Esto asegura que las peticiones a la BD llevan el token JWT del usuario autenticado.
   */
  constructor(private authService: AuthService) {}

  /**
   * Limpiar los mensajes de feedback después de unos segundos.
   */
  private limpiarMensajes(): void {
    setTimeout(() => {
      this.mensajeExitoSignal.set('');
      this.mensajeErrorSignal.set('');
    }, 4000);
  }

  /**
   * READ - Obtener TODAS las tareas.
   *
   * Equivalente SQL: SELECT * FROM tareas ORDER BY created_at DESC
   *
   * ¿Qué es .from('tareas')?
   * Selecciona la tabla 'tareas' de nuestra base de datos.
   *
   * ¿Qué es .select('*')?
   * Selecciona TODAS las columnas (como SELECT * en SQL).
   *
   * ¿Qué es .order('created_at', { ascending: false })?
   * Ordena por fecha de creación, las más recientes primero.
   *
   * @returns Lista de todas las tareas
   */
  async getAll(): Promise<Tarea[]> {
    this.loadingSignal.set(true);
    try {
      const { data, error } = await this.authService.getSupabaseClient()
        .from('tareas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        this.mensajeErrorSignal.set('Error al cargar las tareas: ' + error.message);
        this.limpiarMensajes();
        return [];
      }

      const tareas = (data as Tarea[]) || [];
      this.tareasSignal.set(tareas);
      return tareas;
    } catch (error) {
      this.mensajeErrorSignal.set('Error inesperado al cargar tareas');
      this.limpiarMensajes();
      return [];
    } finally {
      this.loadingSignal.set(false);
    }
  }

  /**
   * READ - Obtener UNA tarea por su ID.
   *
   * Equivalente SQL: SELECT * FROM tareas WHERE id = 'xxx' LIMIT 1
   *
   * ¿Qué es .eq('id', id)?
   * Filtra por la columna 'id' donde el valor sea igual al id proporcionado.
   * Es como WHERE id = 'xxx' en SQL.
   *
   * ¿Qué es .single()?
   * Espera que solo haya UN resultado (no un array).
   * Si hay 0 o más de 1, devuelve error.
   *
   * @param id - El UUID de la tarea a buscar
   * @returns La tarea encontrada o null si no existe
   */
  async getById(id: string): Promise<Tarea | null> {
    this.loadingSignal.set(true);
    try {
      const { data, error } = await this.authService.getSupabaseClient()
        .from('tareas')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        this.mensajeErrorSignal.set('Error al obtener la tarea: ' + error.message);
        this.limpiarMensajes();
        return null;
      }

      return data as Tarea;
    } catch (error) {
      this.mensajeErrorSignal.set('Error inesperado al obtener la tarea');
      this.limpiarMensajes();
      return null;
    } finally {
      this.loadingSignal.set(false);
    }
  }

  /**
   * CREATE - Crear una nueva tarea.
   *
   * Equivalente SQL: INSERT INTO tareas (titulo, descripcion, usuario_id) VALUES (...)
   *
   * ¿Qué es .insert()?
   * Inserta un nuevo registro en la tabla.
   *
   * ¿Qué es .select().single()?
   * Después de insertar, devuelve el registro creado (con el ID generado).
   *
   * ¿De dónde sale el usuario_id?
   * Lo obtenemos del AuthService (el usuario actualmente logueado).
   * Así cada tarea queda asociada al usuario que la creó.
   *
   * @param tarea - Los datos de la tarea a crear (sin ID, lo genera Supabase)
   * @returns La tarea creada (con ID) o null si hubo error
   */
  async create(tarea: Partial<Tarea>): Promise<Tarea | null> {
    this.loadingSignal.set(true);
    try {
      const usuario = this.authService.currentUser();
      const nuevaTarea = {
        titulo: tarea.titulo,
        descripcion: tarea.descripcion || '',
        completada: false,
        usuario_id: usuario?.id
      };

      const { data, error } = await this.authService.getSupabaseClient()
        .from('tareas')
        .insert(nuevaTarea)
        .select()
        .single();

      if (error) {
        this.mensajeErrorSignal.set('Error al crear la tarea: ' + error.message);
        this.limpiarMensajes();
        return null;
      }

      // Actualizar la lista local de tareas (añadir al principio)
      this.tareasSignal.update(tareas => [data as Tarea, ...tareas]);
      this.mensajeExitoSignal.set('¡Tarea creada correctamente!');
      this.limpiarMensajes();
      return data as Tarea;
    } catch (error) {
      this.mensajeErrorSignal.set('Error inesperado al crear la tarea');
      this.limpiarMensajes();
      return null;
    } finally {
      this.loadingSignal.set(false);
    }
  }

  /**
   * UPDATE - Actualizar una tarea existente.
   *
   * Equivalente SQL: UPDATE tareas SET titulo = '...', descripcion = '...' WHERE id = 'xxx'
   *
   * ¿Qué es .update()?
   * Modifica los campos especificados del registro.
   *
   * ¿Qué es .eq('id', id)?
   * Solo actualiza el registro con ese ID específico.
   *
   * Solo los ADMIN pueden usar esta función (se controla desde el componente y el guard).
   *
   * @param id - El ID de la tarea a actualizar
   * @param cambios - Los campos que queremos cambiar
   * @returns La tarea actualizada o null si hubo error
   */
  async update(id: string, cambios: Partial<Tarea>): Promise<Tarea | null> {
    this.loadingSignal.set(true);
    try {
      const { data, error } = await this.authService.getSupabaseClient()
        .from('tareas')
        .update(cambios)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        this.mensajeErrorSignal.set('Error al actualizar la tarea: ' + error.message);
        this.limpiarMensajes();
        return null;
      }

      // Actualizar la lista local de tareas
      this.tareasSignal.update(tareas =>
        tareas.map(t => t.id === id ? (data as Tarea) : t)
      );
      this.mensajeExitoSignal.set('¡Tarea actualizada correctamente!');
      this.limpiarMensajes();
      return data as Tarea;
    } catch (error) {
      this.mensajeErrorSignal.set('Error inesperado al actualizar la tarea');
      this.limpiarMensajes();
      return null;
    } finally {
      this.loadingSignal.set(false);
    }
  }

  /**
   * DELETE - Eliminar una tarea.
   *
   * Equivalente SQL: DELETE FROM tareas WHERE id = 'xxx'
   *
   * Solo los ADMIN pueden usar esta función.
   * Antes de llamar a este método, el componente muestra un diálogo de confirmación.
   *
   * @param id - El ID de la tarea a eliminar
   * @returns true si se eliminó correctamente, false si hubo error
   */
  async delete(id: string): Promise<boolean> {
    this.loadingSignal.set(true);
    try {
      const { error } = await this.authService.getSupabaseClient()
        .from('tareas')
        .delete()
        .eq('id', id);

      if (error) {
        this.mensajeErrorSignal.set('Error al eliminar la tarea: ' + error.message);
        this.limpiarMensajes();
        return false;
      }

      // Actualizar la lista local (quitar la tarea eliminada)
      this.tareasSignal.update(tareas => tareas.filter(t => t.id !== id));
      this.mensajeExitoSignal.set('¡Tarea eliminada correctamente!');
      this.limpiarMensajes();
      return true;
    } catch (error) {
      this.mensajeErrorSignal.set('Error inesperado al eliminar la tarea');
      this.limpiarMensajes();
      return false;
    } finally {
      this.loadingSignal.set(false);
    }
  }
}
