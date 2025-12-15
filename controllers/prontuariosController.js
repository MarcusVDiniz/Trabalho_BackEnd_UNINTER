// Controller de Prontuários
const db = require('../config/database');
const { registrarLog } = require('../middleware/logger');

// Criar prontuário
const criarProntuario = async (req, res) => {
  try {
    const { consulta_id, paciente_id, anamnese, exame_fisico, hipotese_diagnostica, conduta, observacoes } = req.body;

    if (!consulta_id || !paciente_id) {
      return res.status(400).json({ erro: 'consulta_id e paciente_id são obrigatórios' });
    }

    // Obter profissional_id do usuário logado
    const [profissional] = await db.query(
      'SELECT id FROM profissionais_saude WHERE usuario_id = ?',
      [req.usuario.id]
    );

    if (profissional.length === 0) {
      return res.status(403).json({ erro: 'Apenas profissionais podem criar prontuários' });
    }

    const profissional_id = profissional[0].id;

    // Inserir prontuário
    const [resultado] = await db.query(
      `INSERT INTO prontuarios 
       (consulta_id, paciente_id, profissional_id, data_atendimento, anamnese, exame_fisico, 
        hipotese_diagnostica, conduta, observacoes)
       VALUES (?, ?, ?, NOW(), ?, ?, ?, ?, ?)`,
      [consulta_id, paciente_id, profissional_id, anamnese, exame_fisico, hipotese_diagnostica, conduta, observacoes]
    );

    // Atualizar status da consulta
    await db.query(
      "UPDATE consultas SET status = 'realizada' WHERE id = ?",
      [consulta_id]
    );

    await registrarLog(req.usuario.id, 'criacao_prontuario', 'prontuarios', resultado.insertId, null, { paciente_id }, req);

    res.status(201).json({
      id: resultado.insertId,
      consulta_id,
      mensagem: 'Prontuário criado com sucesso'
    });

  } catch (erro) {
    console.error('Erro ao criar prontuário:', erro);
    res.status(500).json({ erro: 'Erro ao criar prontuário' });
  }
};

// Listar prontuários de um paciente
const listarProntuariosPaciente = async (req, res) => {
  try {
    const { paciente_id } = req.params;

    const [prontuarios] = await db.query(
      `SELECT p.id, p.data_atendimento, p.hipotese_diagnostica,
              prof.nome as profissional, e.nome as especialidade
       FROM prontuarios p
       JOIN profissionais_saude prof ON p.profissional_id = prof.id
       LEFT JOIN especialidades e ON prof.especialidade_id = e.id
       WHERE p.paciente_id = ?
       ORDER BY p.data_atendimento DESC`,
      [paciente_id]
    );

    const [paciente] = await db.query(
      'SELECT id, nome FROM pacientes WHERE id = ?',
      [paciente_id]
    );

    if (paciente.length === 0) {
      return res.status(404).json({ erro: 'Paciente não encontrado' });
    }

    await registrarLog(req.usuario.id, 'consulta_historico_prontuarios', 'prontuarios', null, null, { paciente_id }, req);

    res.json({
      paciente: paciente[0],
      total_prontuarios: prontuarios.length,
      prontuarios
    });

  } catch (erro) {
    console.error('Erro ao listar prontuários:', erro);
    res.status(500).json({ erro: 'Erro ao listar prontuários' });
  }
};

// Obter prontuário completo
const obterProntuario = async (req, res) => {
  try {
    const { id } = req.params;

    const [prontuarios] = await db.query(
      `SELECT p.*, 
              pac.id as paciente_id, pac.nome as paciente_nome,
              prof.id as profissional_id, prof.nome as profissional_nome, prof.registro_profissional
       FROM prontuarios p
       JOIN pacientes pac ON p.paciente_id = pac.id
       JOIN profissionais_saude prof ON p.profissional_id = prof.id
       WHERE p.id = ?`,
      [id]
    );

    if (prontuarios.length === 0) {
      return res.status(404).json({ erro: 'Prontuário não encontrado' });
    }

    const pront = prontuarios[0];

    // Buscar prescrições associadas
    const [prescricoes] = await db.query(
      'SELECT id, medicamentos, posologia FROM prescricoes WHERE prontuario_id = ?',
      [id]
    );

    await registrarLog(req.usuario.id, 'consulta_prontuario', 'prontuarios', id, null, null, req);

    res.json({
      id: pront.id,
      consulta_id: pront.consulta_id,
      paciente: { id: pront.paciente_id, nome: pront.paciente_nome },
      profissional: { id: pront.profissional_id, nome: pront.profissional_nome, registro: pront.registro_profissional },
      data_atendimento: pront.data_atendimento,
      anamnese: pront.anamnese,
      exame_fisico: pront.exame_fisico,
      hipotese_diagnostica: pront.hipotese_diagnostica,
      conduta: pront.conduta,
      observacoes: pront.observacoes,
      prescricoes
    });

  } catch (erro) {
    console.error('Erro ao obter prontuário:', erro);
    res.status(500).json({ erro: 'Erro ao buscar prontuário' });
  }
};

module.exports = {
  criarProntuario,
  listarProntuariosPaciente,
  obterProntuario
};
