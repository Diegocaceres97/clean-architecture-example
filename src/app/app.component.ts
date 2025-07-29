/**
 * COMPONENTE PRINCIPAL - APP COMPONENT
 * 
 * Este es el componente raíz de la aplicación.
 * En Clean Architecture, este componente actúa como punto de entrada
 * y delega la presentación a los componentes de la capa de presentación.
 */

import { Component } from '@angular/core';
import { HabitsPageComponent } from '../presentation/pages/habits-page.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HabitsPageComponent],
  template: `
    <app-habits-page></app-habits-page>
  `,
  styles: []
})
export class AppComponent {
  title = 'clean-architecture';
}
