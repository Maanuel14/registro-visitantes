// Configuración de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDiDQdG_VSNGPP5kRq1ci0AjwJTatQNo-k",
    authDomain: "registroszendy.firebaseapp.com",
    databaseURL: "https://registroszendy-default-rtdb.firebaseio.com",
    projectId: "registroszendy",
    storageBucket: "registroszendy.firebasestorage.app",
    messagingSenderId: "208847678138",
    appId: "1:208847678138:web:a190999269ce601cbab083"
};

// Inicializar Firebase (sin módulos)
const app = firebase.initializeApp(firebaseConfig);
const database = firebase.database(app);

// Funciones de interfaz
document.getElementById('recepcionistaBtn').addEventListener('click', () => {
    document.getElementById('inicio').style.display = 'none';
    document.getElementById('recepcionista').style.display = 'block';
    mostrarVisitantesDentro();
});

document.getElementById('adminBtn').addEventListener('click', () => {
    document.getElementById('inicio').style.display = 'none';
    document.getElementById('administrador').style.display = 'block';
});

// Funcionalidad para el botón "Salir" de Recepcionista
document.getElementById('salirRecepcionistaBtn').addEventListener('click', () => {
    document.getElementById('recepcionista').style.display = 'none';
    document.getElementById('inicio').style.display = 'block';
});

// Funcionalidad para el botón "Salir" de Administrador
document.getElementById('salirAdministradorBtn').addEventListener('click', () => {
    document.getElementById('administrador').style.display = 'none';
    document.getElementById('inicio').style.display = 'block';
});

// Funcionalidad para el botón "Limpiar Base de Datos"
document.getElementById('limpiarBaseDatosBtn').addEventListener('click', () => {
    if (confirm('¿Estás seguro de que quieres borrar todos los registros de la base de datos?')) {
        limpiarBaseDeDatos();
    }
});

// Función para limpiar la base de datos
function limpiarBaseDeDatos() {
    const visitantesRef = firebase.database().ref('visitantes');
    
    // Limpiar todos los registros de la base de datos
    visitantesRef.remove().then(() => {
        alert('Base de datos limpiada correctamente.');
        mostrarVisitantesDentro();  // Actualizar la vista de la base de datos
    }).catch(error => {
        alert('Hubo un error al limpiar la base de datos: ' + error.message);
    });
}

document.getElementById('registroForm').addEventListener('submit', function(e) {
    e.preventDefault();
    registrarEntrada();
});

document.getElementById('marcarSalidaBtn').addEventListener('click', () => {
    marcarSalida();
});

document.getElementById('descargarRegistrosBtn').addEventListener('click', () => {
    descargarRegistros();
    // Hacer visible el botón de limpiar solo después de descargar
    document.getElementById('limpiarBaseDatosBtn').style.display = 'inline-block';
});

// Función de Registro de Entrada
function registrarEntrada() {
    const nombre = document.getElementById('nombre').value;
    const nacionalidad = document.getElementById('nacionalidad').value;
    const habitacion = document.getElementById('habitacion').value;
    const detalle = document.getElementById('detalle').value;
    const cedula = document.getElementById('cedula').value; // Nuevo campo Cédula

    const nuevoVisitanteRef = firebase.database().ref('visitantes/' + Date.now());
    const visitanteData = {
        nombre,
        nacionalidad,
        habitacion,
        detalle,
        cedula, // Incluir la cédula en los datos
        entrada: new Date().toISOString(),
        salida: null,
        estado: "Dentro"
    };

    nuevoVisitanteRef.set(visitanteData).then(() => {
        alert('Entrada registrada');
        mostrarVisitantesDentro();
    });
}

// Función para Marcar Salida
function marcarSalida() {
    const nombre = prompt("Ingresa el nombre del visitante para marcar salida");
    const visitanteRef = firebase.database().ref('visitantes/');
    
    visitanteRef.once('value', snapshot => {
        snapshot.forEach(childSnapshot => {
            if (childSnapshot.val().nombre === nombre && childSnapshot.val().estado === "Dentro") {
                const visitanteKey = childSnapshot.key;
                firebase.database().ref('visitantes/' + visitanteKey).update({
                    salida: new Date().toISOString(),
                    estado: "Fuera"
                }).then(() => {
                    alert('Salida registrada');
                    mostrarVisitantesDentro();
                });
            }
        });
    });
}

// Mostrar visitantes dentro y fuera en tiempo real
function mostrarVisitantesDentro() {
    const visitantesRef = firebase.database().ref('visitantes/');

    visitantesRef.on('value', snapshot => {
        const visitantes = snapshot.val();

        const visitantesDentro = document.getElementById('visitantesDentro').getElementsByTagName('tbody')[0];
        const visitantesFuera = document.getElementById('visitantesFuera').getElementsByTagName('tbody')[0];

        // Limpiar las tablas antes de agregar los datos
        visitantesDentro.innerHTML = '';
        visitantesFuera.innerHTML = '';

        for (let key in visitantes) {
            const visitante = visitantes[key];
            const row = document.createElement('tr');

            // Formatear la fecha de entrada
            const entrada = new Date(visitante.entrada).toLocaleString();
            const salida = visitante.salida ? new Date(visitante.salida).toLocaleString() : ''; // Si no tiene salida, dejar vacío

            if (visitante.estado === "Dentro") {
                // Crear fila para visitantes dentro
                row.innerHTML = `
                    <td>${visitante.nombre}</td>
                    <td>${visitante.habitacion}</td>
                    <td>${entrada}</td>
                    <td><button onclick="registrarSalida('${key}')">Registrar Salida</button></td>
                `;
                visitantesDentro.appendChild(row);
            } else if (visitante.estado === "Fuera") {
                // Crear fila para visitantes fuera
                row.innerHTML = `
                    <td>${visitante.nombre}</td>
                    <td>${visitante.habitacion}</td>
                    <td>${entrada}</td>
                    <td>${salida}</td>
                `;
                visitantesFuera.appendChild(row);
            }
        }
    });
}

// Función para registrar salida con un botón
function registrarSalida(idVisitante) {
    const visitanteRef = firebase.database().ref('visitantes/' + idVisitante);

    visitanteRef.update({
        salida: new Date().toISOString(),
        estado: "Fuera"
    }).then(() => {
        alert('Salida registrada correctamente');
        mostrarVisitantesDentro();
    }).catch(error => {
        alert('Hubo un error al registrar la salida: ' + error.message);
    });
}

// Descargar registros
function descargarRegistros() {
    const visitantesRef = firebase.database().ref('visitantes');

    visitantesRef.once('value', snapshot => {
        const visitantes = snapshot.val();
        const registros = [];

        for (let key in visitantes) {
            const visitante = visitantes[key];
            registros.push({
                nombre: visitante.nombre,
                nacionalidad: visitante.nacionalidad,
                habitacion: visitante.habitacion,
                detalle: visitante.detalle,
                entrada: visitante.entrada,
                salida: visitante.salida,
                estado: visitante.estado,
                cedula: visitante.cedula // Agregar cédula al CSV
            });
        }

        const csv = convertirACSV(registros);
        descargarArchivo(csv, 'registros_visitantes.csv');
    });
}

// Convertir registros a CSV (con separación adecuada por columnas)
function convertirACSV(registros) {
    const filas = registros.map(registro => {
        // Formatear las fechas para evitar la "Z"
        const entrada = new Date(registro.entrada).toLocaleString();
        const salida = registro.salida ? new Date(registro.salida).toLocaleString() : ''; // Si no hay salida, dejar vacío

        return `Nombre: ${registro.nombre || ''}\nCédula: ${registro.cedula || ''}\nNacionalidad: ${registro.nacionalidad || ''}\nHabitación: ${registro.habitacion || ''}\nDetalle: ${registro.detalle || ''}\nEntrada: ${entrada || ''}\nSalida: ${salida || ''}\nEstado: ${registro.estado || ''}\n`;
    });

    // Convertimos las filas a un formato CSV, añadiendo un salto de línea entre cada fila
    return filas.join('\n');
}

// Descargar archivo CSV con codificación UTF-8 para soportar caracteres especiales
function descargarArchivo(contenido, nombreArchivo) {
    const bom = '\uFEFF';  // Byte Order Mark para UTF-8
    const contenidoConBom = bom + contenido;  // Añadir BOM al principio del contenido

    const blob = new Blob([contenidoConBom], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    a.click();
    URL.revokeObjectURL(url);
}
