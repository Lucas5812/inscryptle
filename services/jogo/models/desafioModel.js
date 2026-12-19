const db = require('../config/connection.js');

const COLUNAS = 'id, `Date` AS data, cartaid';

class desafioModel {

  static dataDeHoje() {
    return new Date().toISOString().slice(0, 10);
  }

  static async listarTodas() {
    const [linhas] = await db.execute(`SELECT ${COLUNAS} FROM desafiosdiarios`);
    return linhas;
  }

  static async buscarPorId(id) {
    const [linhas] = await db.execute(`SELECT ${COLUNAS} FROM desafiosdiarios WHERE id = ?`, [id]);
    return linhas[0];
  }

  static async buscarPorDia(data) {
    const [linhas] = await db.execute(`SELECT ${COLUNAS} FROM desafiosdiarios WHERE \`Date\` = ?`, [data]);
    return linhas[0];
  }

  static async criar(cartaid, data = desafioModel.dataDeHoje()) {
    const [resultado] = await db.execute(
      'INSERT INTO desafiosdiarios (`Date`, cartaid) VALUES (?, ?)',
      [data, cartaid]
    );
    return resultado;
  }

  static async atualizar(id, novadata, novacartaId) {
    const [resultado] = await db.execute(
      'UPDATE desafiosdiarios SET `Date` = ?, cartaid = ? WHERE id = ?',
      [novadata, novacartaId, id]
    );
    return resultado;
  }

  static async excluir(id) {
    const [resultado] = await db.execute('DELETE FROM desafiosdiarios WHERE id = ?', [id]);
    return resultado;
  }
}

module.exports = desafioModel;
