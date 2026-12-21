const db = require('../config/connection.js');

const COLUNAS = 'usuarioid AS id, nome, email, senha, tipo';

class UsuarioModel {
  static async buscarPorId(id) {
    const [linhas] = await db.execute(`SELECT ${COLUNAS} FROM usuarios WHERE usuarioid = ?`, [id]);
    return linhas[0];
  }

  static async buscarPorEmail(email) {
    const [linhas] = await db.execute(`SELECT ${COLUNAS} FROM usuarios WHERE email = ?`, [email]);
    return linhas[0];
  }

  static async buscarPorNome(nome) {
    const [linhas] = await db.execute(`SELECT ${COLUNAS} FROM usuarios WHERE nome = ?`, [nome]);
    return linhas[0];
  }

  static async criar(nome, email, senhaHash) {
    const [resultado] = await db.execute(
      "INSERT INTO usuarios (nome, email, senha, tipo) VALUES (?, ?, ?, 'Jogador')",
      [nome, email, senhaHash]
    );
    return resultado.insertId;
  }
}

module.exports = UsuarioModel;
