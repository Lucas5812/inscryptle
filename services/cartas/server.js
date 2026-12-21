const express = require('express');
const cartaRoutes = require('./routes/cartaRoutes.js');
const db = require('./config/connection.js');

const app = express();
const porta = process.env.PORT || 3001;

app.get('/saude', function (req, res) {
  res.json({ status: 'ok' });
});

app.use('/cartas', cartaRoutes);

db.testarConexao().then(function () {
  app.listen(porta, () => {
    console.log('Serviço de Cartas em http://localhost:' + porta + ' (MySQL conectado)');
  });
}).catch(function (erro) {
  console.error('Serviço de Cartas: não foi possível conectar ao MySQL:', erro.message);
  process.exit(1);
});