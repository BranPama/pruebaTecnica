/*
Funcionalidad para iniciar sesion
se envia los datos del usuario que requiere inicio de sesion,
una ves obtenido una respuesta validad se registra el token,
de seguridad en el local storage
*/
document.getElementById('forAdminLogin').addEventListener('submit' , async (e) => {
    e.preventDefault();
    const correo = document.getElementById('correo').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('http://localhost:8000/api/loginAdmin', {
            method: "POST",
            headers: {  
                    'Content-Type': 'application/json'
            },
            body: JSON.stringify({ correo, password })
        });
        
        if(response.ok){
            const data = await response.json();
            localStorage.setItem("tokenSesion", data.token);
            window.location.replace("index.html");
        }
        
    } catch (error) {
        
    }
});

window.addEventListener('DOMContentLoaded', () =>  {
    if(localStorage.getItem('tokenSesion')){
        window.location.replace("index.html");
    }
});