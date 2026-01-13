/*
Funcionalidad para registro de admin
se envian los datos de correo,contraseña a la api de registroAdmin para
registrar un nuevo administrador
*/
document.getElementById('forAdminRegistro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const correo = document.getElementById('correo').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('http://localhost:8000/api/registroAdmin', {
            method: "POST",
            headers: {  
                    'Content-Type': 'application/json'
                },  
            body: JSON.stringify({ correo, password })
        });

        if(response.ok){
            alert("El usuario a sido registrado correctamente")
            forAdminRegistro.reset();
        }else{
            alert("verifica los datos a enviar")
        }
    } catch (error) {
        alert("Ha ocurrido un erro: " + error);
    }
});

window.addEventListener('DOMContentLoaded', () =>  {
    if(localStorage.getItem('tokenSesion')){
        window.location.replace("index.html");
    }
})