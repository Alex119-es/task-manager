/**
 * Modelo de la entidad principal: Tarea.
 *
 * Cada propiedad corresponde a una columna en la tabla 'tareas' de Supabase.
 * El '?' significa que esa propiedad es OPCIONAL (no siempre la necesitas,
 * por ejemplo: al crear una tarea nueva, el 'id' lo genera Supabase).
 *
 * ¿Por qué usamos una interface y no una clase?
 * Porque solo necesitamos definir la FORMA de los datos, no añadir métodos.
 * Las interfaces son más ligeras y es la convención en Angular.
 */
export interface Tarea {
  /** ID único generado por Supabase (UUID). Opcional al crear. */
  id?: string;

  /** Título de la tarea. Campo obligatorio. */
  titulo: string;

  /** Descripción detallada de la tarea. Opcional. */
  descripcion?: string;

  /** Si la tarea está completada o no. Por defecto: false. */
  completada?: boolean;

  /** ID del usuario que creó la tarea (lo asigna Supabase con auth.uid()). */
  usuario_id?: string;

  /** Fecha de creación (la genera Supabase automáticamente). */
  created_at?: string;
}
