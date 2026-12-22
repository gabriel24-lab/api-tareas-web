import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Componente raíz: solo muestra la página de la ruta actual. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <main class="min-h-screen bg-slate-100 text-slate-800">
      <router-outlet />
    </main>
  `,
})
export class App {}
