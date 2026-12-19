const express = require('express');
const JogoController = require('../controller/jogoController.js');

const router = express.Router();

router.post('/', JogoController.palpite)
router.get('/hoje', JogoController.hoje)

module.exports = router;