import express from 'express';
const router = express.Router();

import 
    { 
       registroAdmin, loginAdmin, registrarUsuario, consultarUsuarios, asignarPlaca
    } 
    from '../controller/Controller.js';


//routes
router.post('/registroAdmin', registroAdmin);
router.post('/loginAdmin', loginAdmin);
router.post('/registroUsuario', registrarUsuario);
router.get('/consultarUsuarios', consultarUsuarios);
router.post('/asignarPlaca', asignarPlaca);

export default router;
