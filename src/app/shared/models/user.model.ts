/**
 * Modelo que representa un usuario en la aplicación.
 *
 * ¿Qué es una interface en TypeScript?
 * Es como un "contrato" que define qué propiedades debe tener un objeto.
 * NO genera código JavaScript real, solo sirve para que TypeScript
 * te avise de errores ANTES de ejecutar el código.
 *
 * Ejemplo: si escribes `usuario.emial` (mal escrito), TypeScript te dirá
 * "la propiedad 'emial' no existe en User" → ¡Te salva de bugs!
 */
export interface User {
  /** Identificador único del usuario (lo genera Supabase automáticamente) */
  id: string;

  /** Email del usuario (usado para login) */
  email: string;

  /** Nombre del usuario (se guarda en user_metadata de Supabase) */
  nombre: string;

  /** Rol del usuario: 'user' o 'admin' (se guarda en user_metadata) */
  role: 'user' | 'admin';
}
