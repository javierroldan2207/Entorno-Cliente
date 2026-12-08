"use strict";
const API = "http://localhost:3000";
const formulario = document.getElementById("form-incidencia");
const mensaje = document.getElementById("mensaje");
const params = new URLSearchParams(window.location.search);
const idEdicion = params.get("id"); // Si existe, modo edición.

/** Comprueba la respuesta HTTP. @param {Response} respuesta @returns {Response} */
function comprobarRespuesta(respuesta) {
    // TODO: comprobar .ok, lanzar Error si falla y devolver respuesta.
    if(!respuesta.ok){
        throw new Error(`Error HTTP ${respuesta.status} al cargar.`)
    }
    return respuesta;
}

/** Consulta las aulas. @returns {Promise<Array>} */
async function cargarAulas() {
    // TODO: GET /aulas.
    const respAulas = await fetch(`${API}/aulas`);
    comprobarRespuesta(respAulas);

    const aulas = await respAulas.json();
    return aulas;
    
}

/** Busca el usuario que coincide con el email. @param {string} email @returns {Promise<Object|null>} */
async function buscarUsuario(email) {
    // TODO: GET /usuarios?email=... con encodeURIComponent().
    // TODO: devolver primer usuario o null.
    const respEmail = await fetch(`${API}/usuarios?email=${encodeURIComponent(email)}`);
    comprobarRespuesta(respEmail);

    const usuario = await respEmail.json();
    if(usuario.length > 0){
        return usuario[0];
    }

    return null;
}

/** Comprueba los campos del formulario. @returns {string|null} Error o null. */
function validarFormulario() {
    let fecha = document.getElementById("fecha").value;
    let telefono = document.getElementById("telefono").value.trim();
    let hora = document.getElementById("hora").value;
    let aula = document.getElementById("aula").value;
    let descripcion = document.getElementById("descripcion").value.trim();

    let hoy = new Date().toISOString().slice(0, 10);
    if (!fecha) {
        return "La fecha del incidente es obligatoria.";
    }
    if (fecha < "2026-09-01" || fecha > hoy) {
        return "La fecha debe estar entre el 01/09/2026 y hoy.";
    }

    let regexTelefono = /^\d{9}$/;
    if (!regexTelefono.test(telefono)) {
        return "El teléfono debe tener exactamente 9 cifras.";
    }

    let horasValidas = ["1", "2", "3", "4", "5", "6", "R"];
    if (!horasValidas.includes(hora)) {
        return "Selecciona una hora válida (1 a 6 o R).";
    }

    if (aula === "") {
        return "Debes seleccionar un aula.";
    }

    if (descripcion.length < 30) {
        return "La descripción debe tener al menos 30 caracteres.";
    }

    return null;
}

/** Crea una incidencia. @param {Object} datos @returns {Promise<Object>} */
async function crearIncidencia(datos) {
    // TODO: POST /incidencias con JSON.stringify y Content-Type.
    let resp = await fetch(`${API}/incidencias`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    });

    comprobarRespuesta(resp);

    let incidenciaCreada = await resp.json();
    return incidenciaCreada;
}

/** Consulta una incidencia por id. @param {string} id @returns {Promise<Object>} */
async function cargarIncidencia(id) {
    // TODO: GET /incidencias/:id.
}

/** Actualiza descripción y estado. @param {string} id @param {Object} cambios */
async function actualizarIncidencia(id, cambios) {
    // TODO: PATCH /incidencias/:id.
}

/** Valida un campo y muestra error o éxito visual sin esperar al submit. @param {string} idCampo @returns {boolean} */
function validarCampoVisual(idCampo) {
    // TODO: aplicar reglas de fecha, email, teléfono, hora, aula y descripción.
    // TODO: mostrar mensaje en #error-ID y clases CSS valido/invalido.
    // TODO: el correo debe existir en la API; coordinar su verificación asíncrona
    //       desde el evento change/blur, sin convertir esta función en async.
}

// TODO: registrar eventos blur o input para validar los campos individualmente.
// TODO: en modo edición, validar únicamente descripción y estado.

document.getElementById("email").addEventListener("change", async function () {
    // TODO: consultar usuario por email y mostrar su nombre en #reportante.
});

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();
    // TODO: validar datos y usuario existente.
    // TODO: si es alta, POST con estado Abierta e id_reportante (sin nombre/email).
    // TODO: si es edición, PATCH solo descripción y estado.
});

async function iniciarFormulario() {
    // TODO: cargar aulas y crear opciones.
    // TODO: establecer fecha máxima de hoy.
    // TODO: si idEdicion existe, cargar incidencia, rellenar campos, bloquear
    // TODO: todos los campos salvo descripción y estado; cambiar título y botón.
}

iniciarFormulario().catch(error => { mensaje.textContent = error.message; });
