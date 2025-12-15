// Controller de Especialidades
const db = require('../config/database');

// Listar especialidades
const listarEspecialidades = async (req, res) => {
  try {
    const [especialidades] = await db.query(
      'SELECT id, nome, descricao FROM especialidades WHERE ativo = TRUE ORDER BY nome'
    );

    res.json({ especialidades });

  } catch (erro) {
    console.error('Erro ao listar especialidades:', erro);
    res.status(500).json({ erro: 'Erro ao listar especialidades' });
  }
};

module.exports = {
  listarEspecialidades
};
