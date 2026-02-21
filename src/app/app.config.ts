import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

/**
 * Configuración global de la aplicación Angular.
 *
 * ¿Qué es ApplicationConfig?
 * Es donde le dices a Angular QUÉ servicios/funcionalidades
 * quieres usar en TODA la aplicación.
 *
 * ¿Qué son los providers?
 * Son los "proveedores" de funcionalidades. Cada proveedor
 * registra un servicio o funcionalidad que Angular puede usar.
 *
 * Aquí configuramos:
 * 1. provideRouter(routes) → Sistema de navegación entre páginas
 * 2. provideHttpClient() → Cliente HTTP para hacer peticiones a APIs
 * 3. withInterceptors([authInterceptor]) → Interceptor que añade el JWT
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor]))
  ]
};
