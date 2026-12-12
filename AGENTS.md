# Reglas del repositorio

App de estudio para el parcial de inglés (escrito y oral) del programa ADSO del SENA, enfocada en la guía RAP 5: modales, conectores y phrasal verbs. Es un solo HTML que se abre con doble clic en Chrome o Edge.

## Comandos

- Reconstruir la app: `python fuente/build_game.py` (sobrescribe `camino-parcial.html` en la raíz).
- Probar: `python fuente/build_game.py && git diff --exit-code -- camino-parcial.html`. El CI hace lo mismo en cada PR: si el HTML subido no coincide con `fuente/`, falla.
- Probar a mano: abrir `camino-parcial.html` en Chrome o Edge y recorrer la sección cambiada.
- Entregar: `node ~/repos/herramientas/skills/git/entregar.js "tipo: descripción" --probar "python fuente/build_game.py && git diff --exit-code -- camino-parcial.html"`.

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
- `camino-parcial.html` se genera, no se edita a mano. Se cambia `fuente/`, se reconstruye y se suben los dos en el mismo commit.
- El material del curso (`.docx`, fotos y escaneos) se queda en local; no se sube.

## Estructura

- `camino-parcial.html`: la app lista para abrir.
- `fuente/build_game.py`: une la plantilla con el contenido y escribe `camino-parcial.html`.
- `fuente/game-template.html`: interfaz y lógica de la app, con los marcadores que llena el build.
- `fuente/template.html`: de aquí sale la clave de respuestas de RAP 4 y RAP 5.
- `fuente/final/*.json`: ejercicios por tema (modales, conectores, pasados, used to, pronombres, pronunciación y oral).
- `fuente/rap4_content.js`, `rap5_content.js` y `rap5_guia.js`: contenido de las guías RAP 4 y RAP 5.
- `fuente/rap_essentials.js`, `rap_tricks.js`, `rap_lecturas.js` y `verbos_hojas.js`: explicaciones base, trucos, lecturas y hojas de verbos.
- `docs/capturas/`: imágenes del README.
- `.github/workflows/pruebas.yml`: CI que reconstruye la app y la compara con la subida.
