// Controller de Unidades
const db = require('../config/database');

// Listar unidades
const listarUnidades = async (req, res) => {
  try {
    const [unidades] = await db.query(
      'SELECT id, nome, tipo, endereco, telefone FROM unidades WHERE ativo = TRUE ORDER BY nome'
    );

    res.json({ unidades });

  } catch (erro) {
    console.error('Erro ao listar unidades:', erro);
    res.status(500).json({ erro: 'Erro ao listar unidades' });
  }
};

module.exports = {
  listarUnidades
};
