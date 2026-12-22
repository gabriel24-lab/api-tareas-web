# API de Tareas · Web

Aplicación web en **Angular** que consume la [API de tareas](https://github.com/gabriel24-lab/api-tareas):
registro, inicio de sesión y gestión de tareas (crear, editar, completar, eliminar, buscar y paginar).

**Tecnologías:** Angular 22 (componentes standalone, signals, sin zone.js) · TypeScript · Tailwind CSS 4 ·
Vitest · ESLint · Prettier.

## Requisitos

- Node.js 24 o superior y npm.
- La API arrancada en `http://localhost:8000` (ver su README). La API ya permite peticiones
  desde `http://localhost:4200` (CORS).

## Puesta en marcha

```powershell
npm install
npm start
```

Abre <http://localhost:4200>. Crea una cuenta y empieza a añadir tareas.

## Comandos

| Comando                | Qué hace                                             |
| ---------------------- | ---------------------------------------------------- |
| `npm start`            | Servidor de desarrollo con recarga automática        |
| `npm test`             | Pruebas en modo vigilancia (se repiten al guardar)   |
| `npm run test:ci`      | Pruebas una sola vez (lo que usa la CI)              |
| `npm run lint`         | Revisa el código con ESLint                          |
| `npm run format`       | Formatea todo el código con Prettier                 |
| `npm run format:check` | Comprueba el formato sin cambiar nada                |
| `npm run build`        | Build de producción en `dist/api-tareas-web/browser` |

## Estructura

```
src/
├── environments/            URL de la API (desarrollo y producción)
├── styles.css               Tailwind + clases reutilizables (boton-primario, campo, tarjeta…)
└── app/
    ├── app.ts               Componente raíz: solo contiene el <router-outlet>
    ├── app.config.ts        Router, HttpClient con el interceptor, idioma español
    ├── app.routes.ts        Rutas /login, /registro y /tareas con sus guards
    ├── core/                Lógica sin pantalla
    │   ├── modelos.ts           Tipos que devuelve y espera la API
    │   ├── sesion.ts            Registro, login, logout y token (en localStorage)
    │   ├── auth-interceptor.ts  Añade "Authorization: Bearer …" y detecta tokens caducados
    │   ├── guards.ts            Protege /tareas y redirige si ya hay sesión
    │   ├── tareas-api.ts        Llamadas HTTP a /tareas
    │   └── errores.ts           Convierte errores HTTP en mensajes legibles
    ├── components/          Piezas reutilizables
    │   ├── marco-acceso/        Estructura del login y el registro (dos columnas en escritorio)
    │   ├── tarea-formulario/    Barra rápida para crear y formulario para editar
    │   ├── tarea-item/          Una tarea de la lista con su casilla y sus botones
    │   ├── resaltado/           Resalta en amarillo el texto buscado
    │   ├── icono/               Iconos SVG en línea (sin descargas)
    │   └── logo/                Logotipo de la app
    └── pages/               Una carpeta por pantalla
        ├── login/
        ├── registro/
        └── tareas/
```

Los archivos `*.spec.ts` son las pruebas, junto al código que prueban.

## Diseño

- **Colores y tipografía** en `src/styles.css` (bloque `@theme`): papel, tinta, bolígrafo azul y
  subrayador amarillo. Se usan como utilidades de Tailwind: `bg-papel`, `text-tinta`, `bg-boli`…
- **Títulos** con Bricolage Grotesque (un solo archivo variable de ~40 KB que no bloquea la carga);
  el resto del texto usa la fuente del sistema, que no se descarga.
- **Responsive:** pensado primero para el móvil (campos de 16 px para que el iPhone no haga zoom,
  botones de al menos 44 px). En escritorio, los botones de cada tarea aparecen al pasar el ratón.
- **Accesibilidad:** foco visible con teclado, etiquetas en todos los botones de icono, avisos
  leídos por lectores de pantalla y animaciones desactivadas si el sistema pide reducir movimiento.

## Flujo de trabajo con Git

Igual que en la API:

- `main` → producción. `develop` → calidad.
- Cada cambio va en una rama `feature/...` que sale de `develop` y vuelve a ella con un Pull Request.
- La CI (`.github/workflows/ci.yml`) debe pasar antes de fusionar.
- Para publicar una versión: PR de `develop` a `main` y una etiqueta `vX.Y.Z`.
