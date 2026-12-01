# Registro de Uso de IA

## Plantilla

* **Fecha:** [AAAA-MM-DD]
* **Modelo / Herramienta:** [Nombre de la herramienta o modelo utilizado]
* **Motivo del uso:** [Qué necesidad concreta se busca resolver con la consulta]
* **Prompt:**
```text
"[Texto exacto de la consulta o instrucción realizada]"
```
* **Adjuntos:** [Opcional: archivos, capturas o enlaces enviados]
* **Qué devolvió:** [Resumen de la propuesta generada]
* **Qué conservé:** [Elementos aceptados y motivo]
* **Qué cambié o descarté:** [Modificaciones aplicadas o elementos rechazados y motivo]

---

## Órbita 1 — Investigación y Wireframes

### Primer uso
* **Fecha:** 2026-10-18
* **Modelo / Herramienta:** Gemini 3.8 Flash - Razonamiento Medio
* **Motivo del uso:** Generar una plantilla correcta y de calidad para registrar el uso de IA.
* **Prompt:**
```text
"Crea una plantilla para un changelog.md donde registrare uso de ia, con modelo, prompt y motivo del uso"
```
* **Qué devolvió:** Una estructura en Markdown con los tres campos solicitados (`Modelo`, `Motivo del uso` y `Prompt`).
* **Qué conservé:** La estructura base de los tres apartados para arrancar el historial del repositorio.
* **Qué cambié o descarté:** En la Órbita 2 se amplió la plantilla para añadir `Fecha`, `Qué devolvió`, `Qué conservé` y `Qué cambié o descarté`, según pide la rúbrica.

### Segundo uso
* **Fecha:** 2026-10-18
* **Modelo / Herramienta:** Gemini 3.8 Flash - Razonamiento Medio
* **Motivo del uso:** Cambiar el formato de las respuestas de la encuesta de CSV a XLSX para mejor calidad.
* **Prompt:**
```text
"Añade formato a este documento para que todo pueda verse correctamente."
```
* **Adjuntos:** <img width="1919" height="969" alt="Screenshot 2026-10-18 14 04 15" src="https://github.com/user-attachments/assets/300b9429-5f25-4554-8e8e-bcb2ec3c0943" />

* **Qué devolvió:** Tabla formateada en XLSX.
* **Qué conservé:** Los datos originales.
* **Qué cambié o descarté:** Nada.

---

## Órbita 2 — Sistema visual

### 2026-11-08 · Exploración inicial de paleta de color (Coolors)
* **Modelo / Herramienta:** Coolors
* **Motivo del uso:** Buscar una paleta base en tonos azules y neutros para la aplicación de seguimiento de logros y runs.
* **Prompt / Acción:** Búsqueda y filtrado de paletas hasta encontrar una gama fría/sobria orientada a lectura en PC y con buen margen de contraste entre tonos.
* **Qué devolvió:** Cinco códigos hexadecimales: `#2F6690` (Baltic Blue), `#3A7CA5` (Steel Blue), `#D9DCD6` (Dust Grey), `#16425B` (Yale Blue) y `#81C3D7` (Sky Blue Light).
* **Qué conservé:** Los cinco tonos como paleta candidata inicial para evaluar en el sistema de color.
* **Qué cambié o descarté:** Por ahora nada.

### 2026-11-08 · Revisión de rúbrica, estructura de Figma y herramientas de contraste
* **Modelo / Herramienta:** Gemini 3.8 Flash - Razonamiento Alto
* **Motivo del uso:** Identificar los elementos existentes en los wireframes, localizar herramientas recomendadas para comprobar el contraste de color y auditar el estado del archivo frente a la rúbrica de la Órbita 2.
* **Prompt:**
```text
1. "analiza el video para saber todo lo que hay y como se llama en la aplicacion. Te he adjuntado la paleta que quiero usar, el profesor nos recomendo una pagina para ver el contraste como de correcto era segun el color pero no me acuerdo, sabes cual es?"
2. "Analiza todo con profundidad, es importante." (junto con el BRIEF.md, capturas de FigJam y la rúbrica completa de Órbita 2)
```
* **Adjuntos:** Vídeos de Figma (`Wireframes - Desktop` y `Wireframes - Mobile`), captura de Coolors, `BRIEF.md`, capturas de FigJam (`Personas`, `MVP`, `SiteMap` y `Diagrama de flujo`) y texto completo de la rúbrica de Órbita 2.
* **Qué devolvió:**
  - Las opciones recomendadas para comprobar contraste (WebAIM Contrast Checker, Coolors Contrast Checker y el plugin Stark en Figma).
  - Un análisis preliminar del comportamiento en contraste de los 5 colores de Coolors.
  - La lista de ajustes respecto a la rúbrica (reorganizar el archivo de Figma en 5 páginas, priorizar Escritorio por el perfil de Abraham y Alejandro, ampliar objetivos táctiles en móvil a 44 x 44 px y añadir los campos obligatorios en el `CHANGELOG.md`).
* **Qué conservé:** La organización del archivo en 5 páginas (`PORTADA`, `GUIA DE ESTILOS`, `COMPONENTES`, `WIREFRAMES`, `MOCKUPS`), la agrupación de los wireframes originales en `WIREFRAMES ORBITA 1` y la actualización de la plantilla de `CHANGELOG.md`.
* **Qué cambié o descarté:** En `PORTADA` eliminé los bloques inferiores de estado de la plantilla para simplificarla; la elección definitiva de colores, tipografía y correcciones de jerarquía se aplazan a los Pasos 2, 3 y 4. 

### 2026-11-08 · Redacción de textos explicativos de la Guía de Estilos en Figma

- **Fecha:** 2026-11-08
- **Modelo / Herramienta:** Gemini 3.8 Flash
- **Motivo del uso:** Redactar de forma estructurada las descripciones de uso, jerarquía y criterios de contraste de las secciones de color, tipografía y componentes dentro de la página `GUIA DE ESTILOS` de Figma.
- **Prompt:**
  ```text
  Redacta las explicaciones de uso y contraste para la guía de estilos de CaminandoLogros a partir de mi paleta de azules y neutros (#16425B, #2F6690, #3A7CA5, #81C3D7, #D9DCD6) en modo claro y modo oscuro.
  ```
- **Adjuntos:** Capturas de la paleta de color, escalas tipográficas y variantes de componentes en Figma.
- **Qué devolvió:** Textos descriptivos sobre la función de cada tono (primario, acento, superficies y texto), la jerarquía de etiquetas HTML y el uso de los componentes base.
- **Qué conservé:** La redacción estructurada de las explicaciones para acompañar visualmente cada bloque de la guía en Figma.
- **Qué cambié o descarté:** Se ajustaron los nombres exactos de los tokens y los valores de contraste reales verificados previamente para el modo claro y el modo oscuro.
  
### 2026-11-08 · Finalización de mockups, modo oscuro, prototipo y documentación de entrega

- Fecha: 2026-11-08
- Modelo / Herramienta: Gemini 3.8 Flash
- Motivo del uso: Resolver bloqueos con Auto layout y variables en Figma, priorizar los requisitos mínimos de la rúbrica ante el límite de entrega y redactar la base de `ORBITA2.md` y `README.md`.
- Prompt: "Pasos para cerrar mockups en Figma con Auto layout, variables y modo oscuro antes de la entrega, y apoyo para completar ORBITA2.md, CHANGELOG.md y README.md."
- Adjuntos: Capturas de Figma (`MOCKUPS`, `Variables`, `WIREFRAMES`, `GUIA DE ESTILOS`) y contenido de `BRIEF.md`, `CHANGELOG.md` y `README.md`.
- Qué devolvió: Pasos de ajuste de Auto layout y variables en `MOCKUPS`, priorización de alcance según rúbrica y borrador estructurado de `ORBITA2.md` y cierre de `README.md`.
- Qué conservé: La estructura de pasos para cerrar el happy path de escritorio, el modo oscuro mediante selector de `Semanticos`, las conexiones básicas de prototipo y las plantillas de documentación adaptadas a mis tokens reales.
- Qué cambié o descarté: Se descartó rehacer piezas en `COMPONENTES` y la vista móvil en `MOCKUPS` por falta de tiempo, dejándolo documentado como pendiente en `ORBITA2.md`, y se verificaron manualmente los nombres de variables y enlaces finales.
