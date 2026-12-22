import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeEs from '@angular/common/locales/es';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth-interceptor';

// Fechas y números en español (por ejemplo "22 dic 2026").
registerLocaleData(localeEs);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es' },
    // withComponentInputBinding: los parámetros de la URL (?sesion=caducada)
    // llegan a los componentes como inputs.
    provideRouter(routes, withComponentInputBinding()),
    // HttpClient para hablar con la API, con el interceptor que añade el token.
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
