const desafioModel = require('../models/desafioModel.js');
const jogoClient = require('../clients/jogoClient.js');

let acertos = {
  //verdadeiro ou falso, acertou ou errou, não admite meio termos
 power: false,
 health: false,
 costAmount: false,
 costType: false,
 tribes: false,
 sigils: false,
 traits: false
}

function registraacertos(dados){
  //console.log("[DEBUG]registraacertos chamado, variavel acertos atualmente é:")
  //console.log(acertos)
  for (const [chave, valor] of Object.entries(dados)){
    if (valor == 'certo'){
      //console.log(`[DEBUG]variável ${chave} estava correta, adicionando na lista de acertos`)
      acertos[chave] = true
    }
  }
  //console.log("[DEBUG] registraacertos terminou, atual lista de acertos: ")
  //console.log(acertos)
}

function comparaNumero(palpite, certa) {
  if (palpite === certa) {
    return 'certo';
  }
  if (typeof palpite !== 'number' || typeof certa !== 'number') {
    return 'errado';
  }
  return palpite < certa ? 'maior' : 'menor';
}

function comparaLista(a, b) {
  const emComum = a.filter(function (x) {
    return b.includes(x);
  });
  if (a.length === b.length && emComum.length === a.length) {
    return 'certo';
  }
  return emComum.length ? 'parcial' : 'errado';
}

function compararCartas(palpite, certa) {
  return {
    power: comparaNumero(palpite.power, certa.power),
    health: comparaNumero(palpite.health, certa.health),
    costAmount: comparaNumero(palpite.costAmount, certa.costAmount),
    costType: palpite.costType === certa.costType ? 'certo' : 'errado',
    tribes: comparaLista(palpite.tribes, certa.tribes),
    sigils: comparaLista(palpite.sigils, certa.sigils),
    traits: comparaLista(palpite.traits, certa.traits),
  };
}

async function cartaDoDia() {
  const hoje = desafioModel.dataDeHoje();
  let desafio = desafioModel.buscarPorDia(hoje);

  if (!desafio) {
    const cartas = await jogoClient.listar();
    const sorteada = cartas[Math.floor(Math.random() * cartas.length)];
    try {
        desafioModel.criar(sorteada.id, hoje);
    }
    catch (erro) {

    }
    desafio = desafioModel.buscarPorDia(hoje);
  }

  return jogoClient.buscarCompletaPorId(desafio.CartaID);
}

class JogoController {
  static async palpite(req, res) {
    try {
      const id = Number(req.body && req.body.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ erro: 'Envie o id da carta.' });
      }

      const palpite = await jogoClient.buscarCompletaPorId(id);
      if (!palpite) {
        return res.status(404).json({ erro: 'Carta não encontrada.' });
      }

      const certa = await cartaDoDia();
      const comparacao = compararCartas(palpite, certa)
      registraacertos(comparacao)
      res.json({
        acertou: palpite.id === certa.id,
        carta: palpite,
        resultado: comparacao,
      });
    } catch (erro) {
      console.error('Erro ao processar palpite:', erro);
      res.status(500).json({ erro: 'Não foi possível processar o palpite.' });
    }
  }

  static async pedirDica(req, res){
    console.log("[DEBUG]jogoController.pedirDica Chamado");
    try{
      let acertosfaltantes = []
      for (const chave in acertos){
      if (acertos[chave] === false){
        acertosfaltantes.push(chave);
      };
    };

    if (acertosfaltantes.length === 0) {
        return res.json({
          mensagem: 'Todos os atributos já foram descobertos!'
        });
      };

    console.log(`[DEBUG] jogoController.pedirDica, acertos faltantes: ${acertosfaltantes}`);
    let atributoaleatorio = acertosfaltantes[Math.floor(Math.random() * acertosfaltantes.length)];
    console.log(`[DEBUG] jogoController.pedirDica, Atributo aleatório selecionado: ${atributoaleatorio}`);
    const certa = await cartaDoDia();
    console.log(`[DEBUG] jogoController.pedirDica atributo da carta escolhido para a dica é: ${certa[atributoaleatorio]}`);
    let dicaRes = {};
    for (const chave in acertos){
      if (chave === atributoaleatorio){
        dicaRes[chave] = certa[atributoaleatorio];
      }
      else{
        dicaRes[chave] = null;
      };
    };

    console.log(`[DEBUG] jogoController.pedirDica dica resposta:`);
    console.log(dicaRes);
    res.json({
      resultado: dicaRes
    });
    
    } 
    catch(erro){
        console.error('Erro ao processar dica:', erro);
        res.status(500).json({ erro: 'Não foi possível processar a dica.' });
    };
  };
};

module.exports = JogoController;