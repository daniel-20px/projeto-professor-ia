import express from 'express';
import cors from 'cors'; // <--- Faltava essa linha!
import route from './routes/rotas.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/professor', route);

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
