const db = require('../config/connection.js');

function formatar(linha) {
  return {
    id: linha.partidaid,
    inicio: linha.datainicio,
    fim: linha.datafim,
    concluido: Boolean(linha.concluido),
    tentativas: linha.tentativas,
  };
}

async function buscarDaPessoa(conexao, usuarioId, desafioId, travar) {
  const sql = 'SELECT * FROM partidas WHERE usuarioid = ? AND desafioid = ?' + (travar ? ' FOR UPDATE' : '');
  const [linhas] = await conexao.execute(sql, [usuarioId, desafioId]);
  return linhas[0];
}

class PartidaModel {

  // Grava um palpite na partida do dia (cria a partida se for o primeiro palpite).
  // Tudo numa transação: ou grava o palpite E atualiza a partida, ou nada.
  static async registrarPalpite(usuarioId, desafioId, cartaId, acertou) {
    const conexao = await db.getConnection();
    try {
      await conexao.beginTransaction();

      let partida = await buscarDaPessoa(conexao, usuarioId, desafioId, true);
      if (!partida) {
        try {
          await conexao.execute('INSERT INTO partidas (usuarioid, desafioid) VALUES (?, ?)', [usuarioId, desafioId]);
        } catch (erro) {
          if (erro.code !== 'ER_DUP_ENTRY') {
            throw erro;
          }
        }
        partida = await buscarDaPessoa(conexao, usuarioId, desafioId, true);
      }

      // Já acertou hoje: palpites extras não entram no histórico
      if (partida.concluido) {
        await conexao.commit();
        return { partida: formatar(partida), registrado: false };
      }

      // Mesma carta de novo: não conta duas vezes
      const [repetido] = await conexao.execute(
        'SELECT 1 FROM palpites WHERE partidaid = ? AND cartaid = ?',
        [partida.partidaid, cartaId]
      );
      if (repetido.length > 0) {
        await conexao.commit();
        return { partida: formatar(partida), registrado: false };
      }

      await conexao.execute('INSERT INTO palpites (partidaid, cartaid) VALUES (?, ?)', [partida.partidaid, cartaId]);

      if (acertou) {
        await conexao.execute(
          'UPDATE partidas SET tentativas = tentativas + 1, concluido = 1, datafim = NOW() WHERE partidaid = ?',
          [partida.partidaid]
        );
      } else {
        await conexao.execute('UPDATE partidas SET tentativas = tentativas + 1 WHERE partidaid = ?', [partida.partidaid]);
      }

      const [atualizada] = await conexao.execute('SELECT * FROM partidas WHERE partidaid = ?', [partida.partidaid]);
      await conexao.commit();
      return { partida: formatar(atualizada[0]), registrado: true };
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }

  // A partida da pessoa em um desafio, com os ids das cartas tentadas na ordem (ou null)
  static async buscarDoDesafio(usuarioId, desafioId) {
    const partida = await buscarDaPessoa(db, usuarioId, desafioId, false);
    if (!partida) {
      return null;
    }
    const [palpites] = await db.execute(
      'SELECT cartaid FROM palpites WHERE partidaid = ? ORDER BY palpiteid',
      [partida.partidaid]
    );
    return { ...formatar(partida), palpites: palpites.map(function (p) { return p.cartaid; }) };
  }

  // Todas as partidas da pessoa (mais recentes primeiro), cada uma com os ids das cartas tentadas
  static async historico(usuarioId) {
    const [partidas] = await db.execute(
      'SELECT * FROM partidas WHERE usuarioid = ? ORDER BY datainicio DESC, partidaid DESC',
      [usuarioId]
    );
    const [palpites] = await db.execute(
      `SELECT pa.partidaid, pa.cartaid
       FROM palpites pa
       JOIN partidas p ON p.partidaid = pa.partidaid
       WHERE p.usuarioid = ?
       ORDER BY pa.palpiteid`,
      [usuarioId]
    );

    const porPartida = new Map();
    for (const p of palpites) {
      if (!porPartida.has(p.partidaid)) {
        porPartida.set(p.partidaid, []);
      }
      porPartida.get(p.partidaid).push(p.cartaid);
    }

    return partidas.map(function (linha) {
      return { ...formatar(linha), palpites: porPartida.get(linha.partidaid) || [] };
    });
  }
}

module.exports = PartidaModel;
