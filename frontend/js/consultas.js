const AppStateVar = {
    id_usuario_global: null,
    usuariosTabla: [],
};


//consulta de usuarios
/*
Funcionalidad de consulta de usuarios a db
se consultan los usuarios,se ingresan en una,
variable global y se renderizan mediante la funcion,
de mostrarDatosTabla.
*/
async function consultarUsuarios()  {
    const response = await fetch('http://localhost:8000/api/consultarUsuarios', {
        method: 'GET',
        cache: 'no-store',
        headers: {
            'Content-Type': 'application/json'
        }
    });
    AppStateVar.usuariosTabla = await response.json();
    mostrarDatosTabla();
}

/* 
Funcionalidad de renderizar tabla de usuarios:
se renderizan los datos provenientes del array global
llamado (AppStateVar.usuariosTabla), tambien se crea el
boton para asignar placa a un usuario.
*/
function mostrarDatosTabla () {
    const tbody = document.getElementById('tbodyUsuarios');
    tbody.innerHTML = '';

    //llenado de tablas de usuarios
    AppStateVar.usuariosTabla.forEach(u => {

        const tr = document.createElement('tr');
        tr.className = 'bg-neutral-primary-soft border-b border-default hover:bg-neutral-secondary-medium';

        //funcionalidad formateo de datos
        const fechaCreacion = 
        u.fecha_creacion ? new Date(u.fecha_creacion).toLocaleDateString(): null;
        const fechaVencimiento = 
        u.fecha_vencimiento ? new Date(u.fecha_vencimiento).toLocaleDateString(): null;

        const campos = [
            u.id_usuario,
            u.nombre,
            u.apellido,
            u.correo,
            u.telefono,
            u.cedula,
            u.placa,
            fechaCreacion,
            u.hora_creacion,
            fechaVencimiento
        ];

        campos.forEach(valor => {
            const td = document.createElement('td');
            td.textContent = valor ?? 'N/A';
            td.className = 'px-6 py-4 m-4 text-sm text-gray-900 whitespace-nowrap';
            tr.appendChild(td);
        });

        //funcionalidad boton asignar placa
        const tdAccion = document.createElement('td');
        const btnPlaca = document.createElement('button');
        btnPlaca.textContent = 'Asignar placa';
        btnPlaca.className = 'bg-blue-600 text-white rounded text-sm m-2 px-4';
        btnPlaca.addEventListener('click', () => {
            abrirModalPlaca({
                id:u.id_usuario,
                nombre:u.nombre,
                placa:u.placa
            })
        });
        tdAccion.appendChild(btnPlaca);
        tr.appendChild(tdAccion);


        //envio al tbody
        tbody.appendChild(tr);
    });
}


/*
Funcionalidad de agregar nuevo usuario:
sen envian los datos nombre,apellido,correo,telefono,cedula,
se registra el nuevo usuario en array global y se renderiza, 
la tabla
*/
document.getElementById('userForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre').value;
    const apellido = document.getElementById('apellido').value;
    const correo = document.getElementById('correo').value;
    const telefono = document.getElementById('telefono').value;
    const cedula = document.getElementById('cedula').value;

    const emailTest = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    //validaciones del formulario
    if(!nombre || !apellido || nombre == '' || apellido == ''){
        alert('Este campo es obligatorio');
        return;
    }
    else if (!correo || correo == '') {
        alert('El correo es obligatorio');
        return;
    }
    else if (!emailTest.test(correo)) {
        alert('Correo electrónico inválido');
        return;
    }
    else if(!telefono || telefono.trim() == '' || telefono.length < 7 || telefono.length > 12 || isNaN(telefono)){
        alert('Verifica el campo de telefono');
        return;
    }
    else if(!cedula || cedula.trim() == '' || cedula.length < 0 || cedula.length > 15 || isNaN(cedula)){
        alert("verifica el campo cedula");
        return;
    }

    try {
        const response = await fetch('http://localhost:8000/api/registroUsuario', {
            method: 'POST',
            headers: {  
                'Content-Type': 'application/json'
            },  
            body: JSON.stringify({ nombre, apellido, correo, telefono, cedula })
        });

        if (response.ok) {
            alert('Usuario agregado exitosamente');
            userForm.reset();

            const data = await response.json();
            const id_usuario = data.id_usuario;
            
            const nuevoUser = {id_usuario,nombre,apellido,correo,telefono,cedula};
            AppStateVar.usuariosTabla.push(nuevoUser);
            mostrarDatosTabla();
            
        }else {
            alert('verifica los campos a enviar');
        }
    } catch (error) {
        alert('Error al enviar el formulario: ' + error.message);
    }
});


/*
Envio de formulario de asignacion de placa:
se asiga la placa al usaurio mediante el id indicado,
se renderiza los datos de la tabla insertando el 
usuario al array global y se renderiza la tabla nuevamente.
*/
document.getElementById('formPlaca').addEventListener('submit', async (e) => {
    e.preventDefault();
    const placa = document.getElementById('placaInput').value;

    if(!AppStateVar.id_usuario_global) {
        alert('No se ha seleccionado un usuario');
        return;
    }else if(!placa){
        alert('Por favor ingrese una placa valida');
        return;
    }
    try {
        const response = await fetch('http://localhost:8000/api/asignarPlaca', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id_usuario :AppStateVar.id_usuario_global, placa})
        });

        const data = await response.json();

        if (!data.ok) {
            alert(data.error);
            return;
        }
        

        //funcionalidad para guardar en el array global
        const indice = AppStateVar.usuariosTabla.findIndex(
            u => u.id_usuario === AppStateVar.id_usuario_global
        );

        if (indice === -1) {
            alert('Usuario no encontrado');
            return;
        }
        AppStateVar.usuariosTabla[indice] = {
        ...AppStateVar.usuariosTabla[indice],
        ...data
        };

        alert('Placa asignada exitosamente');
        formPlaca.reset();
        cerrarModalPlaca();
        mostrarDatosTabla();

    } catch (error) {
        alert('Error al asignar la placa: ' + error.message);
    }
});


/*
Funcionalidad del modal de asignacion de placa
se obtienen placa y nombre del usuario global selecionado
*/
function abrirModalPlaca (usuario) {
    if(usuario.placa) {
        alert('El usuario ya tiene una placa asignada: ' + usuario.placa);
        return;
    }
    const modal = document.getElementById('modalPlaca');
    modal.classList.remove('hidden');
    
    const parrafo = document.getElementById('parrafoPlaca');
    parrafo.classList = 'py-4';
    parrafo.textContent = `Asignar placa al usuario: ${usuario.nombre}`;

    /* 
    se asignar id global del usuario selecionado,
    para asignar placa
    */
    AppStateVar.id_usuario_global = usuario.id;
}
document.getElementById('cerrarModal').addEventListener('click' , () => {
    const modal = document.getElementById('modalPlaca');
    modal.classList.add('hidden');
    const placa = document.getElementById('placaInput');
    placa.value = '';
});


//funcionalidad buscador de usuarios
document.getElementById('buscador').addEventListener('input', (e) => {
    const filtro = e.target.value.toLowerCase();
    const filas = document.querySelectorAll('#tbodyUsuarios tr');
    filas.forEach(fila => {
        console.log(fila.cells[0].textContent);
        const nombre = fila.cells[1].textContent.toLowerCase();
        const cedula = fila.cells[5].textContent.toLowerCase();
        const placa = fila.cells[6].textContent.toLowerCase();
        if (nombre.includes(filtro) || cedula.includes(filtro) || placa.includes(filtro)) {
            fila.style.display = '';
        } else {
            fila.style.display = 'none';
        }
    });
});


//funcionalidad para cerrar sesion
document.getElementById('btnCerrarSesion').addEventListener('click', () => {
    localStorage.removeItem('tokenSesion');
    window.location.href = "login.html";
});

//Funcionalidad al cargar app
window.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem("tokenSesion");

    if (!token) {
        window.location.href = "login.html";
    }
    
    consultarUsuarios();
});