const PartidaModel = require('../models/partidaModel.js');

class PartidaController {

  // Chamado pelo serviço de Jogo a cada palpite de quem está logado
  static async registrarPalpite(req, res) {
    try {
      const { desafioId, cartaId, acertou } = req.body || {};
      if (!Number.isInteger(desafioId) || !Number.isInteger(cartaId) || typeof acertou !== 'boolean') {
        return res.status(400).json({ erro: 'Envie desafioId, cartaId (números) e acertou (true/false).' });
      }

      const resultado = await PartidaModel.registrarPalpite(req.usuario.id, desafioId, cartaId, acertou);
      res.status(resultado.registrado ? 201 : 200).json(resultado);
    } catch (erro) {
      console.error('Erro ao registrar palpite:', erro);
      res.status(500).json({ erro: 'Não foi possível registrar o palpite.' });
    }
  }

  // Chamado pelo serviço de Jogo para retomar a partida do dia
  static async doDesafio(req, res) {
    try {
      const desafioId = Number(req.params.desafioId);
      if (!Number.isInteger(desafioId)) {
        return res.status(400).json({ erro: 'Desafio inválido.' });
      }

      const partida = await PartidaModel.buscarDoDesafio(req.usuario.id, desafioId);
      res.json(partida || { concluido: false, tentativas: 0, palpites: [] });
    } catch (erro) {
      console.error('Erro ao buscar partida:', erro);
      res.status(500).json({ erro: 'Não foi possível buscar a partida.' });
    }
  }

  // GET /usuarios/historico: o que o site mostra na página "Meu histórico"
  static async historico(req, res) {
    try {
      const partidas = await PartidaModel.historico(req.usuario.id);

      const acertadas = partidas.filter(function (p) { return p.concluido; });
      const totalTentativas = acertadas.reduce(function (soma, p) { return soma + p.tentativas; }, 0);

      res.json({
        estatisticas: {
          partidas: partidas.length,
          acertos: acertadas.length,
          // média só das partidas que foram resolvidas
          mediaTentativas: acertadas.length ? Math.round((totalTentativas / acertadas.length) * 10) / 10 : null,
        },
        partidas: partidas,
      });
    } catch (erro) {
      console.error('Erro ao buscar histórico:', erro);
      res.status(500).json({ erro: 'Não foi possível buscar o histórico.' });
    }
  }
}

module.exports = PartidaController;
