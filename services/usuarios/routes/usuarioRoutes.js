const express = require('express');
const UsuarioController = require('../controller/usuarioController.js');
const PartidaController = require('../controller/partidaController.js');
const autenticar = require('../middleware/autenticar.js');

const router = express.Router();

router.post('/cadastro', UsuarioController.cadastrar);
router.post('/login', UsuarioController.entrar);
router.get('/me', autenticar, UsuarioController.eu);
router.get('/historico', autenticar, PartidaController.historico);

module.exports = router;
