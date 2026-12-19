const db = require('../config/connection.js');

// Colunas do banco (usuarioid, nome, email, senha, tipo) -> nomes usados no código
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

  // Todo cadastro pelo site nasce como 'Jogador'; Admin só é definido direto no banco
  static async criar(nome, email, senhaHash) {
    const [resultado] = await db.execute(
      "INSERT INTO usuarios (nome, email, senha, tipo) VALUES (?, ?, ?, 'Jogador')",
      [nome, email, senhaHash]
    );
    return resultado.insertId;
  }
}

module.exports = UsuarioModel;
