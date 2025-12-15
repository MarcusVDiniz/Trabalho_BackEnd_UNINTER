// Controller de Exames
const db = require('../config/database');
const { registrarLog } = require('../middleware/logger');

// Solicitar exame
const solicitarExame = async (req, res) => {
  try {
    const { paciente_id, tipo_exame, observacoes } = req.body;

    if (!paciente_id || !tipo_exame) {
      return res.status(400).json({ erro: 'paciente_id e tipo_exame são obrigatórios' });
    }

    // Obter profissional_id
    const [profissional] = await db.query(
      'SELECT id FROM profissionais_saude WHERE usuario_id = ?',
      [req.usuario.id]
    );

    const profissional_id = profissional.length > 0 ? profissional[0].id : null;

    // Inserir exame
    const [resultado] = await db.query(
      `INSERT INTO exames (paciente_id, profissional_solicitante_id, tipo_exame, data_solicitacao, observacoes, status)
       VALUES (?, ?, ?, NOW(), ?, 'solicitado')`,
      [paciente_id, profissional_id, tipo_exame, observacoes]
    );

    await registrarLog(req.usuario.id, 'solicitacao_exame', 'exames', resultado.insertId, null, { paciente_id, tipo_exame }, req);

    res.status(201).json({
      id: resultado.insertId,
      tipo_exame,
      status: 'solicitado',
      data_solicitacao: new Date().toISOString(),
      mensagem: 'Exame solicitado com sucesso'
    });

  } catch (erro) {
    console.error('Erro ao solicitar exame:', erro);
    res.status(500).json({ erro: 'Erro ao solicitar exame' });
  }
};

// Listar exames de um paciente
const listarExamesPaciente = async (req, res) => {
  try {
    const { paciente_id } = req.params;

    const [paciente] = await db.query('SELECT id, nome FROM pacientes WHERE id = ?', [paciente_id]);
    
    if (paciente.length === 0) {
      return res.status(404).json({ erro: 'Paciente não encontrado' });
    }

    const [exames] = await db.query(
      `SELECT id, tipo_exame, data_solicitacao, data_realizacao, status,
              (resultado IS NOT NULL) as resultado_disponivel
       FROM exames
       WHERE paciente_id = ?
       ORDER BY data_solicitacao DESC`,
      [paciente_id]
    );

    res.json({
      paciente: paciente[0],
      exames
    });

  } catch (erro) {
    console.error('Erro ao listar exames:', erro);
    res.status(500).json({ erro: 'Erro ao listar exames' });
  }
};

// Obter exame por ID
const obterExame = async (req, res) => {
  try {
    const { id } = req.params;

    const [exames] = await db.query(
      `SELECT e.*, p.id as paciente_id, p.nome as paciente_nome,
              prof.nome as profissional_solicitante
       FROM exames e
       JOIN pacientes p ON e.paciente_id = p.id
       LEFT JOIN profissionais_saude prof ON e.profissional_solicitante_id = prof.id
       WHERE e.id = ?`,
      [id]
    );

    if (exames.length === 0) {
      return res.status(404).json({ erro: 'Exame não encontrado' });
    }

    const exame = exames[0];

    await registrarLog(req.usuario.id, 'consulta_exame', 'exames', id, null, null, req);

    res.json({
      id: exame.id,
      paciente: { id: exame.paciente_id, nome: exame.paciente_nome },
      profissional_solicitante: exame.profissional_solicitante,
      tipo_exame: exame.tipo_exame,
      data_solicitacao: exame.data_solicitacao,
      data_realizacao: exame.data_realizacao,
      status: exame.status,
      resultado: exame.resultado,
      arquivo_resultado: exame.arquivo_resultado,
      observacoes: exame.observacoes
    });

  } catch (erro) {
    console.error('Erro ao obter exame:', erro);
    res.status(500).json({ erro: 'Erro ao buscar exame' });
  }
};

module.exports = {
  solicitarExame,
  listarExamesPaciente,
  obterExame
};
