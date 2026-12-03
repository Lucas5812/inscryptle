const express = require('express');
const JogoController = require('../controller/jogoController.js');

const router = express.Router();

router.get('/', JogoController.pedirDica);

module.exports = router;