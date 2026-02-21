/**
 * Variables de entorno para DESARROLLO.
 *
 * ¿Qué es esto?
 * Angular usa archivos de "environment" para guardar configuraciones
 * que cambian entre desarrollo y producción.
 *
 * ¿Qué es supabaseUrl?
 * La URL de tu proyecto en Supabase. Cada proyecto tiene una URL única.
 *
 * ¿Qué es supabaseKey?
 * La "anon key" (clave anónima) de Supabase. Es PÚBLICA y segura
 * porque Supabase usa RLS (Row Level Security) para proteger los datos.
 *
 * ⚠️ IMPORTANTE: Reemplaza estos valores con los de tu proyecto Supabase.
 * Los encuentras en: Supabase Dashboard → Settings → API
 */
export const environment = {
  production: false,
  supabaseUrl: 'https://TU-PROYECTO.supabase.co',
  supabaseKey: 'TU-ANON-KEY-AQUI'
};
