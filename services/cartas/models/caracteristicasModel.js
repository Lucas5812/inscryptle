const db = require('../config/connection.js');

class CaracteristicaModel {
  static async listarTodas() {
    const [linhas] = await db.execute('SELECT * FROM caracteristicas');
    return linhas;
  }

  static async buscarPorId(id) {
    const [linhas] = await db.execute('SELECT * FROM caracteristicas WHERE id = ?', [id]);
    return linhas[0];
  }

  static async criar(nome, descricao) {
    const [resultado] = await db.execute(
      'INSERT INTO caracteristicas (name, description) VALUES (?, ?)',
      [nome, descricao]
    );
    return resultado;
  }

  static async atualizar(id, novonome, novadescricao) {
    const [resultado] = await db.execute(
      'UPDATE caracteristicas SET name = ?, description = ? WHERE id = ?',
      [novonome, novadescricao, id]
    );
    return resultado;
  }

  static async excluir(id) {
    const [resultado] = await db.execute('DELETE FROM caracteristicas WHERE id = ?', [id]);
    return resultado;
  }
}

module.exports = CaracteristicaModel;
