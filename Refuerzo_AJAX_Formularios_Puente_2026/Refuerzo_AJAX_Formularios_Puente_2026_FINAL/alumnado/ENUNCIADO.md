# Refuerzo de AJAX y formularios · 2.º DAW · Puente de diciembre 2026

**Trabajo para casa.** Preparación de la prueba práctica del **10 de diciembre de 2026**.

## Objetivos
Practicar peticiones GET, POST y PATCH con `fetch`, promesas, `async/await`, `response.ok`, `try/catch`, DOM, eventos y validación de formularios. No se utilizará PHP ni XML. Todo se consulta en JSON Server.

## Puesta en marcha
1. Instala Node.js si es necesario. Para identificadores numéricos autogenerados, utiliza `npm install -g json-server@0.17.4`.
2. En esta carpeta ejecuta `json-server --watch db.json --port 3000`.
3. Comprueba `http://localhost:3000/clases`, `/alumnos`, `/usuarios`, `/aulas` y `/incidencias`.
4. Abre `clases.html`, `incidencia.html` y `listado.html` con Live Server.
5. Completa los archivos `.js` proporcionados. **No cambies los identificadores del HTML**.

## Ejercicio 1. Selector de clases y alumnos (calentamiento)
- Al abrir `clases.html`, consulta `GET /clases` y añade dinámicamente las opciones al `<select>`.
- Conserva como primera opción `Selecciona una clase`, sin clase seleccionada.
- Cuando cambie el `<select>`, consulta `GET /alumnos?claseId=ID`.
- Muestra los nombres en una lista `<ul>` creada con métodos del DOM.
- Al volver a la opción vacía, limpia la lista.
- Muestra mensajes cuando no haya resultados o falle una petición.

## Ejercicio 2. Gestor de incidencias (principal)
### A. Registro (`incidencia.html`)
- Carga las aulas desde `GET /aulas` y rellena el `<select>`.
- Fecha obligatoria desde **01/09/2026** hasta el día actual. No fijes la fecha máxima de forma permanente en HTML.
- Email obligatorio: al cambiar el correo, busca `GET /usuarios?email=...`. Solo se aceptan correos registrados. Muestra automáticamente el nombre en el campo de solo lectura.
- Teléfono: exactamente 9 cifras. Hora: `1` a `6` o `R` (recreo). Aula obligatoria. Descripción: al menos 30 caracteres.
- Si los datos son correctos, crea una incidencia con `POST /incidencias` y estado **Abierta**. Guarda `id_reportante`, pero **no guardes** el email ni el nombre del usuario dentro de la incidencia.
- Muestra mensaje de éxito o error.

### B. Listado (`listado.html`)
- Consulta las incidencias y muestra **solo** las de estado `Abierta` o `En Proceso`.
- Columnas: ID, fecha, nombre del aula, nombre del reportante y botón Editar.
- Los nombres deben obtenerse de las colecciones `aulas` y `usuarios`, usando sus identificadores.
- El botón Editar navega a `incidencia.html?id=ID`.

### C. Edición (`incidencia.html?id=ID`)
- Consulta `GET /incidencias/ID` y rellena el formulario.
- Cambia título y texto del botón. Muestra el campo de estado.
- Todos los campos quedan de solo lectura o deshabilitados, **excepto descripción y estado**.
- El estado puede ser `Abierta`, `En Proceso` o `Resuelta`.
- Guarda con `PATCH /incidencias/ID` **solo** la descripción y el estado.
- Comprueba que una incidencia `Resuelta` desaparece del listado de pendientes.

## Ampliación obligatoria: preparación específica para la prueba del 10

### D. Filtrar SIN consultar de nuevo al servidor (`listado.html`)
- Tras una única carga GET, conserva las incidencias pendientes en un array de memoria.
- Añade filtros **Todas las pendientes**, **Abiertas** y **En proceso** (los botones están preparados en el HTML).
- Usa `filter()` para cambiar la tabla, sin hacer otro `fetch` al pulsar los filtros.
- Si recargas del servidor con el botón correspondiente, actualiza el array en memoria y respeta el filtro activo.

### E. Contadores y agrupación por aula
- Muestra número de abiertas, en proceso y pendientes, utilizando `filter().length`.
- Construye un resumen que indique cuántas incidencias pendientes corresponden a cada aula.
- Cada aula debe aparecer una sola vez. Trabaja con arrays y objetos, y crea los elementos del resumen con el DOM.

### F. Persistencia con LocalStorage
- Guarda el filtro seleccionado en `localStorage`.
- Al recargar la página, recupera el filtro y aplícalo cuando terminen las consultas al servidor.
- **No guardes las incidencias como sustituto del servidor**: solo la preferencia del filtro.

### G. Validación visual en tiempo real
- No esperes al envío del formulario: valida al salir de cada campo (`blur`) o mientras se escribe (`input`).
- Muestra un mensaje junto a cada campo incorrecto, borde rojo si falla y verde si es válido.
- La validación del correo requiere comprobar que existe en el servidor (petición asíncrona).
- Antes del POST vuelve a validar el formulario completo. No permitas enviar datos incorrectos.
- En modo edición, solo se pueden cambiar y validar la descripción y el estado.

### H. Reto opcional de lógica de arrays
- Muestra el aula con más incidencias pendientes (si hay empate, basta con mostrar una).
- No realices peticiones adicionales para calcularlo.



### I. Selección de incidencias para un informe (OBLIGATORIO: arrays, cantidades y LocalStorage)
En `listado.html` aparece una nueva zona **Selección de incidencias para informe**. No es un carrito de compras: representa cuántas veces has seleccionado una incidencia para preparar un informe interno.

1. Añade a cada fila de la tabla de incidencias un botón **Añadir al informe**.
2. Mantén un array `seleccionInforme` con objetos `{ id, cantidad }`. Si se añade de nuevo el mismo ID, **no dupliques la fila**: aumenta su cantidad usando `find()`.
3. Representa la selección en la tabla inferior. Cada incidencia aparecerá una sola vez, con su cantidad y el nombre del aula.
4. Añade botones `+` y `-` para aumentar o disminuir la cantidad. Si llega a cero, elimina el objeto de la selección.
5. Muestra el **total de selecciones** (suma de las cantidades), calculado con `reduce()`, no con un bucle tradicional.
6. Guarda y recupera **el array completo** con `localStorage`, `JSON.stringify()` y `JSON.parse()`. La selección debe sobrevivir a F5.
7. El botón **Vaciar selección** deja el array vacío, actualiza el DOM y la persistencia.
8. Cambiar los filtros de estado **no debe borrar la selección**. Tampoco debe realizar peticiones HTTP adicionales.
9. Esta selección **no se envía mediante POST**: es un ejercicio de lógica local, separado de las incidencias almacenadas en JSON Server.

**Pruebas mínimas:** añade dos veces la incidencia 1 y una vez la 2: deben verse dos filas y un total de 3. Pulsa `-` en la 1: total 2. Recarga la página: deben conservarse ambas filas y sus cantidades. Pulsa `-` otra vez sobre la 1: desaparece de la selección.

## Condiciones técnicas
- JavaScript en archivos externos, sin bibliotecas ni PHP.
- `fetch` con `async/await` y `try/catch` para errores. Comprueba `response.ok`.
- Eventos con `addEventListener`. Evita `innerHTML` para datos procedentes del servidor.
- Crea los elementos de listas y tablas con `createElement`, `textContent` y `appendChild`.
- Mantén separadas las funciones de petición y las de representación del DOM.
- Documenta las funciones principales mediante JSDoc.

## Orden de trabajo y dificultad
1. Ejercicio 1 completo.
2. Cargar aulas y comprobar email en el formulario.
3. Validar y registrar incidencias (POST).
4. Listar incidencias pendientes.
5. Editar descripción y estado (PATCH).
6. Filtrar con `filter()` sin nuevos GET y mostrar contadores por estado y aula.
7. Persistir el filtro con LocalStorage y validar visualmente cada campo.
8. Crear la selección para informe con find(), cantidades, reduce() y LocalStorage.

**Para entregar:** los tres `.js` terminados y el resto de archivos del proyecto, comprimidos en un ZIP. No es necesario adjuntar `node_modules`.

## Autoevaluación antes de entregar
- [ ] El selector de clases se carga desde la API y cambia la lista de alumnos.
- [ ] No puedo registrar un correo inexistente.
- [ ] El formulario rechaza fechas fuera de rango, teléfono incorrecto y descripción corta.
- [ ] El POST crea la incidencia en `db.json` con estado Abierta.
- [ ] El listado muestra nombres, no solo IDs, y excluye las resueltas.
- [ ] Editar carga el formulario, bloquea los campos y hace PATCH.
- [ ] Se gestionan errores de conexión y HTTP.

- [ ] Los botones de filtro no hacen nuevas peticiones HTTP.
- [ ] Los contadores y el resumen por aula son correctos.
- [ ] El filtro se conserva al recargar la página.
- [ ] Se ven errores y estados visuales antes de pulsar Registrar.

- [ ] La selección agrupa IDs repetidos y permite aumentar/disminuir cantidades.
- [ ] El total se calcula con `reduce()` y se actualiza al pulsar + o -.
- [ ] La selección completa se conserva tras F5 y se puede vaciar.
