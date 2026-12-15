# Reglas del repositorio

App de estudio para el parcial de inglés (escrito y oral) del programa ADSO del SENA, enfocada en la guía RAP 5: modales, conectores y phrasal verbs. Es un solo HTML que se abre con doble clic en Chrome o Edge.

## Bases de datos (regla número uno, por encima de todas)

- Jamás se borra una base de datos: ni producción, ni staging, ni local, ni la de pruebas. Nada de `DROP DATABASE`, `DROP TABLE`, `TRUNCATE`, `DELETE` sin `WHERE`, `docker compose down -v`, `docker volume rm`, `supabase db reset`, `flyway clean`, borrar un archivo `.sqlite` ni migraciones que eliminen tablas o columnas con datos. Si una tarea parece necesitarlo, se para y se le pregunta al dueño del repo; nada más lo autoriza.
- Migraciones, datos nuevos y CRUD completo se prueban solo en una base de pruebas aparte: mismo esquema (aplicando las migraciones) y llena solo con datos inventados. Nada de datos reales, ni copias de ellos, ni datos parecidos. Si algo falla ahí, a la base original no le pasa nada.
- Las pruebas nunca se conectan a la base real: usan una base en memoria o su propia variable de conexión de pruebas, y fallan si esa variable falta.
- Antes de cualquier cambio de esquema en una base real, respaldo verificado.

## Comandos

- Reconstruir la app: `python fuente/build_game.py` (sobrescribe `dist/camino-parcial.html`).
- Probar: `python fuente/build_game.py && git diff --exit-code -- dist/camino-parcial.html`. El CI hace lo mismo en cada PR: si el HTML subido no coincide con `fuente/`, falla.
- Probar a mano: abrir `dist/camino-parcial.html` en Chrome o Edge y recorrer la sección cambiada.
- Entregar: `node ~/repos/herramientas/skills/git/entregar.js "tipo: descripción" --probar "python fuente/build_game.py && git diff --exit-code -- dist/camino-parcial.html"`.

## Reglas

- Todo en español: commits, PR, issues y textos de la interfaz. Los ejercicios y ejemplos van en inglés.
- Una funcionalidad por rama y por PR, con su issue; commits `tipo: descripción`.
- Nada de force, reset --hard, amend ni rebase sobre lo publicado; se corrige con `git revert`.
- Sin atribución a herramientas de IA en commits, PRs ni archivos. `CLAUDE.md` y `.claude/` nunca se suben.
- Archivos de código de máximo 700 líneas y casi sin comentarios.
- El `.env` real no se sube.
- Se construye lo que pide la guía, con la estructura de carpetas y los nombres que enseña, sin agregar funcionalidades que la guía no pide.
- El código modelo de la guía solo sirve de referencia; nunca se copia.
- Comentarios y textos mínimos, con redacción natural.
- `dist/camino-parcial.html` se genera, no se edita a mano. Se cambia `fuente/`, se reconstruye y se suben los dos en el mismo commit.
- El material del curso (`.docx`, fotos y escaneos) se queda en local; no se sube.

## Estructura

- `dist/camino-parcial.html`: la app lista para abrir.
- `fuente/build_game.py`: une la plantilla con el contenido y escribe `dist/camino-parcial.html`.
- `fuente/game-template.html`: interfaz de la app, con los marcadores que llena el build.
- `fuente/estilos.css`, `fuente/motor.js` y `fuente/vistas.js`: estilos, lógica (voz, exámenes y progreso) y pantallas; el build los mete en el HTML en ese orden.
- `fuente/clave.html`: clave de respuestas de RAP 4 y RAP 5.
- `fuente/final/*.json`: ejercicios por tema (modales, conectores, pasados, used to, pronombres, pronunciación y oral).
- `fuente/rap4_content.js`, `rap5_content.js` y `rap5_guia.js`: contenido de las guías RAP 4 y RAP 5.
- `fuente/rap_essentials.js`, `rap_tricks.js`, `rap_lecturas.js` y `verbos_hojas.js`: explicaciones base, trucos, lecturas y hojas de verbos.
- `docs/capturas/`: imágenes del README.
- `.github/workflows/pruebas.yml`: CI que reconstruye la app y la compara con la subida.
