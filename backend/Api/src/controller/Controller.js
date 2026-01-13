import promisePool from "../db/mySql.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const registroAdmin = async (req,res) => {
    const {correo, password} = req.body;
    
    try {
       const hashedPassword = await bcrypt.hash(password, 10);
        const query = `
            INSERT INTO admin (correo, password)
            VALUES(?,?)
        `;
        const values = [correo, hashedPassword];
        await promisePool.query(query,values);
        res.status(200).json({ok:"se ha registrado correctamente el usuario" })

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(409).send('Error: El nombre de usuario o correo ya está registrado.');
        } else {
            res.status(500).send('Error interno del servidor.');
        }
    }
};


const loginAdmin = async (req, res) => {
    const {correo, password} = req.body;

    try {
        const [rows] = await promisePool.query(`
            SELECT * FROM admin WHERE correo = ? `, [correo]
        );

        if(rows.length === 0) {
            res.status(404).json({message:"usuario no encontrado"});
        }
        const admin = rows[0];
        const validPassword = await bcrypt.compare(password, admin.password);
        
        if(!validPassword){
            res.status(401).json({message:"contraseña incorrecta"})
        }

        const token = jwt.sign(
            { id: admin.id_admin },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
        res.status(200).json({ message: "Login correcto", token});

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error del servidor" });
    }
}


const registrarUsuario = async (req, res) => {
    const { nombre,apellido,correo,telefono, cedula } = req.body;

    try {

        const queryUser = `
            INSERT INTO usuarios (nombre)
            VALUES (?)
        `;
        const valuesUser = [nombre];
        const respuesta = await promisePool.query(queryUser, valuesUser);
        const resultado = respuesta[0];
        let id_usuario = resultado.insertId;

        const queryDatos = `
            INSERT INTO datos (id_usuario, apellido, correo, telefono, cedula)
            VALUES (?, ?, ?, ?, ?)  
        `;
        let valuesDatos = [id_usuario, apellido, correo, telefono, cedula];
        await promisePool.query(queryDatos, valuesDatos);

        res.status(200).json({ ok: "se ha registrado correctamente el usuario", id_usuario });

    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: "Error interno del servidor" });
    }
};


const consultarUsuarios = async (req, res) => {
    try {
        const [rows] = await promisePool.query(`
        SELECT
        u.id_usuario,
        u.nombre,
        d.apellido,
        d.correo,
        d.telefono,
        d.cedula,
        r.fecha_creacion,
        r.hora_creacion,
        r.placa,
        r.fecha_vencimiento
        FROM usuarios u
        JOIN datos d ON u.id_usuario = d.id_usuario
        LEFT JOIN registros r ON u.id_usuario = r.id_usuario
        ORDER BY u.id_usuario ASC
        `);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Error al consultar usuarios' });
    }
}


const asignarPlaca = async (req, res) => {  
    try {
        const { id_usuario, placa } = req.body;
        
        if(!id_usuario || !placa){
            return res.status(400).json({ error: 'Faltan datos obligatorios' });
        }

        const query = `
            INSERT INTO registros (id_usuario, placa, fecha_creacion, hora_creacion, fecha_vencimiento)
            VALUES (?, ?, NOW(), CURTIME(), DATE_ADD(NOW(), INTERVAL 1 YEAR))
        `;
        const values = [id_usuario, placa];
        await promisePool.query(query, values);

        const [rows] = await promisePool.query(`
        SELECT placa, fecha_creacion, hora_creacion, fecha_vencimiento
        FROM registros
        WHERE id_usuario = ?
        ORDER BY fecha_creacion DESC
        LIMIT 1
        `, [id_usuario]);

        res.json(rows[0]);

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                error: 'La placa ya está asignada a otro usuario'
            });
        }
        res.status(500).json({ error: 'Error al asignar placa' + error });
    }
}


export { registroAdmin, loginAdmin, registrarUsuario, consultarUsuarios, asignarPlaca };
