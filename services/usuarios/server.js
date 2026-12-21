const express = require('express');
const db = require('./config/connection.js'); // também carrega o .env
const usuarioRoutes = require('./routes/usuarioRoutes.js');
const partidaRoutes = require('./routes/partidaRoutes.js');

const app = express();
const porta = process.env.PORT || 3003;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('Serviço de Usuários: defina JWT_SECRET (mínimo 16 caracteres) no .env');
  process.exit(1);
}

app.get('/saude', function (req, res) {
  res.json({ status: 'ok' });
});

app.use(express.json());
app.use('/usuarios', usuarioRoutes);
app.use('/partidas', partidaRoutes);

db.testarConexao().then(function () {
  app.listen(porta, () => {
    console.log('Serviço de Usuários em http://localhost:' + porta + ' (MySQL conectado)');
  });
}).catch(function (erro) {
  console.error('Serviço de Usuários: não foi possível conectar ao MySQL:', erro.message);
  process.exit(1);
});
