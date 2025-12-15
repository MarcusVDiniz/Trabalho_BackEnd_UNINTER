// Controller de Prescrições
const db = require('../config/database');
const { registrarLog } = require('../middleware/logger');
const crypto = require('crypto');

// Criar prescrição
const criarPrescricao = async (req, res) => {
  try {
    const { prontuario_id, paciente_id, medicamentos, tipo_receita, validade } = req.body;

    if (!paciente_id || !medicamentos || !tipo_receita) {
      return res.status(400).json({ erro: 'Campos obrigatórios faltando' });
    }

    // Obter profissional_id
    const [profissional] = await db.query(
      'SELECT id FROM profissionais_saude WHERE usuario_id = ?',
      [req.usuario.id]
    );

    if (profissional.length === 0) {
      return res.status(403).json({ erro: 'Apenas profissionais podem criar prescrições' });
    }

    const profissional_id = profissional[0].id;

    // Gerar assinatura digital simples
    const assinatura = crypto.createHash('sha256').update(`${profissional_id}_${Date.now()}`).digest('hex');

    // Preparar medicamentos e posologia
    const medicamentosStr = typeof medicamentos === 'object' ? JSON.stringify(medicamentos) : medicamentos;
    let posologia = 'Conforme prescrição médica';
    
    if (typeof medicamentos === 'object' && Array.isArray(medicamentos)) {
      posologia = medicamentos.map(m => `${m.nome}: ${m.posologia}`).join('; ');
    }

    // Inserir prescrição
    const [resultado] = await db.query(
      `INSERT INTO prescricoes 
       (prontuario_id, paciente_id, profissional_id, data_prescricao, medicamentos, posologia, 
        validade, tipo_receita, assinatura_digital)
       VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, ?)`,
      [prontuario_id, paciente_id, profissional_id, medicamentosStr, posologia, validade, tipo_receita, assinatura]
    );

    await registrarLog(req.usuario.id, 'criacao_prescricao', 'prescricoes', resultado.insertId, null, { paciente_id }, req);

    res.status(201).json({
      id: resultado.insertId,
      data_prescricao: new Date().toISOString(),
      validade,
      tipo_receita,
      assinatura_digital: assinatura,
      mensagem: 'Prescrição criada com sucesso'
    });

  } catch (erro) {
    console.error('Erro ao criar prescrição:', erro);
    res.status(500).json({ erro: 'Erro ao criar prescrição' });
  }
};

// Listar prescrições de um paciente
const listarPrescricoesPaciente = async (req, res) => {
  try {
    const { paciente_id } = req.params;

    const [paciente] = await db.query('SELECT id, nome FROM pacientes WHERE id = ?', [paciente_id]);
    
    if (paciente.length === 0) {
      return res.status(404).json({ erro: 'Paciente não encontrado' });
    }

    const [prescricoes] = await db.query(
      `SELECT p.id, p.data_prescricao, p.medicamentos, p.tipo_receita, p.validade,
              prof.nome as profissional
       FROM prescricoes p
       JOIN profissionais_saude prof ON p.profissional_id = prof.id
       WHERE p.paciente_id = ?
       ORDER BY p.data_prescricao DESC`,
      [paciente_id]
    );

    res.json({
      paciente: paciente[0],
      prescricoes
    });

  } catch (erro) {
    console.error('Erro ao listar prescrições:', erro);
    res.status(500).json({ erro: 'Erro ao listar prescrições' });
  }
};

module.exports = {
  criarPrescricao,
  listarPrescricoesPaciente
};
