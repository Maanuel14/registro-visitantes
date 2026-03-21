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

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Límites visuales en tablas
const LIMITE_VISITANTES_FUERA = 20;
const LIMITE_NOVEDADES = 20;

// Pantallas
const inicio = document.getElementById('inicio');
const recepcionista = document.getElementById('recepcionista');
const administrador = document.getElementById('administrador');
const novedades = document.getElementById('novedades');

// Botones
const recepcionistaBtn = document.getElementById('recepcionistaBtn');
const adminBtn = document.getElementById('adminBtn');
const novedadesBtn = document.getElementById('novedadesBtn');

const salirRecepcionistaBtn = document.getElementById('salirRecepcionistaBtn');
const salirAdministradorBtn = document.getElementById('salirAdministradorBtn');
const salirNovedadesBtn = document.getElementById('salirNovedadesBtn');

const limpiarBaseDatosBtn = document.getElementById('limpiarBaseDatosBtn');
const descargarRegistrosBtn = document.getElementById('descargarRegistrosBtn');
const descargarNovedadesBtn = document.getElementById('descargarNovedadesBtn');

// Formularios
const registroForm = document.getElementById('registroForm');
const novedadForm = document.getElementById('novedadForm');

// Tablas visitantes
const visitantesDentroBody = document.querySelector('#visitantesDentro tbody');
const visitantesFueraBody = document.querySelector('#visitantesFuera tbody');

// Tabla novedades
const tablaNovedadesBody = document.querySelector('#tablaNovedades tbody');

// Navegación
recepcionistaBtn.addEventListener('click', () => {
    mostrarPantalla('recepcionista');
});

adminBtn.addEventListener('click', () => {
    mostrarPantalla('administrador');
});

novedadesBtn.addEventListener('click', () => {
    mostrarPantalla('novedades');
});

salirRecepcionistaBtn.addEventListener('click', () => {
    mostrarPantalla('inicio');
});

salirAdministradorBtn.addEventListener('click', () => {
    mostrarPantalla('inicio');
});

salirNovedadesBtn.addEventListener('click', () => {
    mostrarPantalla('inicio');
});

// Formularios
registroForm.addEventListener('submit', (e) => {
    e.preventDefault();
    registrarEntrada();
});

novedadForm.addEventListener('submit', (e) => {
    e.preventDefault();
    registrarNovedad();
});

// Descargar registros
descargarRegistrosBtn.addEventListener('click', () => {
    descargarRegistros();
});

descargarNovedadesBtn.addEventListener('click', () => {
    descargarTodasLasNovedades();
});

// Limpiar base
limpiarBaseDatosBtn.addEventListener('click', () => {
    const confirmar = confirm('Esto eliminará visitantes y novedades. ¿Deseas continuar?');
    if (confirmar) {
        limpiarBaseDeDatos();
    }
});

// Mostrar pantalla
function mostrarPantalla(nombrePantalla) {
    inicio.style.display = 'none';
    recepcionista.style.display = 'none';
    administrador.style.display = 'none';
    novedades.style.display = 'none';

    if (nombrePantalla === 'inicio') inicio.style.display = 'block';
    if (nombrePantalla === 'recepcionista') recepcionista.style.display = 'block';
    if (nombrePantalla === 'administrador') administrador.style.display = 'block';
    if (nombrePantalla === 'novedades') novedades.style.display = 'block';
}

// Registrar entrada
function registrarEntrada() {
    const nombre = document.getElementById('nombre').value.trim();
    const cedula = document.getElementById('cedula').value.trim();
    const nacionalidad = document.getElementById('nacionalidad').value.trim();
    const habitacion = document.getElementById('habitacion').value.trim();
    const placa = document.getElementById('placa').value.trim();
    const detalle = document.getElementById('detalle').value.trim();

    if (!nombre || !cedula || !nacionalidad || !habitacion || !placa || !detalle) {
        alert('Por favor completa todos los campos.');
        return;
    }

    const id = Date.now().toString();
    const visitanteRef = database.ref('visitantes/' + id);

    const visitanteData = {
        nombre,
        cedula,
        nacionalidad,
        habitacion,
        placa,
        detalle,
        entrada: new Date().toISOString(),
        salida: null,
        estado: 'Dentro'
    };

    visitanteRef.set(visitanteData)
        .then(() => {
            alert('Entrada registrada correctamente.');
            registroForm.reset();
        })
        .catch((error) => {
            alert('Error al registrar entrada: ' + error.message);
        });
}

// Registrar salida
function registrarSalida(idVisitante) {
    const visitanteRef = database.ref('visitantes/' + idVisitante);

    visitanteRef.once('value')
        .then((snapshot) => {
            if (!snapshot.exists()) {
                throw new Error('El visitante no existe.');
            }

            const visitante = snapshot.val();

            if (!visitante.nombre || !visitante.entrada) {
                throw new Error('Registro incompleto. No se puede marcar salida.');
            }

            if (visitante.estado === 'Fuera') {
                throw new Error('Este visitante ya fue marcado como fuera.');
            }

            return visitanteRef.update({
                salida: new Date().toISOString(),
                estado: 'Fuera'
            });
        })
        .then(() => {
            alert('Salida registrada correctamente.');
        })
        .catch((error) => {
            alert(error.message);
        });
}

window.registrarSalida = registrarSalida;

// Escuchar visitantes en tiempo real
function escucharVisitantes() {
    const visitantesRef = database.ref('visitantes');

    visitantesRef.on('value', (snapshot) => {
        const visitantes = snapshot.val();

        visitantesDentroBody.innerHTML = '';
        visitantesFueraBody.innerHTML = '';

        if (!visitantes) {
            visitantesDentroBody.innerHTML = '<tr><td colspan="5">No hay visitantes registrados.</td></tr>';
            visitantesFueraBody.innerHTML = '<tr><td colspan="5">No hay visitantes registrados.</td></tr>';
            return;
        }

        const visitantesDentro = [];
        const visitantesFuera = [];

        Object.keys(visitantes).forEach((key) => {
            const visitante = visitantes[key];
            if (!visitante || typeof visitante !== 'object') return;

            const registro = {
                key,
                nombre: visitante.nombre || 'Sin nombre',
                habitacion: visitante.habitacion || 'Sin destino',
                placa: visitante.placa || '',
                entrada: visitante.entrada ? formatearFecha(fechaDesdeISO(visitante.entrada)) : 'Sin registro',
                salida: visitante.salida ? formatearFecha(fechaDesdeISO(visitante.salida)) : '',
                entradaTs: visitante.entrada ? new Date(visitante.entrada).getTime() : 0,
                salidaTs: visitante.salida ? new Date(visitante.salida).getTime() : 0,
                estado: visitante.estado
            };

            if (registro.estado === 'Dentro') {
                visitantesDentro.push(registro);
            } else if (registro.estado === 'Fuera') {
                visitantesFuera.push(registro);
            }
        });

        visitantesDentro.sort((a, b) => b.entradaTs - a.entradaTs);
        visitantesFuera.sort((a, b) => b.salidaTs - a.salidaTs);

        visitantesDentro.forEach((visitante) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${visitante.nombre}</td>
                <td>${visitante.habitacion}</td>
                <td>${visitante.placa}</td>
                <td>${visitante.entrada}</td>
                <td><button onclick="registrarSalida('${visitante.key}')">Registrar Salida</button></td>
            `;
            visitantesDentroBody.appendChild(row);
        });

        visitantesFuera.slice(0, LIMITE_VISITANTES_FUERA).forEach((visitante) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${visitante.nombre}</td>
                <td>${visitante.habitacion}</td>
                <td>${visitante.placa}</td>
                <td>${visitante.entrada}</td>
                <td>${visitante.salida}</td>
            `;
            visitantesFueraBody.appendChild(row);
        });

        if (visitantesDentroBody.innerHTML === '') {
            visitantesDentroBody.innerHTML = '<tr><td colspan="5">No hay visitantes dentro.</td></tr>';
        }

        if (visitantesFueraBody.innerHTML === '') {
            visitantesFueraBody.innerHTML = '<tr><td colspan="5">No hay visitantes fuera.</td></tr>';
        }
    });
}

// Registrar novedad
function registrarNovedad() {
    const tipo = document.getElementById('tipoNovedad').value.trim();
    const descripcion = document.getElementById('descripcionNovedad').value.trim();
    const responsable = document.getElementById('responsableNovedad').value.trim();

    if (!tipo || !descripcion || !responsable) {
        alert('Por favor completa todos los campos de la novedad.');
        return;
    }

    const ahora = new Date();
    const id = Date.now().toString();
    const novedadRef = database.ref('novedades/' + id);

    const novedadData = {
        fecha: obtenerFechaBolivia(ahora),
        hora: obtenerHoraBolivia(ahora),
        tipo,
        descripcion,
        responsable,
        timestamp: ahora.toISOString()
    };

    novedadRef.set(novedadData)
        .then(() => {
            alert('Novedad registrada correctamente.');
            novedadForm.reset();
        })
        .catch((error) => {
            alert('Error al registrar novedad: ' + error.message);
        });
}

// Escuchar novedades en tiempo real
function escucharNovedades() {
    const novedadesRef = database.ref('novedades');

    novedadesRef.on('value', (snapshot) => {
        const novedadesData = snapshot.val();

        tablaNovedadesBody.innerHTML = '';

        if (!novedadesData) {
            tablaNovedadesBody.innerHTML = '<tr><td colspan="5">No hay novedades registradas.</td></tr>';
            return;
        }

        const novedadesLista = Object.keys(novedadesData)
            .map((key) => novedadesData[key])
            .filter((novedad) => novedad)
            .sort((a, b) => {
                const fechaA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
                const fechaB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
                return fechaB - fechaA;
            })
            .slice(0, LIMITE_NOVEDADES);

        if (novedadesLista.length === 0) {
            tablaNovedadesBody.innerHTML = '<tr><td colspan="5">No hay novedades registradas.</td></tr>';
            return;
        }

        novedadesLista.forEach((novedad) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${novedad.fecha || ''}</td>
                <td>${novedad.hora || ''}</td>
                <td>${novedad.tipo || ''}</td>
                <td>${novedad.descripcion || ''}</td>
                <td>${novedad.responsable || ''}</td>
            `;
            tablaNovedadesBody.appendChild(row);
        });
    });
}

// Descargar todas las novedades
function descargarTodasLasNovedades() {
    const novedadesRef = database.ref('novedades');

    novedadesRef.once('value')
        .then((snapshot) => {
            const novedadesData = snapshot.val();

            if (!novedadesData) {
                alert('No hay novedades para descargar.');
                return;
            }

            const todasLasNovedades = Object.keys(novedadesData)
                .map((key) => novedadesData[key])
                .filter((novedad) => novedad)
                .sort((a, b) => {
                    const fechaA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
                    const fechaB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
                    return fechaB - fechaA;
                });

            if (todasLasNovedades.length === 0) {
                alert('No hay novedades para descargar.');
                return;
            }

            const csv = convertirNovedadesACSV(todasLasNovedades);
            descargarArchivo(csv, 'todas_las_novedades.csv');
        })
        .catch((error) => {
            alert('Error al descargar novedades: ' + error.message);
        });
}

// Formatear fecha
function formatearFecha(fecha) {
    if (!fecha) return 'Sin fecha';

    if (!(fecha instanceof Date) || isNaN(fecha.getTime())) {
        return 'Fecha inválida';
    }

    return fecha.toLocaleString('es-BO', {
        timeZone: 'America/La_Paz'
    });
}

function fechaDesdeISO(fechaISO) {
    if (!fechaISO) return null;
    const fecha = new Date(fechaISO);
    return isNaN(fecha.getTime()) ? null : fecha;
}

function obtenerFechaBolivia(fecha = new Date()) {
    const partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/La_Paz',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(fecha);

    const year = partes.find(p => p.type === 'year')?.value;
    const month = partes.find(p => p.type === 'month')?.value;
    const day = partes.find(p => p.type === 'day')?.value;

    return `${year}-${month}-${day}`;
}

function obtenerHoraBolivia(fecha = new Date()) {
    return fecha.toLocaleTimeString('es-BO', {
        timeZone: 'America/La_Paz',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

// Limpiar base de datos
function limpiarBaseDeDatos() {
    Promise.all([
        database.ref('visitantes').remove(),
        database.ref('novedades').remove()
    ])
        .then(() => {
            alert('Se eliminaron visitantes y novedades correctamente.');
        })
        .catch((error) => {
            alert('Error al limpiar la base de datos: ' + error.message);
        });
}

// Descargar registros
function descargarRegistros() {
    database.ref('visitantes').once('value')
        .then((snapshot) => {
            const visitantes = snapshot.val();

            if (!visitantes) {
                alert('No hay registros para descargar.');
                return;
            }

            const registros = Object.keys(visitantes)
                .map((key) => {
                    const visitante = visitantes[key];
                    return {
                        nombre: visitante.nombre || '',
                        cedula: visitante.cedula || '',
                        nacionalidad: visitante.nacionalidad || '',
                        habitacion: visitante.habitacion || '',
                        placa: visitante.placa || '',
                        detalle: visitante.detalle || '',
                        entrada: visitante.entrada ? formatearFecha(fechaDesdeISO(visitante.entrada)) : '',
                        salida: visitante.salida ? formatearFecha(fechaDesdeISO(visitante.salida)) : '',
                        estado: visitante.estado || '',
                        entradaTs: visitante.entrada ? new Date(visitante.entrada).getTime() : 0
                    };
                })
                .sort((a, b) => b.entradaTs - a.entradaTs);

            const csv = convertirACSV(registros);
            descargarArchivo(csv, 'registros_visitantes.csv');
        })
        .catch((error) => {
            alert('Error al descargar registros: ' + error.message);
        });
}

// Convertir visitantes a CSV
function convertirACSV(registros) {
    const separador = ';';
    const encabezados = ['Nombre', 'Cédula', 'Nacionalidad', 'Destino', 'Placa', 'Detalle', 'Entrada', 'Salida', 'Estado'];

    const filas = registros.map((registro) =>
        [
            limpiarCSV(registro.nombre),
            limpiarCSV(registro.cedula),
            limpiarCSV(registro.nacionalidad),
            limpiarCSV(registro.habitacion),
            limpiarCSV(registro.placa),
            limpiarCSV(registro.detalle),
            limpiarCSV(registro.entrada),
            limpiarCSV(registro.salida),
            limpiarCSV(registro.estado)
        ].join(separador)
    );

    return [encabezados.join(separador), ...filas].join('\n');
}

// Convertir novedades a CSV
function convertirNovedadesACSV(registros) {
    const separador = ';';
    const encabezados = ['Fecha', 'Hora', 'Tipo', 'Descripción', 'Responsable'];

    const filas = registros.map((registro) =>
        [
            limpiarCSV(registro.fecha || ''),
            limpiarCSV(registro.hora || ''),
            limpiarCSV(registro.tipo || ''),
            limpiarCSV(registro.descripcion || ''),
            limpiarCSV(registro.responsable || '')
        ].join(separador)
    );

    return [encabezados.join(separador), ...filas].join('\n');
}

function limpiarCSV(valor) {
    if (valor === null || valor === undefined) return '""';

    let limpio = String(valor);

    limpio = limpio.replace(/\r\n/g, ' ');
    limpio = limpio.replace(/\n/g, ' ');
    limpio = limpio.replace(/\r/g, ' ');
    limpio = limpio.replace(/\s+/g, ' ').trim();
    limpio = limpio.replace(/"/g, '""');

    return `"${limpio}"`;
}

function descargarArchivo(contenido, nombreArchivo) {
    const bom = '\uFEFF';
    const blob = new Blob([bom + contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = nombreArchivo;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
}
// Botón para bajar al final
const scrollBtn = document.getElementById('scrollBottomBtn');

if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: 'smooth'
        });
    });
}

// Iniciar
escucharVisitantes();
escucharNovedades();