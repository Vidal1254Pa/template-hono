# Contribuir

1. Crea una rama desde `main` con un nombre como `feat/nueva-tarea`, `fix/filtro` o `docs/configuracion`.
2. Implementa un cambio acotado y ejecuta `pnpm verify`.
3. Usa [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/), por ejemplo, `feat(tasks): agrega filtros`. Los commits de incorporación generados por GitHub y los bots gestionados tienen sus propias reglas.
4. Abre un PR hacia `main`. Usa un título convencional para que el squash deje un commit válido.

Husky instala `commit-msg` y `pre-push` al ejecutar `pnpm install` en un repositorio Git. El primero valida el mensaje. El segundo valida las referencias de destino y ejecuta formato, lint, tipos y pruebas. Si cambias la rama por defecto local, exporta `DEFAULT_BRANCH` antes de publicar.

Escribe funciones pequeñas con un propósito claro y nombres que describan su efecto. Usa nombres de archivo en kebab-case, componentes en PascalCase y funciones en camelCase. Recibe datos externos como `unknown`, valídalos con Zod y usa tipos explícitos en los límites del módulo. Mantén los tipos de entrada pequeños y prueba el comportamiento observable. Usa `pnpm format` para aplicar el formato del proyecto.

En un repositorio nuevo protege `main` con PR obligatorio, historial lineal y los checks `Calidad` y `Contenedor`. Permite squash merge y usa el título del PR como mensaje del commit resultante.
