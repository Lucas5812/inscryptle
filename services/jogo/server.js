const express = require('express');

const jogoRoutes = require('./routes/jogoRoutes.js');
const db = require('./config/connection.js');
const dicaRoutes = require ("./routes/dicaRoutes.js")

const app = express();
const porta = process.env.PORT || 3002;

app.get('/saude', function (req, res) {
  res.json({ status: 'ok' });
});

app.use(express.json());
app.use('/palpite', jogoRoutes);
app.use('/dica', dicaRoutes);

db.testarConexao().then(function () {
  app.listen(porta, () => {
    console.log('Serviço de Jogo em http://localhost:' + porta + ' (MySQL conectado)');
  });
}).catch(function (erro) {
  console.error('Serviço de Jogo: não foi possível conectar ao MySQL:', erro.message);
  process.exit(1);
});