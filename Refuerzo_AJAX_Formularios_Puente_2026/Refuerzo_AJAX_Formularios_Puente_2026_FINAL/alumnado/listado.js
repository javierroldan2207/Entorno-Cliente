"use strict";
const API = "http://localhost:3000";
const tbody = document.getElementById("tabla-incidencias");
const mensaje = document.getElementById("mensaje-listado");

// Datos que deben conservarse en memoria para filtrar SIN repetir peticiones.
let incidenciasPendientes = [];
let usuarios = [];
let aulas = [];
let filtroActual = "Todas";

// Cada elemento de seleccionInforme tendrá {id, cantidad}.
// Es una selección local, no se envía al servidor.
let seleccionInforme = [];

/** Consulta todas las incidencias pendientes. @returns {Promise<Array>} */
async function cargarIncidencias() {
    // TODO: GET /incidencias, comprobar response.ok y convertir a JSON.
    // TODO: devolver SOLO Abierta y En Proceso usando filter().
    let respIncidencias = await fetch(`${API}/incidencias`);
    comprobarRespuesta(respIncidencias);

    let incidencias = await respIncidencias.json();
    return incidencias.filter(incidencia => incidencia.estado === "Abierta" || incidencia.estado === "En Proceso");

    
}

/** Obtiene los datos de referencia para mostrar nombres. @returns {Promise<void>} */
async function cargarReferencias() {
    // TODO: GET /usuarios y /aulas; guardar resultados en las variables globales.
}

/** Representa las incidencias recibidas sin consultar el servidor. @param {Array} incidencias */
function mostrarIncidencias(incidencias) {
    // TODO: limpiar tbody y crear filas con createElement/textContent.
    // TODO: traducir id_aula e id_reportante a nombres con find().
    // TODO: botón Editar que navegue a incidencia.html?id=ID.
    // TODO: botón "Añadir al informe" que llame a agregarAlInforme(id).
}

/** Aplica el filtro sobre el array en memoria. @param {string} estado */
function aplicarFiltro(estado) {
    // TODO: guardar filtroActual en localStorage.
    // TODO: si estado es Todas, mostrar todas las pendientes.
    // TODO: en otro caso, usar filter() sobre incidenciasPendientes.
    // TODO: llamar a mostrarIncidencias SIN fetch.
}

/** Muestra contadores y un resumen de incidencias por aula. */
function mostrarResumen() {
    // TODO: contar Abiertas y En Proceso usando filter().length.
    // TODO: calcular total de pendientes.
    // TODO: recorrer las aulas y contar incidencias pendientes por aula.
    // TODO: crear elementos li mediante DOM y no repetir aulas.
}

/** Consulta el servidor y actualiza datos, tabla y resumen. @returns {Promise<void>} */
async function actualizarListado() {
    // TODO: await cargarReferencias() y await cargarIncidencias().
    // TODO: actualizar incidenciasPendientes, mostrarResumen() y aplicarFiltro(filtroActual).
    // TODO: gestionar los errores con try/catch.
}



/** Añade una incidencia a la selección, agrupando identificadores repetidos. @param {number|string} id */
function agregarAlInforme(id) {
    // TODO: localizar con find() si ya está en seleccionInforme.
    // TODO: si existe, incrementar cantidad; si no, insertar {id, cantidad: 1}.
    // TODO: guardarSeleccion() y mostrarSeleccion().
}

/** Reduce una unidad; si llega a cero, retira la incidencia. @param {number|string} id */
function quitarDelInforme(id) {
    // TODO: localizar el elemento, reducir cantidad y eliminarlo del array si llega a cero.
    // TODO: guardarSeleccion() y mostrarSeleccion().
}

/** Representa la selección usando el DOM y calcula el total con reduce(). */
function mostrarSeleccion() {
    // TODO: limpiar #tabla-seleccion y crear una fila por incidencia distinta.
    // TODO: mostrar el nombre del aula utilizando el array aulas.
    // TODO: añadir botones + y - que llamen a agregarAlInforme / quitarDelInforme.
    // TODO: calcular la suma de cantidades con reduce(), sin bucles para el total.
}

/** Guarda el array de selección en LocalStorage. */
function guardarSeleccion() {
    // TODO: localStorage.setItem con JSON.stringify(seleccionInforme).
}

/** Recupera y valida el array almacenado en LocalStorage. */
function recuperarSeleccion() {
    // TODO: JSON.parse del valor guardado (o [] si no existe).
    // TODO: comprobar que el resultado es un array de objetos con id y cantidad positiva.
}

document.getElementById("btn-vaciar-seleccion").addEventListener("click", function () {
    // TODO: vaciar seleccionInforme, guardarSeleccion() y mostrarSeleccion().
});

document.querySelectorAll("[data-filtro]").forEach(function (boton) {
    boton.addEventListener("click", function () {
        // TODO: aplicarFiltro(boton.dataset.filtro). No llamar a fetch.
    });
});

document.getElementById("btn-recargar").addEventListener("click", async function () {
    // TODO: await actualizarListado() y gestionar errores.
});

// TODO: recuperar filtroActual de localStorage, validando su valor.
// TODO: recuperarSeleccion() al iniciar y mostrarSeleccion() después de cargar referencias.
// Importante: filtrar incidencias NO debe borrar la selección del informe.
actualizarListado().catch(error => { mensaje.textContent = error.message; });
