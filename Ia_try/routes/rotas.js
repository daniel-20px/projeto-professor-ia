import express from 'express';
import perguntar from '../comtroller/controlador.js';


const route = express.Router();

route.post('/perguntar', perguntar);

export default route;