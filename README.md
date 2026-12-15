# Hono + Node.js

Plantilla REST de Hono y TypeScript. Incluye módulos por dominio, contratos Zod, repositorios inyectables, pruebas HTTP sin abrir un puerto y un adaptador Node.js con apagado por señales.

## Empezar un proyecto

1. En GitHub, pulsa **Use this template** y crea tu repositorio.
2. Clónalo. Usa Node.js 22 LTS o 24 LTS y pnpm 10.34.10.
3. Instala las dependencias e inicia el proyecto.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

La aplicación escucha en el puerto `3000` por defecto. Puedes consultar el estado en `GET /health`.

## Arquitectura

```text
src/
  app.ts               # Composición HTTP y middleware global
  server.ts            # Arranque y apagado en Node.js
  config/env.ts        # Validación de configuración
  modules/tasks/
    domain/            # Contratos, tipos y puerto del repositorio
    application/       # Casos de uso
    http/              # Rutas, validación de entrada y respuestas
    infrastructure/    # Adaptador en memoria
tests/                 # Pruebas HTTP con app.request()
```

Las rutas entregan datos validados a los casos de uso. Los casos de uso dependen de la interfaz `TaskRepository`, y `createApp` permite inyectar otro adaptador. El almacenamiento de ejemplo vive en memoria y se reinicia con el proceso. Para producción, implementa la interfaz con el almacenamiento del proyecto y pásala al componer la app.

| Método | Ruta            | Comportamiento                                                      |
| ------ | --------------- | ------------------------------------------------------------------- |
| GET    | `/health`       | Estado del proceso                                                  |
| GET    | `/api/v1/tasks` | Lista tareas con filtro opcional `?status=pending` o `?status=done` |
| POST   | `/api/v1/tasks` | Crea una tarea con `{"title":"Revisar el PR"}`                      |

Para cambiar `HOST` o `PORT` en local, copia `.env.example` a `.env`.

## Tareas locales

| Comando              | Resultado                                                                            |
| -------------------- | ------------------------------------------------------------------------------------ |
| `pnpm format`        | Aplica Prettier                                                                      |
| `pnpm format:check`  | Verifica el formato                                                                  |
| `pnpm lint`          | Ejecuta ESLint con cero advertencias y reglas TypeScript, incluida `no-explicit-any` |
| `pnpm typecheck`     | Comprueba los tipos estrictos                                                        |
| `pnpm test`          | Ejecuta Vitest                                                                       |
| `pnpm test:coverage` | Produce `coverage/lcov.info`                                                         |
| `pnpm verify`        | Ejecuta formato, lint, tipos y pruebas                                               |
| `pnpm build`         | Genera el build de producción                                                        |

Lee [la guía de contribución](CONTRIBUTING.md) para las convenciones de ramas, commits y funciones.

## GitHub Actions y contenedor

En un repositorio privado de `DLabsPeru`, habilita `DESTINY_RUNNERS_ENABLED=true` en **Settings → Secrets and variables → Actions → Variables** y asigna acceso al grupo `destiny-peru-ci-cd` con etiquetas `self-hosted`, `Linux` y `X64`. Así, `main` y las etiquetas de release usan los servidores de DestinyLabs. Los PR y las plantillas públicas usan runners de GitHub. El runner de DestinyLabs necesita Docker con acceso al daemon, `curl` y `jq`. [Acceso a grupos de runners](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/manage-access).

Cada PR ejecuta `Calidad` y construye y prueba una imagen en `Contenedor`. El pipeline publica esa imagen en GHCR desde `main` con la etiqueta `edge`, y desde etiquetas semánticas como `v1.2.3` que apunten a un commit de la rama principal. Cada imagen publicada también lleva una etiqueta con el SHA. GHCR gestiona la visibilidad del paquete por separado. [Documentación de GHCR](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry).

Para probar el contenedor localmente:

```sh
docker build -t hono-local .
docker run --rm -p 3000:3000 hono-local
```

Adapta la entrega a tu plataforma usando la imagen de GHCR y una etiqueta de versión o su digest.

## SonarQube y Checkmarx One

Configura los servicios desde **Settings → Secrets and variables → Actions** del repositorio generado.

| Integración      | Variables                                 | Secretos                                                       |
| ---------------- | ----------------------------------------- | -------------------------------------------------------------- |
| SonarQube Server | `SONAR_ENABLED=true`, `SONAR_PROJECT_KEY` | `SONAR_HOST_URL`, `SONAR_TOKEN`                                |
| Checkmarx One    | `CHECKMARX_ENABLED=true`                  | `CX_BASE_URI`, `CX_TENANT`, `CX_CLIENT_ID`, `CX_CLIENT_SECRET` |

- SonarQube analiza `main`, importa LCOV y espera el Quality Gate. Crea el proyecto y permite al runner alcanzar la URL del servidor. [Acción oficial de SonarQube](https://github.com/SonarSource/sonarqube-scan-action).
- Checkmarx One ejecuta SAST y SCA en `main` y las etiquetas de release. Los umbrales de hallazgos altos y críticos se configuran en el workflow. [Acción oficial de Checkmarx](https://github.com/Checkmarx/ast-github-action).
- Los PR ejecutan las verificaciones sin credenciales de análisis. Al activar una integración, un error del servicio o de su política detiene la publicación del flujo que ejecuta el escaneo.

Los proyectos creados con **Use this template** deben configurar sus propios secretos, variables y reglas de rama.

## Licencia

[MIT](LICENSE).
