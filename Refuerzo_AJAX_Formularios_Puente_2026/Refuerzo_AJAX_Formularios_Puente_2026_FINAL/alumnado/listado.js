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

/** Comprueba que la respuesta HTTP sea correcta. @param {Response} respuesta @returns {Response} */
function comprobarRespuesta(respuesta) {
    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status} al cargar.`);
    }
    return respuesta;
}

/** Consulta todas las incidencias pendientes. @returns {Promise<Array>} */
async function cargarIncidencias() {
    let respIncidencias = await fetch(`${API}/incidencias`);
    comprobarRespuesta(respIncidencias);

    let incidencias = await respIncidencias.json();
    let pendientes = incidencias.filter(function (incidencia) {
        return incidencia.estado === "Abierta" || incidencia.estado === "En Proceso";
    });

    return pendientes;
}

/** Obtiene los datos de referencia para mostrar nombres. @returns {Promise<void>} */
async function cargarReferencias() {
    let respUsuarios = await fetch(`${API}/usuarios`);
    comprobarRespuesta(respUsuarios);

    let respAulas = await fetch(`${API}/aulas`);
    comprobarRespuesta(respAulas);

    usuarios = await respUsuarios.json();
    aulas = await respAulas.json();
}

/** Representa las incidencias recibidas sin consultar el servidor. @param {Array} incidencias */
function mostrarIncidencias(incidencias) {
    tbody.textContent = "";

    incidencias.forEach(function (incidencia) {
        let tr = document.createElement("tr");

        let aulaEncontrada = aulas.find(function (aula) {
            return String(aula.id) === String(incidencia.id_aula);
        });
        let usuarioEncontrado = usuarios.find(function (usuario) {
            return String(usuario.id) === String(incidencia.id_reportante);
        });

        let tdId = document.createElement("td");
        tdId.textContent = incidencia.id;

        let tdFecha = document.createElement("td");
        tdFecha.textContent = incidencia.fecha;

        let tdHora = document.createElement("td");
        tdHora.textContent = incidencia.hora;

        let tdAula = document.createElement("td");
        tdAula.textContent = aulaEncontrada ? aulaEncontrada.nombre : `Aula ${incidencia.id_aula}`;

        let tdReportante = document.createElement("td");
        tdReportante.textContent = usuarioEncontrado ? usuarioEncontrado.nombre : `Usuario ${incidencia.id_reportante}`;

        let tdEstado = document.createElement("td");
        tdEstado.textContent = incidencia.estado;

        let tdDescripcion = document.createElement("td");
        tdDescripcion.textContent = incidencia.descripcion;

        let tdAcciones = document.createElement("td");

        let btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.textContent = "Editar";
        btnEditar.addEventListener("click", function () {
            window.location.href = `incidencia.html?id=${encodeURIComponent(incidencia.id)}`;
        });

        let btnInforme = document.createElement("button");
        btnInforme.type = "button";
        btnInforme.textContent = "Añadir al informe";
        btnInforme.addEventListener("click", function () {
            agregarAlInforme(incidencia.id);
        });

        tdAcciones.appendChild(btnEditar);
        tdAcciones.appendChild(btnInforme);

        tr.appendChild(tdId);
        tr.appendChild(tdFecha);
        tr.appendChild(tdHora);
        tr.appendChild(tdAula);
        tr.appendChild(tdReportante);
        tr.appendChild(tdEstado);
        tr.appendChild(tdDescripcion);
        tr.appendChild(tdAcciones);

        tbody.appendChild(tr);
    });
}

/** Aplica el filtro sobre el array en memoria. @param {string} estado */
function aplicarFiltro(estado) {
    let filtrosValidos = ["Todas", "Abierta", "En Proceso"];
    if (filtrosValidos.includes(estado)) {
        filtroActual = estado;
    } else {
        filtroActual = "Todas";
    }

    localStorage.setItem("filtroIncidencias", filtroActual);

    let filtradas = incidenciasPendientes;
    if (filtroActual !== "Todas") {
        filtradas = incidenciasPendientes.filter(function (incidencia) {
            return incidencia.estado === filtroActual;
        });
    }

    mostrarIncidencias(filtradas);
}

/** Muestra contadores y un resumen de incidencias por aula. */
function mostrarResumen() {
    let abiertas = incidenciasPendientes.filter(function (incidencia) {
        return incidencia.estado === "Abierta";
    }).length;

    let enProceso = incidenciasPendientes.filter(function (incidencia) {
        return incidencia.estado === "En Proceso";
    }).length;

    let totalPendientes = incidenciasPendientes.length;

    let spanAbiertas = document.getElementById("contador-abiertas");
    let spanEnProceso = document.getElementById("contador-en-proceso");
    let spanTotal = document.getElementById("contador-total");
    let listaAulas = document.getElementById("resumen-aulas");

    if (spanAbiertas) {
        spanAbiertas.textContent = abiertas;
    }
    if (spanEnProceso) {
        spanEnProceso.textContent = enProceso;
    }
    if (spanTotal) {
        spanTotal.textContent = totalPendientes;
    }

    if (listaAulas) {
        listaAulas.textContent = "";

        aulas.forEach(function (aula) {
            let cantidadAula = incidenciasPendientes.filter(function (incidencia) {
                return String(incidencia.id_aula) === String(aula.id);
            }).length;

            let li = document.createElement("li");
            li.textContent = `${aula.nombre}: ${cantidadAula}`;
            listaAulas.appendChild(li);
        });
    }
}

/** Consulta el servidor y actualiza datos, tabla y resumen. @returns {Promise<void>} */
async function actualizarListado() {
    try {
        mensaje.textContent = "";
        await cargarReferencias();
        incidenciasPendientes = await cargarIncidencias();
        mostrarResumen();
        aplicarFiltro(filtroActual);
        mostrarSeleccion();
    } catch (error) {
        mensaje.textContent = error.message;
    }
}

/** Añade una incidencia a la selección, agrupando identificadores repetidos. @param {number|string} id */
function agregarAlInforme(id) {
    let existente = seleccionInforme.find(function (item) {
        return String(item.id) === String(id);
    });

    if (existente) {
        existente.cantidad += 1;
    } else {
        seleccionInforme.push({
            id: id,
            cantidad: 1
        });
    }

    guardarSeleccion();
    mostrarSeleccion();
}

/** Reduce una unidad; si llega a cero, retira la incidencia. @param {number|string} id */
function quitarDelInforme(id) {
    let existente = seleccionInforme.find(function (item) {
        return String(item.id) === String(id);
    });

    if (existente) {
        existente.cantidad -= 1;
        if (existente.cantidad <= 0) {
            seleccionInforme = seleccionInforme.filter(function (item) {
                return String(item.id) !== String(id);
            });
        }
    }

    guardarSeleccion();
    mostrarSeleccion();
}

/** Representa la selección usando el DOM y calcula el total con reduce(). */
function mostrarSeleccion() {
    let tablaSeleccion = document.getElementById("tabla-seleccion");
    let totalElemento = document.getElementById("total-seleccion");

    if (tablaSeleccion) {
        tablaSeleccion.textContent = "";

        seleccionInforme.forEach(function (item) {
            let incidencia = incidenciasPendientes.find(function (inc) {
                return String(inc.id) === String(item.id);
            });

            let aulaEncontrada = null;
            if (incidencia) {
                aulaEncontrada = aulas.find(function (aula) {
                    return String(aula.id) === String(incidencia.id_aula);
                });
            }

            let tr = document.createElement("tr");

            let tdId = document.createElement("td");
            tdId.textContent = item.id;

            let tdAula = document.createElement("td");
            tdAula.textContent = aulaEncontrada
                ? aulaEncontrada.nombre
                : (incidencia ? `Aula ${incidencia.id_aula}` : "Aula no disponible");

            let tdCantidad = document.createElement("td");
            tdCantidad.textContent = item.cantidad;

            let tdAcciones = document.createElement("td");

            let btnMas = document.createElement("button");
            btnMas.type = "button";
            btnMas.textContent = "+";
            btnMas.addEventListener("click", function () {
                agregarAlInforme(item.id);
            });

            let btnMenos = document.createElement("button");
            btnMenos.type = "button";
            btnMenos.textContent = "-";
            btnMenos.addEventListener("click", function () {
                quitarDelInforme(item.id);
            });

            tdAcciones.appendChild(btnMas);
            tdAcciones.appendChild(btnMenos);

            tr.appendChild(tdId);
            tr.appendChild(tdAula);
            tr.appendChild(tdCantidad);
            tr.appendChild(tdAcciones);

            tablaSeleccion.appendChild(tr);
        });
    }

    let totalUnidades = seleccionInforme.reduce(function (acumulado, item) {
        return acumulado + item.cantidad;
    }, 0);

    if (totalElemento) {
        totalElemento.textContent = totalUnidades;
    }
}

/** Guarda el array de selección en LocalStorage. */
function guardarSeleccion() {
    localStorage.setItem("seleccionInforme", JSON.stringify(seleccionInforme));
}

/** Recupera y valida el array almacenado en LocalStorage. */
function recuperarSeleccion() {
    let guardado = localStorage.getItem("seleccionInforme");
    let seleccionValida = [];

    if (guardado) {
        try {
            let parseado = JSON.parse(guardado);
            if (Array.isArray(parseado)) {
                seleccionValida = parseado.filter(function (item) {
                    let tieneIdValido = item && (typeof item.id === "string" || typeof item.id === "number") && String(item.id).trim() !== "";
                    let tieneCantidadValida = item && typeof item.cantidad === "number" && Number.isInteger(item.cantidad) && item.cantidad > 0;
                    return tieneIdValido && tieneCantidadValida;
                });
            }
        } catch (error) {
            seleccionValida = [];
        }
    }

    seleccionInforme = seleccionValida;
}

/** Recupera y valida el filtro guardado en LocalStorage. */
function recuperarFiltro() {
    let filtroGuardado = localStorage.getItem("filtroIncidencias");
    let filtrosValidos = ["Todas", "Abierta", "En Proceso"];

    if (filtroGuardado && filtrosValidos.includes(filtroGuardado)) {
        filtroActual = filtroGuardado;
    } else {
        filtroActual = "Todas";
    }
}

let btnVaciarSeleccion = document.getElementById("btn-vaciar-seleccion");
if (btnVaciarSeleccion) {
    btnVaciarSeleccion.addEventListener("click", function () {
        seleccionInforme = [];
        guardarSeleccion();
        mostrarSeleccion();
    });
}

document.querySelectorAll("[data-filtro]").forEach(function (boton) {
    boton.addEventListener("click", function () {
        aplicarFiltro(boton.dataset.filtro);
    });
});

let btnRecargar = document.getElementById("btn-recargar");
if (btnRecargar) {
    btnRecargar.addEventListener("click", async function () {
        try {
            await actualizarListado();
        } catch (error) {
            mensaje.textContent = error.message;
        }
    });
}

recuperarFiltro();
recuperarSeleccion();
actualizarListado();