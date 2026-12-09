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
    let resp = await fetch(`${API}/incidencias/${id}`);
    comprobarRespuesta(resp);
    
    let incidencia = await resp.json();
    return incidencia;
}

/** Actualiza descripción y estado. @param {string} id @param {Object} cambios */
async function actualizarIncidencia(id, cambios) {
    // TODO: PATCH /incidencias/:id.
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
    let valor = campo.value.trim();
    let error = null;

    switch (idCampo) {
        case "fecha":
            if (!valor) {
                error = "La fecha del incidente es obligatoria.";
            } else if (valor < "2026-09-01" || valor > new Date().toISOString().slice(0, 10)) {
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
            // La verificación de existencia del usuario se hará en el evento change.
            break;
    }

    let errorElemento = document.getElementById(`error-${idCampo}`);
    if (error) {
        campo.classList.add("invalido");
        campo.classList.remove("valido");
        errorElemento.textContent = error;
        return false;
    } else {
        campo.classList.remove("invalido");
        campo.classList.add("valido");
        errorElemento.textContent = "";
        return true;
    }   
}


// TODO: registrar eventos blur o input para validar los campos individualmente.
// TODO: en modo edición, validar únicamente descripción y estado.

document.getElementById("email").addEventListener("change", async function () {
    //  TODO: consultar usuario por email y mostrar su nombre en #reportante. 
    // consultar usuario por email y mostrar su nombre en #reportante.
    let email = this.value.trim();
    if (email) {
        try {
            let usuario = await buscarUsuario(email);
            let reportante = document.getElementById("reportante");
            if (usuario) {
                reportante.textContent = `Reportante: ${usuario.nombre}`;
            } else {
                reportante.textContent = "Usuario no encontrado.";
            }
        } catch (error) {
            mensaje.textContent = error.message;
        }
    }   
    
});

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();
    // TODO: validar datos y usuario existente.
    //  TODO: si es alta, POST con estado Abierta e id_reportante (sin nombre/email).
    // TODO: si es edición, PATCH solo descripción y estado.
    //REALIZAR TODO LOS COMENTARIOS DE ESTA FUNCION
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

    let datos = {
        fecha: document.getElementById("fecha").value,
        telefono: document.getElementById("telefono").value.trim(),
        hora: document.getElementById("hora").value,
        aula: document.getElementById("aula").value,
        descripcion: document.getElementById("descripcion").value.trim(),
        estado: document.getElementById("estado").value,
        id_reportante: usuario.id
    };

    try {
        if (idEdicion) {
            // Modo edición
            await actualizarIncidencia(idEdicion, {
                descripcion: datos.descripcion,
                estado: datos.estado
            });
            mensaje.textContent = "Incidencia actualizada correctamente.";
        } else {
            // Modo alta
            datos.estado = "Abierta";
            await crearIncidencia(datos);
            mensaje.textContent = "Incidencia creada correctamente.";
            formulario.reset();
        }
    } catch (error) {
        mensaje.textContent = error.message;
    }   
});

async function iniciarFormulario() {
    // TODO: cargar aulas y crear opciones.
    // TODO: establecer fecha máxima de hoy.
    // TODO: si idEdicion existe, cargar incidencia, rellenar campos, bloquear
    // TODO: todos los campos salvo descripción y estado; cambiar título y botón.
    try {
        let aulas = await cargarAulas();
        let selectAula = document.getElementById("aula");
        aulas.forEach(aula => {
            let option = document.createElement("option");
            option.value = aula.id;
            option.textContent = aula.nombre;
            selectAula.appendChild(option);
        });

        // Establecer fecha máxima de hoy
        let fechaInput = document.getElementById("fecha");
        fechaInput.max = new Date().toISOString().slice(0, 10);

        if (idEdicion) {
            let incidencia = await cargarIncidencia(idEdicion);
            document.getElementById("fecha").value = incidencia.fecha;
            document.getElementById("telefono").value = incidencia.telefono;
            document.getElementById("hora").value = incidencia.hora;
            document.getElementById("aula").value = incidencia.aula;
            document.getElementById("descripcion").value = incidencia.descripcion;
            document.getElementById("estado").value = incidencia.estado;

            // Bloquear todos los campos salvo descripción y estado
            document.getElementById("fecha").disabled = true;
            document.getElementById("telefono").disabled = true;
            document.getElementById("hora").disabled = true;
            document.getElementById("aula").disabled = true;

            // Cambiar título y botón
            document.querySelector("h1").textContent = "Editar Incidencia";
            document.querySelector("button[type='submit']").textContent = "Actualizar";
        }
    } catch (error) {
        mensaje.textContent = error.message;
    }   
}



iniciarFormulario().catch(error => { mensaje.textContent = error.message; });
