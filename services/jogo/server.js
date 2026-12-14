const express = require('express');

const jogoRoutes = require('./routes/jogoRoutes.js');
const dicaRoutes = require ("./routes/dicaRoutes.js")

const app = express();
const porta = process.env.PORT || 3002;

app.use(express.json());
app.use('/palpite', jogoRoutes);
app.use('/dica', dicaRoutes);


app.listen(porta, () => {
  console.log('Serviço de Jogo em http://localhost:' + porta);
});