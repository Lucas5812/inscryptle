const desafioModel = require('../models/desafioModel.js');
const jogoClient = require('../clients/jogoClient.js');
const usuariosClient = require('../clients/usuariosClient.js');

let acertos = {

 power: false,
 health: false,
 costAmount: false,
 costType: false,
 tribes: false,
 sigils: false,
 traits: false
}

function registraacertos(dados){

  for (const [chave, valor] of Object.entries(dados)){
    if (valor == 'certo'){
      acertos[chave] = true
    }
  }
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

async function desafioDoDia() {
  const hoje = desafioModel.dataDeHoje();
  let desafio = await desafioModel.buscarPorDia(hoje);

  if (!desafio) {
    const cartas = await jogoClient.listar();
    const sorteada = cartas[Math.floor(Math.random() * cartas.length)];
    try {
        await desafioModel.criar(sorteada.id, hoje);
    }
    catch (erro) {
        if (erro.code !== 'ER_DUP_ENTRY') {
            throw erro;
        }
    }
    desafio = await desafioModel.buscarPorDia(hoje);
  }

  return {
    desafioId: desafio.id,
    carta: await jogoClient.buscarCompletaPorId(desafio.cartaid),
  };
}

async function cartaDoDia() {
  return (await desafioDoDia()).carta;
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

      const { desafioId, carta: certa } = await desafioDoDia();
      const comparacao = compararCartas(palpite, certa)
      registraacertos(comparacao)
      const acertou = palpite.id === certa.id;

      // Quem está logado (mandou o token) tem o palpite gravado no histórico.
      // Se o histórico falhar, o jogo continua normalmente.
      let historico = false;
      const autorizacao = req.headers.authorization;
      if (autorizacao) {
        try {
          await usuariosClient.registrarPalpite(autorizacao, { desafioId, cartaId: palpite.id, acertou });
          historico = true;
        } catch (erro) {
          console.warn('Palpite não foi para o histórico:', erro.message);
        }
      }

      res.json({
        acertou: acertou,
        carta: palpite,
        resultado: comparacao,
        historico: historico,
      });
    } catch (erro) {
      console.error('Erro ao processar palpite:', erro);
      res.status(500).json({ erro: 'Não foi possível processar o palpite.' });
    }
  }

  // Devolve os palpites que a pessoa logada já fez hoje, no mesmo formato do POST /palpite
  static async hoje(req, res) {
    try {
      const autorizacao = req.headers.authorization;
      if (!autorizacao) {
        return res.json({ concluido: false, palpites: [], historico: false });
      }

      const { desafioId, carta: certa } = await desafioDoDia();

      let partida;
      try {
        partida = await usuariosClient.buscarPartida(autorizacao, desafioId);
      } catch (erro) {
        console.warn('Não foi possível retomar a partida:', erro.message);
        return res.json({ concluido: false, palpites: [], historico: false });
      }

      const todas = await jogoClient.listar();
      const porId = new Map(todas.map(function (c) { return [c.id, c]; }));

      const palpites = [];
      for (const cartaId of partida.palpites) {
        const carta = porId.get(cartaId);
        if (!carta) {
          continue;
        }
        const comparacao = compararCartas(carta, certa);
        registraacertos(comparacao);
        palpites.push({ acertou: carta.id === certa.id, carta: carta, resultado: comparacao });
      }

      res.json({ concluido: partida.concluido, palpites: palpites, historico: true });
    } catch (erro) {
      console.error('Erro ao retomar partida:', erro);
      res.status(500).json({ erro: 'Não foi possível retomar a partida.' });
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