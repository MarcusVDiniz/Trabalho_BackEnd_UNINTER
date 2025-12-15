// Controller de Pacientes
const db = require('../config/database');
const { registrarLog } = require('../middleware/logger');

// Criar novo paciente
const criarPaciente = async (req, res) => {
  try {
    const { 
      nome, cpf, data_nascimento, telefone, email, 
      endereco, tipo_sanguineo, alergias, 
      doencas_preexistentes, medicamentos_uso_continuo, convenio_id 
    } = req.body;

    // Validações
    if (!nome || !cpf || !data_nascimento || !telefone || !email) {
      return res.status(400).json({
        erro: 'Campos obrigatórios: nome, cpf, data_nascimento, telefone, email'
      });
    }

    // Verificar se CPF já existe
    const [cpfExiste] = await db.query(
      'SELECT id FROM pacientes WHERE cpf = ?',
      [cpf]
    );

    if (cpfExiste.length > 0) {
      return res.status(400).json({
        erro: 'CPF já cadastrado'
      });
    }

    // Verificar se email já existe
    const [emailExiste] = await db.query(
      'SELECT id FROM pacientes WHERE email = ?',
      [email]
    );

    if (emailExiste.length > 0) {
      return res.status(400).json({
        erro: 'E-mail já cadastrado'
      });
    }

    // Converter endereço para string se for objeto
    const enderecoStr = typeof endereco === 'object' ? JSON.stringify(endereco) : endereco;

    // Inserir paciente
    const [resultado] = await db.query(
      `INSERT INTO pacientes 
       (nome, cpf, data_nascimento, telefone, email, endereco, tipo_sanguineo, 
        alergias, doencas_preexistentes, medicamentos_uso_continuo, convenio_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nome, cpf, data_nascimento, telefone, email, enderecoStr, tipo_sanguineo,
        alergias, doencas_preexistentes, medicamentos_uso_continuo, convenio_id
      ]
    );

    // Registrar log
    await registrarLog(req.usuario.id, 'criacao_paciente', 'pacientes', resultado.insertId, null, { nome, cpf }, req);

    res.status(201).json({
      id: resultado.insertId,
      nome,
      cpf,
      email,
      mensagem: 'Paciente cadastrado com sucesso'
    });

  } catch (erro) {
    console.error('Erro ao criar paciente:', erro);
    res.status(500).json({
      erro: 'Erro ao cadastrar paciente'
    });
  }
};

// Listar todos os pacientes
const listarPacientes = async (req, res) => {
  try {
    const { page = 1, limit = 10, busca = '' } = req.query;
    
    const offset = (page - 1) * limit;

    // Query base
    let query = `
      SELECT p.id, p.nome, p.cpf, p.email, p.telefone, p.data_nascimento,
             c.nome as convenio
      FROM pacientes p
      LEFT JOIN convenios c ON p.convenio_id = c.id
      WHERE 1=1
    `;
    
    let params = [];
    
    // Adicionar busca se fornecida
    if (busca) {
      query += ' AND (p.nome LIKE ? OR p.cpf LIKE ?)';
      params.push(`%${busca}%`, `%${busca}%`);
    }
    
    // Buscar total de registros
    const [totalResult] = await db.query(
      `SELECT COUNT(*) as total FROM pacientes p WHERE 1=1 ${
        busca ? 'AND (p.nome LIKE ? OR p.cpf LIKE ?)' : ''
      }`,
      params
    );
    
    const total = totalResult[0].total;
    
    // Adicionar paginação
    query += ' ORDER BY p.nome LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    // Buscar pacientes
    const [pacientes] = await db.query(query, params);

    res.json({
      total,
      pagina_atual: parseInt(page),
      total_paginas: Math.ceil(total / limit),
      pacientes
    });

  } catch (erro) {
    console.error('Erro ao listar pacientes:', erro);
    res.status(500).json({
      erro: 'Erro ao listar pacientes'
    });
  }
};

// Obter paciente por ID
const obterPaciente = async (req, res) => {
  try {
    const { id } = req.params;

    const [pacientes] = await db.query(
      `SELECT p.*, c.nome as convenio_nome, c.id as convenio_id
       FROM pacientes p
       LEFT JOIN convenios c ON p.convenio_id = c.id
       WHERE p.id = ?`,
      [id]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({
        erro: 'Paciente não encontrado'
      });
    }

    const paciente = pacientes[0];
    
    // Tentar parsear endereço se for JSON
    try {
      if (paciente.endereco) {
        paciente.endereco = JSON.parse(paciente.endereco);
      }
    } catch (e) {
      // Manter como string se não for JSON
    }

    // Formatar resposta
    const resposta = {
      id: paciente.id,
      nome: paciente.nome,
      cpf: paciente.cpf,
      email: paciente.email,
      telefone: paciente.telefone,
      data_nascimento: paciente.data_nascimento,
      endereco: paciente.endereco,
      tipo_sanguineo: paciente.tipo_sanguineo,
      alergias: paciente.alergias,
      doencas_preexistentes: paciente.doencas_preexistentes,
      medicamentos_uso_continuo: paciente.medicamentos_uso_continuo,
      convenio: paciente.convenio_id ? {
        id: paciente.convenio_id,
        nome: paciente.convenio_nome
      } : null,
      criado_em: paciente.criado_em
    };

    // Registrar log de acesso
    await registrarLog(req.usuario.id, 'consulta_paciente', 'pacientes', id, null, null, req);

    res.json(resposta);

  } catch (erro) {
    console.error('Erro ao obter paciente:', erro);
    res.status(500).json({
      erro: 'Erro ao buscar paciente'
    });
  }
};

// Atualizar paciente
const atualizarPaciente = async (req, res) => {
  try {
    const { id } = req.params;
    const campos = req.body;

    // Buscar dados anteriores
    const [pacientesAntigos] = await db.query(
      'SELECT * FROM pacientes WHERE id = ?',
      [id]
    );

    if (pacientesAntigos.length === 0) {
      return res.status(404).json({
        erro: 'Paciente não encontrado'
      });
    }

    const pacienteAntigo = pacientesAntigos[0];

    // Construir query de atualização dinâmica
    const camposPermitidos = [
      'telefone', 'email', 'endereco', 'tipo_sanguineo',
      'alergias', 'doencas_preexistentes', 'medicamentos_uso_continuo', 'convenio_id'
    ];

    const updates = [];
    const valores = [];

    for (const campo of camposPermitidos) {
      if (campos[campo] !== undefined) {
        updates.push(`${campo} = ?`);
        
        // Converter endereço para string se for objeto
        if (campo === 'endereco' && typeof campos[campo] === 'object') {
          valores.push(JSON.stringify(campos[campo]));
        } else {
          valores.push(campos[campo]);
        }
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        erro: 'Nenhum campo válido para atualizar'
      });
    }

    valores.push(id);

    await db.query(
      `UPDATE pacientes SET ${updates.join(', ')} WHERE id = ?`,
      valores
    );

    // Registrar log
    await registrarLog(
      req.usuario.id, 
      'atualizacao_paciente', 
      'pacientes', 
      id, 
      pacienteAntigo, 
      campos, 
      req
    );

    res.json({
      id: parseInt(id),
      mensagem: 'Paciente atualizado com sucesso',
      atualizado_em: new Date().toISOString()
    });

  } catch (erro) {
    console.error('Erro ao atualizar paciente:', erro);
    res.status(500).json({
      erro: 'Erro ao atualizar paciente'
    });
  }
};

// Excluir paciente (soft delete - LGPD)
const excluirPaciente = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar paciente
    const [pacientes] = await db.query(
      'SELECT * FROM pacientes WHERE id = ?',
      [id]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({
        erro: 'Paciente não encontrado'
      });
    }

    const paciente = pacientes[0];

    // Anonimizar dados (LGPD)
    await db.query(
      `UPDATE pacientes 
       SET nome = 'ANONIMIZADO', 
           cpf = CONCAT('ANON_', id),
           email = CONCAT('anonimo_', id, '@anonimizado.com'),
           telefone = 'ANONIMIZADO',
           endereco = NULL,
           alergias = NULL,
           doencas_preexistentes = NULL,
           medicamentos_uso_continuo = NULL
       WHERE id = ?`,
      [id]
    );

    // Desativar usuário relacionado se existir
    if (paciente.usuario_id) {
      await db.query(
        'UPDATE usuarios SET ativo = FALSE WHERE id = ?',
        [paciente.usuario_id]
      );
    }

    // Registrar log
    await registrarLog(
      req.usuario.id, 
      'exclusao_paciente', 
      'pacientes', 
      id, 
      paciente, 
      null, 
      req
    );

    res.json({
      mensagem: 'Paciente excluído com sucesso. Dados anonimizados conforme LGPD'
    });

  } catch (erro) {
    console.error('Erro ao excluir paciente:', erro);
    res.status(500).json({
      erro: 'Erro ao excluir paciente'
    });
  }
};

module.exports = {
  criarPaciente,
  listarPacientes,
  obterPaciente,
  atualizarPaciente,
  excluirPaciente
};
