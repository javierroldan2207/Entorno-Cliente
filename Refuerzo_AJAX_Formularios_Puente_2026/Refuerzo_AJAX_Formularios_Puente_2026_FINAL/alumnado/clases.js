"use strict";
const API = "http://localhost:3000";
const selectClase = document.getElementById("select-clase");
const listaAlumnos = document.getElementById("lista-alumnos");
const mensaje = document.getElementById("mensaje-clases");

/** Consulta las clases del servidor. @returns {Promise<Array>} */
async function cargarClases() {
    // TODO: GET /clases; comprobar response.ok y convertir a JSON.
    const respClases = await fetch(`${API}/clases`);
    if (!respClases.ok) {
        throw new Error(`Error HTTP ${respClases.status} al cargar clases`);
    }

    const clases = await respClases.json();
    return clases;

}

/** Muestra las clases como opciones del select. @param {Array} clases */
function mostrarClases(clases) {
    // TODO: crear elementos option sin eliminar la opción inicial.
    clases.forEach(function (clase) {
        let option = document.createElement("option");
        option.value = clase.id;
        option.textContent = clase.nombre;

        selectClase.appendChild(option);
    });
}

/** Consulta los alumnos de una clase. @param {string} claseId @returns {Promise<Array>} */
async function cargarAlumnos(claseId) {
    // TODO: GET /alumnos?claseId=...

    const respAlumnos = await fetch(`${API}/alumnos?claseId=${claseId}`);
    if (!respAlumnos.ok) {
        throw new Error(`Error HTTP ${respAlumnos.status} al cargar alumnos.`);
    }

    const alumnos = await respAlumnos.json();
    return alumnos;
}

/** Representa la lista de alumnos mediante métodos del DOM. @param {Array} alumnos */
function mostrarAlumnos(alumnos) {
    // TODO: limpiar lista y crear un li por alumno.
    listaAlumnos.innerHTML = "";

    alumnos.forEach(alumno => {
        const li = document.createElement("li");
        li.textContent = alumno.nombre;

        listaAlumnos.appendChild(li);
    });
}

selectClase.addEventListener("change", async function () {
    // TODO: limpiar la lista si no se ha seleccionado clase.
    // TODO: llamar a cargarAlumnos() con await y mostrarAlumnos().
    // TODO: gestionar errores con try/catch.
     const claseId = selectClase.value;
        mensaje.textContent = "";
        if (claseId == "") {
            listaAlumnos.innerHTML = "";
            return;
        }

    try {
        let alumnos = await cargarAlumnos(claseId);
        mostrarAlumnos(alumnos);
    } catch (error) {
        mensaje.textContent = "Error al cargar los alumnos.";
    }

});

// TODO: cargar y mostrar clases al abrir la página.
cargarClases()
    .then(function (clases) {
        mostrarClases(clases);
    })
    .catch(function (error) {
        mensaje.textContent = "Error al cargar clases.";
    });

