# Inglés: camino al parcial

[![CI](https://github.com/cristianyesidmquiroga-tech/ingles/actions/workflows/pruebas.yml/badge.svg?branch=main)](https://github.com/cristianyesidmquiroga-tech/ingles/actions/workflows/pruebas.yml)

<details>
<summary><b>Read this in English</b></summary>

Study app for the English exam (written and oral) of the SENA ADSO program, focused on the RAP 5 guide: modals, linking words and phrasal verbs.

- Two guides (RAP 5 and RAP 4) organised by levels, with a short explanation, easy examples and a "do / don't" block before each level.
- Timed mock exams, reading comprehension and speaking practice with the microphone.
- **Mejorar**: reviews only the questions you missed.
- **Verbos**: both verb sheets with a search box, hints to pick the right form, group tricks and practice.
- **Trucos** and **Clave de respuestas** from the printed guides.

Open `dist/camino-parcial.html` in Chrome or Edge; it works offline except for speech recognition, which the browser runs online. The app is generated from `fuente/` with `python fuente/build_game.py`.

</details>

<img src="docs/capturas/inicio.webp" alt="Pantalla de inicio de la app en el celular" width="320">

App de estudio para el parcial de inglés (escrito y oral) del programa ADSO del SENA. Está enfocada en la guía RAP 5: modales, conectores y phrasal verbs.

## Cómo usarla

Abre `dist/camino-parcial.html` con doble clic en Chrome o Edge. No necesita instalación ni internet, salvo el micrófono, porque el reconocimiento de voz del navegador funciona en línea.

## Qué trae

- Dos guías (RAP 5 y RAP 4) organizadas por niveles, con explicación corta, ejemplos fáciles y "Así sí · Así no" antes de cada nivel.
- Simulacros con tiempo, lecturas de comprensión y práctica oral con micrófono.
- **Mejorar**: repasa solo las preguntas que fallaste.
- **Verbos**: las dos hojas de verbos con buscador, pistas para saber qué forma usar, hacks por grupos y práctica.
- **Trucos** y **Clave de respuestas** de las guías impresas.

## Estructura

| Ruta | Qué es |
|---|---|
| `dist/camino-parcial.html` | La app lista para abrir. Se genera, no se edita a mano. |
| `fuente/` | Archivos con los que se arma la app. |
| `fuente/game-template.html` | Plantilla con la interfaz. |
| `fuente/estilos.css`, `fuente/motor.js`, `fuente/vistas.js` | Estilos, lógica (voz, exámenes y progreso) y pantallas de la app. |
| `fuente/clave.html` | Clave de respuestas de RAP 4 y RAP 5. |
| `fuente/*.js`, `fuente/final/*.json` | Contenido: ejercicios, explicaciones, trucos, lecturas y verbos. |

## Cómo reconstruir la app

Después de cambiar algo en `fuente/`:

```bash
python fuente/build_game.py
```

El script sobrescribe `dist/camino-parcial.html`.
