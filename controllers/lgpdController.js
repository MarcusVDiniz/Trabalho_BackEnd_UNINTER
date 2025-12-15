// Controller de LGPD
const db = require('../config/database');
const { registrarLog } = require('../middleware/logger');

// Obter meus dados (direito de acesso)
const meusDados = async (req, res) => {
  try {
    // Buscar dados do paciente
    const [pacientes] = await db.query(
      'SELECT * FROM pacientes WHERE usuario_id = ?',
      [req.usuario.id]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({ erro: 'Paciente não encontrado' });
    }

    const paciente = pacientes[0];

    // Tentar parsear endereço
    try {
      if (paciente.endereco) {
        paciente.endereco = JSON.parse(paciente.endereco);
      }
    } catch (e) {}

    // Buscar estatísticas
    const [consultas] = await db.query(
      'SELECT COUNT(*) as total FROM consultas WHERE paciente_id = ?',
      [paciente.id]
    );

    const [prontuarios] = await db.query(
      'SELECT COUNT(*) as total FROM prontuarios WHERE paciente_id = ?',
      [paciente.id]
    );

    // Buscar histórico de acessos (logs)
    const [acessos] = await db.query(
      `SELECT l.acao, l.criado_em, u.email as usuario
       FROM logs_auditoria l
       LEFT JOIN usuarios u ON l.usuario_id = u.id
       WHERE l.tabela_afetada IN ('pacientes', 'prontuarios', 'consultas')
       AND l.registro_id = ?
       ORDER BY l.criado_em DESC
       LIMIT 20`,
      [paciente.id]
    );

    await registrarLog(req.usuario.id, 'acesso_meus_dados_lgpd', 'pacientes', paciente.id, null, null, req);

    res.json({
      dados_pessoais: {
        nome: paciente.nome,
        cpf: paciente.cpf,
        email: paciente.email,
        telefone: paciente.telefone,
        endereco: paciente.endereco,
        data_nascimento: paciente.data_nascimento
      },
      dados_clinicos: {
        tipo_sanguineo: paciente.tipo_sanguineo,
        alergias: paciente.alergias,
        doencas_preexistentes: paciente.doencas_preexistentes,
        medicamentos_uso_continuo: paciente.medicamentos_uso_continuo,
        total_consultas: consultas[0].total,
        total_prontuarios: prontuarios[0].total
      },
      historico_acessos: acessos.map(a => ({
        data: a.criado_em,
        acao: a.acao,
        usuario: a.usuario
      }))
    });

  } catch (erro) {
    console.error('Erro ao obter dados:', erro);
    res.status(500).json({ erro: 'Erro ao buscar dados' });
  }
};

// Excluir dados (direito ao esquecimento)
const excluirDados = async (req, res) => {
  try {
    const { confirmacao, motivo } = req.body;

    if (confirmacao !== 'CONFIRMO A EXCLUSÃO DOS MEUS DADOS') {
      return res.status(400).json({
        erro: 'Confirmação inválida. Por favor, digite exatamente: CONFIRMO A EXCLUSÃO DOS MEUS DADOS'
      });
    }

    // Buscar paciente
    const [pacientes] = await db.query(
      'SELECT * FROM pacientes WHERE usuario_id = ?',
      [req.usuario.id]
    );

    if (pacientes.length === 0) {
      return res.status(404).json({ erro: 'Paciente não encontrado' });
    }

    const paciente = pacientes[0];

    // Registrar log antes da exclusão
    await registrarLog(
      req.usuario.id, 
      'solicitacao_exclusao_lgpd', 
      'pacientes', 
      paciente.id, 
      paciente, 
      { motivo }, 
      req
    );

    // Anonimizar dados do paciente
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
      [paciente.id]
    );

    // Desativar usuário
    await db.query(
      'UPDATE usuarios SET ativo = FALSE, email = CONCAT("anonimo_", id, "@anonimizado.com") WHERE id = ?',
      [req.usuario.id]
    );

    res.json({
      mensagem: 'Solicitação de exclusão registrada. Seus dados serão anonimizados em até 48 horas, conforme LGPD. Dados clínicos obrigatórios por lei serão mantidos anonimizados.'
    });

  } catch (erro) {
    console.error('Erro ao excluir dados:', erro);
    res.status(500).json({ erro: 'Erro ao processar solicitação de exclusão' });
  }
};

module.exports = {
  meusDados,
  excluirDados
};
