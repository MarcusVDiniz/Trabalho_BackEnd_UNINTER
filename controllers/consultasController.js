// Controller de Consultas
const db = require('../config/database');
const { registrarLog } = require('../middleware/logger');

// Agendar consulta
const agendarConsulta = async (req, res) => {
  try {
    const { paciente_id, profissional_id, unidade_id, data_hora, tipo, motivo_consulta } = req.body;

    if (!paciente_id || !profissional_id || !data_hora || !tipo) {
      return res.status(400).json({ erro: 'Campos obrigatórios faltando' });
    }

    // Verificar se horário está disponível
    const [conflito] = await db.query(
      `SELECT id FROM consultas 
       WHERE profissional_id = ? AND data_hora = ? AND status IN ('agendada', 'confirmada')`,
      [profissional_id, data_hora]
    );

    if (conflito.length > 0) {
      return res.status(400).json({ erro: 'Horário já ocupado' });
    }

    // Inserir consulta
    const [resultado] = await db.query(
      `INSERT INTO consultas (paciente_id, profissional_id, unidade_id, data_hora, tipo, motivo_consulta, status)
       VALUES (?, ?, ?, ?, ?, ?, 'agendada')`,
      [paciente_id, profissional_id, unidade_id, data_hora, tipo, motivo_consulta]
    );

    // Buscar dados para resposta
    const [consulta] = await db.query(
      `SELECT c.*, p.nome as paciente_nome, prof.nome as profissional_nome
       FROM consultas c
       JOIN pacientes p ON c.paciente_id = p.id
       JOIN profissionais_saude prof ON c.profissional_id = prof.id
       WHERE c.id = ?`,
      [resultado.insertId]
    );

    await registrarLog(req.usuario.id, 'agendamento_consulta', 'consultas', resultado.insertId, null, { paciente_id, profissional_id }, req);

    res.status(201).json({
      id: resultado.insertId,
      paciente: consulta[0].paciente_nome,
      profissional: consulta[0].profissional_nome,
      data_hora,
      tipo,
      status: 'agendada',
      mensagem: 'Consulta agendada com sucesso. Confirmação enviada por e-mail.'
    });

  } catch (erro) {
    console.error('Erro ao agendar consulta:', erro);
    res.status(500).json({ erro: 'Erro ao agendar consulta' });
  }
};

// Listar consultas
const listarConsultas = async (req, res) => {
  try {
    const { paciente_id, profissional_id, data_inicio, data_fim, status } = req.query;
    
    let query = `
      SELECT c.id, c.data_hora, c.tipo, c.status,
             p.id as paciente_id, p.nome as paciente_nome,
             prof.id as profissional_id, prof.nome as profissional_nome,
             e.nome as especialidade,
             u.nome as unidade
      FROM consultas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN profissionais_saude prof ON c.profissional_id = prof.id
      LEFT JOIN especialidades e ON prof.especialidade_id = e.id
      LEFT JOIN unidades u ON c.unidade_id = u.id
      WHERE 1=1
    `;
    
    const params = [];
    
    if (paciente_id) {
      query += ' AND c.paciente_id = ?';
      params.push(paciente_id);
    }
    
    if (profissional_id) {
      query += ' AND c.profissional_id = ?';
      params.push(profissional_id);
    }
    
    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    }
    
    if (data_inicio && data_fim) {
      query += ' AND c.data_hora BETWEEN ? AND ?';
      params.push(data_inicio, data_fim);
    }
    
    query += ' ORDER BY c.data_hora DESC';
    
    const [consultas] = await db.query(query, params);
    
    const resultado = consultas.map(c => ({
      id: c.id,
      paciente: { id: c.paciente_id, nome: c.paciente_nome },
      profissional: { id: c.profissional_id, nome: c.profissional_nome, especialidade: c.especialidade },
      data_hora: c.data_hora,
      tipo: c.tipo,
      status: c.status,
      unidade: c.unidade
    }));

    res.json({ consultas: resultado });

  } catch (erro) {
    console.error('Erro ao listar consultas:', erro);
    res.status(500).json({ erro: 'Erro ao listar consultas' });
  }
};

// Obter consulta por ID
const obterConsulta = async (req, res) => {
  try {
    const { id } = req.params;

    const [consultas] = await db.query(
      `SELECT c.*, 
              p.id as paciente_id, p.nome as paciente_nome, p.cpf as paciente_cpf,
              prof.id as profissional_id, prof.nome as profissional_nome,
              e.nome as especialidade,
              u.id as unidade_id, u.nome as unidade_nome, u.endereco as unidade_endereco
       FROM consultas c
       JOIN pacientes p ON c.paciente_id = p.id
       JOIN profissionais_saude prof ON c.profissional_id = prof.id
       LEFT JOIN especialidades e ON prof.especialidade_id = e.id
       LEFT JOIN unidades u ON c.unidade_id = u.id
       WHERE c.id = ?`,
      [id]
    );

    if (consultas.length === 0) {
      return res.status(404).json({ erro: 'Consulta não encontrada' });
    }

    const c = consultas[0];
    
    const resposta = {
      id: c.id,
      paciente: { id: c.paciente_id, nome: c.paciente_nome, cpf: c.paciente_cpf },
      profissional: { id: c.profissional_id, nome: c.profissional_nome, especialidade: c.especialidade },
      data_hora: c.data_hora,
      tipo: c.tipo,
      status: c.status,
      motivo_consulta: c.motivo_consulta,
      unidade: c.unidade_id ? { id: c.unidade_id, nome: c.unidade_nome, endereco: c.unidade_endereco } : null,
      criado_em: c.criado_em
    };

    res.json(resposta);

  } catch (erro) {
    console.error('Erro ao obter consulta:', erro);
    res.status(500).json({ erro: 'Erro ao buscar consulta' });
  }
};

// Cancelar consulta
const cancelarConsulta = async (req, res) => {
  try {
    const { id } = req.params;
    const { motivo_cancelamento } = req.body;

    const [consultas] = await db.query(
      'SELECT * FROM consultas WHERE id = ?',
      [id]
    );

    if (consultas.length === 0) {
      return res.status(404).json({ erro: 'Consulta não encontrada' });
    }

    await db.query(
      `UPDATE consultas SET status = 'cancelada', cancelado_em = NOW(), cancelado_por = ?, observacoes = ?
       WHERE id = ?`,
      [req.usuario.id, motivo_cancelamento, id]
    );

    await registrarLog(req.usuario.id, 'cancelamento_consulta', 'consultas', id, consultas[0], { status: 'cancelada' }, req);

    res.json({
      id: parseInt(id),
      status: 'cancelada',
      mensagem: 'Consulta cancelada com sucesso'
    });

  } catch (erro) {
    console.error('Erro ao cancelar consulta:', erro);
    res.status(500).json({ erro: 'Erro ao cancelar consulta' });
  }
};

// Confirmar consulta
const confirmarConsulta = async (req, res) => {
  try {
    const { id } = req.params;

    const [consultas] = await db.query(
      'SELECT * FROM consultas WHERE id = ?',
      [id]
    );

    if (consultas.length === 0) {
      return res.status(404).json({ erro: 'Consulta não encontrada' });
    }

    await db.query(
      "UPDATE consultas SET status = 'confirmada' WHERE id = ?",
      [id]
    );

    res.json({
      id: parseInt(id),
      status: 'confirmada',
      mensagem: 'Consulta confirmada'
    });

  } catch (erro) {
    console.error('Erro ao confirmar consulta:', erro);
    res.status(500).json({ erro: 'Erro ao confirmar consulta' });
  }
};

module.exports = {
  agendarConsulta,
  listarConsultas,
  obterConsulta,
  cancelarConsulta,
  confirmarConsulta
};
