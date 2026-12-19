const path = require('node:path');
const mysql = require('mysql2/promise');

// Lê o .env da raiz do projeto (na nuvem, as variáveis vêm do ambiente e o arquivo não existe)
try {
  process.loadEnvFile(path.join(__dirname, '..', '..', '..', '.env'));
} catch (erro) {
  // sem .env: usa só as variáveis de ambiente que já existirem
}

// Este serviço só enxerga o próprio banco (database-per-service)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME_USUARIOS || 'ocasos',
  charset: 'utf8mb4',
  dateStrings: true,        // colunas DATE voltam como 'AAAA-MM-DD', não como objeto Date
  waitForConnections: true,
  connectionLimit: 10,
});

// Testa a conexão ao subir o serviço, para falhar logo e com mensagem clara
async function testarConexao() {
  const conexao = await pool.getConnection();
  conexao.release();
}

module.exports = pool;
module.exports.testarConexao = testarConexao;
