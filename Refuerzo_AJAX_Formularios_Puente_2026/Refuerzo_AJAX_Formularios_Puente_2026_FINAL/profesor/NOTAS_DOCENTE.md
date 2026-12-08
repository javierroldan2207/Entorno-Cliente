# Orientaciones docentes · Ampliación del puente

Se conserva la práctica de clases/alumnos e incidencias, sin revelar el escenario PixelPizza.

## Correspondencia con la prueba del 10
- GET y renderizado DOM: ejercicio 1 y listado de incidencias.
- filter() sin nuevos GET: botones de estado del listado.
- Arrays y agrupaciones: resumen de incidencias por aula (análogo conceptual a agrupar elementos, sin copiar carrito).
- LocalStorage: filtro persistente (mismo mecanismo, menor dificultad que carrito).
- Validación visual blur/input: formulario de incidencia.
- POST: registrar incidencia. PATCH: edición.

## Diferencias deliberadas
No hay carrito con cantidades, total mediante reduce() ni almacenamiento de arrays completos en LocalStorage. Por tanto, la práctica es refuerzo y no réplica de la prueba. Si interesa reforzar esas destrezas, proponer un ejercicio adicional autónomo de agrupación de materiales y cálculo de importes.

## Sugerencia de prioridades
Imprescindible: ejercicio 1, registro, validaciones y listado básico.
Consolidación: filtros, contadores y LocalStorage.
Ampliación: edición PATCH, agrupación por aula y reto.

## Comprobaciones
Verificar en Network que los filtros no provocan GET; que el POST guarda id_reportante y estado Abierta; que PATCH solo cambia descripción y estado; que no se envía un correo inexistente; que el filtro persiste tras F5.

## Arranque
npm install -g json-server@0.17.4
json-server --watch db.json --port 3000
Abrir HTML con Live Server.


## Versión final: selección para informe
Se incorpora una zona local en `listado.html` que replica las habilidades de la parte de carrito de PixelPizza sin repetir su escenario: `find()` para agrupar IDs, contador de cantidades, `reduce()` para total, botones + y -, renderizado DOM y persistencia de un array con `JSON.stringify`/`JSON.parse`.

**Criterio didáctico:** la selección no se envía al servidor; es deliberadamente un estado local. No debe confundirse con las incidencias del `db.json`. El filtro de incidencias y la selección se guardan bajo claves diferentes en LocalStorage.

**Comprobaciones:** añadir dos veces el mismo ID produce una sola fila con cantidad 2; total con reduce; disminuir a cero elimina; F5 recupera; cambiar filtro no altera la selección. Los botones Añadir al informe se crean dinámicamente al renderizar las incidencias.

**Priorización para el puente:** si el alumnado tiene dificultades, realizar primero ejercicio 1, GET de incidencias, POST, validaciones y después esta selección. La edición PATCH y el resumen por aulas quedan como trabajo de consolidación adicional. No se incluye solución JS en el material entregable.
