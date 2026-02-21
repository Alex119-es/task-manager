import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

/**
 * AppComponent - Componente RAÍZ de la aplicación.
 *
 * ¿Qué es el componente raíz?
 * Es el primer componente que Angular carga. Contiene la estructura
 * principal de la página: el navbar (arriba) y el contenido dinámico (abajo).
 *
 * ¿Qué es <router-outlet>?
 * Es un "agujero" donde Angular coloca el componente de la ruta actual.
 * Cuando navegas a /login → Angular pone LoginComponent aquí.
 * Cuando navegas a /dashboard → Angular pone DashboardComponent aquí.
 * El navbar se mantiene SIEMPRE visible (está fuera del router-outlet).
 *
 * ¿Qué es standalone: true?
 * Significa que este componente NO pertenece a ningún NgModule.
 * Es la forma moderna de crear componentes en Angular 21.
 * Cada componente declara sus propias dependencias en 'imports'.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar />
    <main class="main-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    .main-content {
      max-width: 1100px;
      margin: 0 auto;
      padding: 2rem;
      min-height: calc(100vh - 60px);
    }
  `]
})
export class App {}
