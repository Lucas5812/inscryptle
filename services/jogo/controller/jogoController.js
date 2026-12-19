const desafioModel = require('../models/desafioModel.js');
const jogoClient = require('../clients/jogoClient.js');
const usuariosClient = require('../clients/usuariosClient.js');

const ATRIBUTOS = ['power', 'health', 'costAmount', 'costType', 'tribes', 'sigils', 'traits'];

function atributosAcertados(palpites, certa) {
  const acertados = new Set();
  for (const palpite of palpites) {
    const comparacao = compararCartas(palpite, certa);
    for (const chave of ATRIBUTOS) {
      if (comparacao[chave] === 'certo') {
        acertados.add(chave);
      }
    }
  }
  return acertados;
}

function valorDoAtributo(carta, atributo) {
  return carta[atributo] === undefined ? null : carta[atributo];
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
        // duas requisições criaram o desafio do dia ao mesmo tempo: a coluna Date é UNIQUE,
        // então a segunda falha e basta reler o que a primeira gravou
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
        // token vencido/inválido ou serviço de Usuários fora do ar: joga sem histórico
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
        palpites.push({ acertou: carta.id === certa.id, carta: carta, resultado: comparacao });
      }

      const dica = partida.dica
        ? { atributo: partida.dica, valor: valorDoAtributo(certa, partida.dica), salva: true }
        : null;

      res.json({ concluido: partida.concluido, palpites: palpites, historico: true, dica: dica });
    } catch (erro) {
      console.error('Erro ao retomar partida:', erro);
      res.status(500).json({ erro: 'Não foi possível retomar a partida.' });
    }
  }
  static async pedirDica(req, res) {
    try {
      const { desafioId, carta: certa } = await desafioDoDia();
      const autorizacao = req.headers.authorization;

      let partida = null;
      if (autorizacao) {
        try {
          partida = await usuariosClient.buscarPartida(autorizacao, desafioId);
        } catch (erro) {
          // token vencido/inválido ou serviço de Usuários fora do ar: segue como visitante
          console.warn('Dica sem histórico:', erro.message);
        }
      }

      if (partida && partida.dica) {
        return res.json({ atributo: partida.dica, valor: valorDoAtributo(certa, partida.dica), repetida: true, salva: true });
      }

      let ids;
      if (partida) {
        ids = partida.palpites;
      } else {
        ids = Array.isArray(req.body && req.body.ids) ? req.body.ids.map(Number) : [];
        if (!ids.every(Number.isInteger)) {
          return res.status(400).json({ erro: 'Lista de cartas inválida.' });
        }
      }

      const palpites = [];
      for (const id of new Set(ids)) {
        const carta = await jogoClient.buscarCompletaPorId(id);
        if (carta) {
          palpites.push(carta);
        }
      }

      const acertados = atributosAcertados(palpites, certa);
      const faltantes = ATRIBUTOS.filter(function (chave) {
        return !acertados.has(chave);
      });

      if (faltantes.length === 0) {
        return res.json({ mensagem: 'Todos os atributos já foram descobertos!' });
      }

      let atributo = faltantes[Math.floor(Math.random() * faltantes.length)];
      let salva = false;

      if (partida) {
        try {
          const gravada = await usuariosClient.registrarDica(autorizacao, { desafioId, atributo });
          atributo = gravada.atributo; // se outra aba chegou primeiro, vale a dica dela
          salva = true;
        } catch (erro) {
          console.warn('Dica não foi gravada no histórico:', erro.message);
        }
      }

      res.json({ atributo: atributo, valor: valorDoAtributo(certa, atributo), salva: salva });
    } catch (erro) {
      console.error('Erro ao processar dica:', erro);
      res.status(500).json({ erro: 'Não foi possível processar a dica.' });
    }
  }
}

module.exports = JogoController;