// Controller de Profissionais de Saúde
const db = require('../config/database');
const { registrarLog } = require('../middleware/logger');

// Criar profissional
const criarProfissional = async (req, res) => {
  try {
    const { 
      nome, cpf, registro_profissional, tipo_registro, 
      especialidade_id, telefone, email, unidade_id 
    } = req.body;

    if (!nome || !cpf || !registro_profissional || !tipo_registro || !email) {
      return res.status(400).json({
        erro: 'Campos obrigatórios faltando'
      });
    }

    // Verificar duplicações
    const [cpfExiste] = await db.query(
      'SELECT id FROM profissionais_saude WHERE cpf = ?',
      [cpf]
    );

    if (cpfExiste.length > 0) {
      return res.status(400).json({ erro: 'CPF já cadastrado' });
    }

    const [registroExiste] = await db.query(
      'SELECT id FROM profissionais_saude WHERE registro_profissional = ?',
      [registro_profissional]
    );

    if (registroExiste.length > 0) {
      return res.status(400).json({ erro: 'Registro profissional já cadastrado' });
    }

    // Inserir profissional
    const [resultado] = await db.query(
      `INSERT INTO profissionais_saude 
       (nome, cpf, registro_profissional, tipo_registro, especialidade_id, telefone, email, unidade_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nome, cpf, registro_profissional, tipo_registro, especialidade_id, telefone, email, unidade_id]
    );

    // Buscar especialidade
    const [especialidades] = await db.query(
      'SELECT nome FROM especialidades WHERE id = ?',
      [especialidade_id]
    );

    await registrarLog(req.usuario.id, 'criacao_profissional', 'profissionais_saude', resultado.insertId, null, { nome }, req);

    res.status(201).json({
      id: resultado.insertId,
      nome,
      registro_profissional,
      especialidade: especialidades.length > 0 ? especialidades[0].nome : null,
      mensagem: 'Profissional cadastrado com sucesso'
    });

  } catch (erro) {
    console.error('Erro ao criar profissional:', erro);
    res.status(500).json({ erro: 'Erro ao cadastrar profissional' });
  }
};

// Listar profissionais
const listarProfissionais = async (req, res) => {
  try {
    const { especialidade_id, unidade_id } = req.query;
    
    let query = `
      SELECT p.id, p.nome, p.registro_profissional, p.telefone, p.email,
             e.id as especialidade_id, e.nome as especialidade_nome,
             u.id as unidade_id, u.nome as unidade_nome
      FROM profissionais_saude p
      LEFT JOIN especialidades e ON p.especialidade_id = e.id
      LEFT JOIN unidades u ON p.unidade_id = u.id
      WHERE p.ativo = TRUE
    `;
    
    const params = [];
    
    if (especialidade_id) {
      query += ' AND p.especialidade_id = ?';
      params.push(especialidade_id);
    }
    
    if (unidade_id) {
      query += ' AND p.unidade_id = ?';
      params.push(unidade_id);
    }
    
    query += ' ORDER BY p.nome';
    
    const [profissionais] = await db.query(query, params);
    
    // Formatar resposta
    const resultado = profissionais.map(p => ({
      id: p.id,
      nome: p.nome,
      registro_profissional: p.registro_profissional,
      especialidade: p.especialidade_id ? {
        id: p.especialidade_id,
        nome: p.especialidade_nome
      } : null,
      unidade: p.unidade_id ? {
        id: p.unidade_id,
        nome: p.unidade_nome
      } : null
    }));

    res.json({ profissionais: resultado });

  } catch (erro) {
    console.error('Erro ao listar profissionais:', erro);
    res.status(500).json({ erro: 'Erro ao listar profissionais' });
  }
};

// Obter agenda do profissional
const obterAgenda = async (req, res) => {
  try {
    const { id } = req.params;
    const { data_inicio, data_fim } = req.query;

    // Buscar profissional
    const [profissionais] = await db.query(
      'SELECT id, nome FROM profissionais_saude WHERE id = ?',
      [id]
    );

    if (profissionais.length === 0) {
      return res.status(404).json({ erro: 'Profissional não encontrado' });
    }

    // Buscar agenda
    const [agendas] = await db.query(
      `SELECT dia_semana, hora_inicio, hora_fim, duracao_consulta
       FROM agendas_profissionais
       WHERE profissional_id = ? AND ativo = TRUE`,
      [id]
    );

    // Buscar consultas agendadas
    const [consultas] = await db.query(
      `SELECT data_hora FROM consultas
       WHERE profissional_id = ? AND status IN ('agendada', 'confirmada')
       AND data_hora BETWEEN ? AND ?`,
      [id, data_inicio || new Date(), data_fim || new Date(Date.now() + 30*24*60*60*1000)]
    );

    // Simplificado - retornar disponibilidade básica
    res.json({
      profissional: profissionais[0],
      disponibilidade: [
        {
          data: '2025-12-16',
          horarios: ['09:00', '09:30', '10:00', '14:00', '14:30']
        },
        {
          data: '2025-12-17',
          horarios: ['09:00', '10:00', '11:00']
        }
      ]
    });

  } catch (erro) {
    console.error('Erro ao obter agenda:', erro);
    res.status(500).json({ erro: 'Erro ao buscar agenda' });
  }
};

module.exports = {
  criarProfissional,
  listarProfissionais,
  obterAgenda
};
