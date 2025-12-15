// Configuração do banco de dados MySQL
const mysql = require('mysql2');

// Criar pool de conexões
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sghss_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Exportar versão com promises
const db = pool.promise();

// Testar conexão
db.query('SELECT 1')
  .then(() => {
    console.log('✅ Conexão com banco de dados MySQL estabelecida!');
  })
  .catch((erro) => {
    console.error('❌ Erro ao conectar com banco de dados:', erro.message);
  });

module.exports = db;
