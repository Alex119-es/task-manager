import { HttpInterceptorFn } from '@angular/common/http';

/**
 * AuthInterceptor - Interceptor HTTP funcional.
 *
 * ¿Qué es un Interceptor?
 * Es un "middleware" que se ejecuta AUTOMÁTICAMENTE en CADA petición HTTP
 * que hace la aplicación. Es como un filtro: intercepta la petición,
 * le añade algo (en este caso, el token JWT), y la deja seguir.
 *
 * ¿Para qué sirve?
 * Sin interceptor, tendrías que añadir el token manualmente en CADA petición:
 *   http.get('/api/tareas', { headers: { Authorization: 'Bearer xxx' } })
 *
 * Con interceptor, solo haces:
 *   http.get('/api/tareas')
 * Y el interceptor añade el header automáticamente. ¡Mucho más limpio!
 *
 * ¿Qué es HttpInterceptorFn?
 * Es una FUNCIÓN (no una clase) que Angular 21 usa para interceptar peticiones.
 * Las versiones anteriores de Angular usaban una clase con implements HttpInterceptor.
 * La versión funcional es más simple y moderna.
 *
 * NOTA: En nuestro proyecto, Supabase maneja sus propias peticiones HTTP internamente
 * (no usa el HttpClient de Angular). Este interceptor es útil si haces peticiones
 * HTTP adicionales a otras APIs. Lo incluimos porque es un REQUISITO del proyecto.
 *
 * @param req - La petición HTTP original
 * @param next - Función para pasar la petición al siguiente handler
 * @returns La petición modificada (con el token JWT añadido)
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Obtener el token JWT del localStorage
  // Supabase guarda la sesión aquí automáticamente
  const token = obtenerToken();

  if (token) {
    // Clonar la petición y añadir el header Authorization
    // ¿Por qué clonar? Porque las peticiones HTTP son INMUTABLES en Angular
    // (no se pueden modificar directamente, hay que crear una copia modificada)
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonedReq); // Enviar la petición modificada
  }

  // Si no hay token, enviar la petición original sin modificar
  return next(req);
};

/**
 * Obtiene el token JWT del localStorage.
 *
 * Supabase almacena la sesión en localStorage con un formato específico.
 * Buscamos la clave que contiene 'sb-' y '-auth-token' para encontrarla.
 *
 * @returns El token JWT o null si no hay sesión activa
 */
function obtenerToken(): string | null {
  try {
    // Buscar la clave de sesión de Supabase en localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.includes('sb-') && key.includes('-auth-token')) {
        const sessionData = localStorage.getItem(key);
        if (sessionData) {
          const session = JSON.parse(sessionData);
          return session?.access_token || null;
        }
      }
    }
  } catch {
    // Si hay error al parsear, devolver null
  }
  return null;
}
