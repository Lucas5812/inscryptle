const express = require('express');
const PartidaController = require('../controller/partidaController.js');
const autenticar = require('../middleware/autenticar.js');

// Rotas internas: só o serviço de Jogo chama (o gateway NÃO repassa /partidas)
const router = express.Router();

router.post('/palpite', autenticar, PartidaController.registrarPalpite);
router.get('/desafio/:desafioId', autenticar, PartidaController.doDesafio);

module.exports = router;
