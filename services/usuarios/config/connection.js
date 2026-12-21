const path = require('node:path');
const mysql = require('mysql2/promise');

try {
  process.loadEnvFile(path.join(__dirname, '..', '..', '..', '.env'));
} catch (erro) {

}


const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME_USUARIOS || 'ocasos',
  charset: 'utf8mb4',
  dateStrings: true,        
  waitForConnections: true,
  connectionLimit: 10,
});

async function testarConexao() {
  const conexao = await pool.getConnection();
  conexao.release();
}

module.exports = pool;
module.exports.testarConexao = testarConexao;
