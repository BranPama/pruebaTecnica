import express from 'express'
import cors from 'cors'
import 'dotenv/config'

//routes
import Routes from './routes/Routes.js';

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get('/', async (req, res) => {
    res.send('Funcionalidad del backend funcionando');
});
app.use('/api/', Routes);


app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});