# Koinonía web

Aplicación web de la comunidad, hecha con React, TypeScript y Vite. La API está en [`koinonia_backend`](https://github.com/anvorja/koinonia_backend).

## Requisitos

- Node 24 y pnpm 12
- El backend corriendo en el mismo computador: `./scripts/run-local.sh` en `koinonia_backend`

## Ejecutar

```bash
pnpm install
pnpm dev
```

Abre <http://localhost:5173>. Usa siempre ese puerto, porque es el que Keycloak acepta al volver del ingreso.

Los usuarios de prueba, dónde están sus claves y cómo obtener el código del segundo factor están en el [README del backend](https://github.com/anvorja/koinonia_backend#usuarios-de-prueba).

Vite reenvía `/api`, `/bff`, `/oauth2`, `/login/oauth2` y `/logout` al backend. Si no está en `http://localhost:8080`, indícalo así: `BACKEND_URL=http://localhost:9090 pnpm dev`.

## Estructura

```text
src/
  app/          rutas y diseño general
  components/   componentes comunes
  contexts/     qué ofrece cada contexto
  providers/    de dónde sale su valor
  hooks/        cómo se usa (useAuth, useTheme)
  features/     una carpeta por funcionalidad: api, hooks, components, pages
  lib/          cliente de API, fechas, roles y tema
  styles/       tokens de diseño
```

- **Estado:** Context + Provider + Hook para la sesión y el tema; TanStack Query para los datos del servidor. Los componentes no llaman a la API directamente: usan un hook de su funcionalidad.
- **Sesión:** cookie `HttpOnly` más token CSRF. Los tokens del proveedor de identidad se quedan en el backend.
- **Actualizaciones:** `actualizando.html` es una página aparte, sin React. CloudFront la muestra cuando el backend no responde; ella espera y devuelve a la persona a donde iba. Usa los mismos colores y la misma letra.
- **Permisos:** los decide el servidor. La web solo elige qué mostrar.
- **Tema:** claro, oscuro o el del dispositivo. La elección se guarda solo en ese navegador.

## Antes de abrir un PR

```bash
pnpm lint
pnpm build
pnpm test
```

La CI repite estas revisiones, busca secretos y comprueba que la imagen Docker sirva la aplicación. Las ramas salen de `develop` (`feature/...`) y vuelven con un PR.

## Imagen Docker

```bash
docker build -t koinonia-web .
docker run --rm -p 8081:8080 koinonia-web
```

La imagen solo entrega los archivos con nginx. En un despliegue, un proxy delante debe enviar las rutas del backend, las mismas que reenvía Vite, para que el navegador vea un solo origen.
