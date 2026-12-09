"use strict";

const API = "http://localhost:3000";
const formulario = document.getElementById("form-incidencia");
const mensaje = document.getElementById("mensaje");
const params = new URLSearchParams(window.location.search);
const idEdicion = params.get("id"); // Si existe, modo edición.

/** Devuelve la fecha actual en formato YYYY-MM-DD. @returns {string} */
function obtenerHoy() {
    let hoy = new Date().toISOString().slice(0, 10);
    return hoy;
}

/** Comprueba la respuesta HTTP. @param {Response} respuesta @returns {Response} */
function comprobarRespuesta(respuesta) {
    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status} al cargar.`);
    }
    return respuesta;
}

/** Consulta las aulas. @returns {Promise<Array>} */
async function cargarAulas() {
    let respAulas = await fetch(`${API}/aulas`);
    comprobarRespuesta(respAulas);

    let aulas = await respAulas.json();
    return aulas;
}

/** Busca el usuario que coincide con el email. @param {string} email @returns {Promise<Object|null>} */
async function buscarUsuario(email) {
    let respEmail = await fetch(`${API}/usuarios?email=${encodeURIComponent(email)}`);
    comprobarRespuesta(respEmail);

    let usuarios = await respEmail.json();
    let usuarioEncontrado = null;

    if (usuarios.length > 0) {
        usuarioEncontrado = usuarios[0];
    }

    return usuarioEncontrado;
}

/** Comprueba los campos del formulario en modo alta. @returns {string|null} Error o null. */
function validarFormulario() {
    let fecha = document.getElementById("fecha").value;
    let telefono = document.getElementById("telefono").value.trim();
    let hora = document.getElementById("hora").value;
    let aula = document.getElementById("aula").value;
    let descripcion = document.getElementById("descripcion").value.trim();
    let email = document.getElementById("email").value.trim();
    let hoy = obtenerHoy();
    let error = null;

    if (!fecha) {
        error = "La fecha del incidente es obligatoria.";
    } else if (fecha < "2026-09-01" || fecha > hoy) {
        error = "La fecha debe estar entre el 01/09/2026 y hoy.";
    } else if (!/^\d{9}$/.test(telefono)) {
        error = "El teléfono debe tener exactamente 9 cifras.";
    } else if (!["1", "2", "3", "4", "5", "6", "R"].includes(hora)) {
        error = "Selecciona una hora válida (1 a 6 o R).";
    } else if (aula === "") {
        error = "Debes seleccionar un aula.";
    } else if (descripcion.length < 30) {
        error = "La descripción debe tener al menos 30 caracteres.";
    } else if (!email) {
        error = "El correo electrónico es obligatorio.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        error = "El correo electrónico no tiene un formato válido.";
    }

    return error;
}

/** Crea una incidencia. @param {Object} datos @returns {Promise<Object>} */
async function crearIncidencia(datos) {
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
    let resp = await fetch(`${API}/incidencias/${id}`);
    comprobarRespuesta(resp);

    let incidencia = await resp.json();
    return incidencia;
}

/** Actualiza descripción y estado. @param {string} id @param {Object} cambios @returns {Promise<Object>} */
async function actualizarIncidencia(id, cambios) {
    let resp = await fetch(`${API}/incidencias/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(cambios)
    });

    comprobarRespuesta(resp);

    let incidenciaActualizada = await resp.json();
    return incidenciaActualizada;
}

/** Valida un campo y muestra error o éxito visual sin esperar al submit. @param {string} idCampo @returns {boolean} */
function validarCampoVisual(idCampo) {
    let campo = document.getElementById(idCampo);
    if (!campo) {
        return true;
    }

    let valor = campo.value.trim();
    let error = null;
    let hoy = obtenerHoy();

    switch (idCampo) {
        case "fecha":
            if (!valor) {
                error = "La fecha del incidente es obligatoria.";
            } else if (valor < "2026-09-01" || valor > hoy) {
                error = "La fecha debe estar entre el 01/09/2026 y hoy.";
            }
            break;
        case "telefono":
            if (!/^\d{9}$/.test(valor)) {
                error = "El teléfono debe tener exactamente 9 cifras.";
            }
            break;
        case "hora":
            if (!["1", "2", "3", "4", "5", "6", "R"].includes(valor)) {
                error = "Selecciona una hora válida (1 a 6 o R).";
            }
            break;
        case "aula":
            if (valor === "") {
                error = "Debes seleccionar un aula.";
            }
            break;
        case "descripcion":
            if (valor.length < 30) {
                error = "La descripción debe tener al menos 30 caracteres.";
            }
            break;
        case "email":
            if (!valor) {
                error = "El correo electrónico es obligatorio.";
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
                error = "El correo electrónico no tiene un formato válido.";
            }
            break;
        case "estado":
            if (!valor) {
                error = "Debes seleccionar un estado.";
            }
            break;
    }

    let errorElemento = document.getElementById(`error-${idCampo}`);
    let esValido = false;

    if (error) {
        campo.classList.add("invalido");
        campo.classList.remove("valido");
        if (errorElemento) {
            errorElemento.textContent = error;
        }
    } else {
        campo.classList.remove("invalido");
        campo.classList.add("valido");
        if (errorElemento) {
            errorElemento.textContent = "";
        }
        esValido = true;
    }

    return esValido;
}

/** Registra los eventos blur/change para validar campos según el modo. */
function registrarEventosValidacion() {
    let campos = ["fecha", "telefono", "hora", "aula", "descripcion", "email", "estado"];

    campos.forEach(function (idCampo) {
        let campo = document.getElementById(idCampo);
        if (!campo) {
            return;
        }

        let puedeValidar = !idEdicion || idCampo === "descripcion" || idCampo === "estado";
        if (!puedeValidar) {
            return;
        }

        let tipoEvento = campo.tagName === "SELECT" ? "change" : "blur";
        campo.addEventListener(tipoEvento, function () {
            validarCampoVisual(idCampo);
        });
    });
}

document.getElementById("email").addEventListener("change", async function () {
    let email = this.value.trim();
    let reportante = document.getElementById("reportante");

    if (!email) {
        if (reportante) {
            reportante.textContent = "";
        }
        return;
    }

    try {
        let usuario = await buscarUsuario(email);
        if (reportante) {
            if (usuario) {
                reportante.textContent = `Reportante: ${usuario.nombre}`;
            } else {
                reportante.textContent = "Usuario no encontrado.";
            }
        }
    } catch (error) {
        mensaje.textContent = error.message;
    }
});

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();
    mensaje.textContent = "";

    let descripcion = document.getElementById("descripcion").value.trim();
    let campoEstado = document.getElementById("estado");
    let estado = campoEstado ? campoEstado.value : "Abierta";

    try {
        if (idEdicion) {
            let okDescripcion = validarCampoVisual("descripcion");
            let okEstado = validarCampoVisual("estado");

            if (!okDescripcion || !okEstado) {
                mensaje.textContent = "Revisa la descripción y el estado antes de actualizar.";
                return;
            }

            await actualizarIncidencia(idEdicion, {
                descripcion: descripcion,
                estado: estado
            });
            mensaje.textContent = "Incidencia actualizada correctamente.";
        } else {
            let errorValidacion = validarFormulario();
            if (errorValidacion) {
                mensaje.textContent = errorValidacion;
                return;
            }

            let email = document.getElementById("email").value.trim();
            let usuario = await buscarUsuario(email);
            if (!usuario) {
                mensaje.textContent = "El usuario con ese correo electrónico no existe.";
                return;
            }

            let nuevaIncidencia = {
                fecha: document.getElementById("fecha").value,
                telefono: document.getElementById("telefono").value.trim(),
                hora: document.getElementById("hora").value,
                aula: document.getElementById("aula").value,
                descripcion: descripcion,
                estado: "Abierta",
                id_reportante: usuario.id
            };

            await crearIncidencia(nuevaIncidencia);
            mensaje.textContent = "Incidencia creada correctamente.";
            formulario.reset();

            let reportante = document.getElementById("reportante");
            if (reportante) {
                reportante.textContent = "";
            }
        }
    } catch (error) {
        mensaje.textContent = error.message;
    }
});

async function iniciarFormulario() {
    let aulas = await cargarAulas();
    let selectAula = document.getElementById("aula");

    aulas.forEach(function (aula) {
        let option = document.createElement("option");
        option.value = aula.id;
        option.textContent = aula.nombre;
        selectAula.appendChild(option);
    });

    let fechaInput = document.getElementById("fecha");
    fechaInput.max = obtenerHoy();

    if (idEdicion) {
        let incidencia = await cargarIncidencia(idEdicion);
        document.getElementById("fecha").value = incidencia.fecha;
        document.getElementById("telefono").value = incidencia.telefono;
        document.getElementById("hora").value = incidencia.hora;
        document.getElementById("aula").value = incidencia.aula;
        document.getElementById("descripcion").value = incidencia.descripcion;

        let campoEstado = document.getElementById("estado");
        if (campoEstado) {
            campoEstado.value = incidencia.estado;
        }

        let campoEmail = document.getElementById("email");
        if (campoEmail) {
            campoEmail.disabled = true;
        }

        document.getElementById("fecha").disabled = true;
        document.getElementById("telefono").disabled = true;
        document.getElementById("hora").disabled = true;
        document.getElementById("aula").disabled = true;

        document.querySelector("h1").textContent = "Editar Incidencia";
        document.querySelector("button[type='submit']").textContent = "Actualizar";
    }

    registrarEventosValidacion();
}

iniciarFormulario().catch(function (error) {
    mensaje.textContent = error.message;
});