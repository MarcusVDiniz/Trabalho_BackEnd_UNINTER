// Controller de Autenticação
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { registrarLog } = require('../middleware/logger');

// Cadastro de novo usuário (Sign-up)
const signup = async (req, res) => {
  try {
    const { nome, cpf, email, senha, telefone, data_nascimento } = req.body;

    // Validações básicas
    if (!nome || !cpf || !email || !senha || !telefone || !data_nascimento) {
      return res.status(400).json({
        erro: 'Todos os campos são obrigatórios'
      });
    }

    // Validar CPF (verificar se já existe)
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
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if (emailExiste.length > 0) {
      return res.status(400).json({
        erro: 'E-mail já cadastrado'
      });
    }

    // Validar senha forte
    if (senha.length < 8) {
      return res.status(400).json({
        erro: 'Senha deve ter no mínimo 8 caracteres'
      });
    }

    // Criar hash da senha
    const senha_hash = await bcrypt.hash(senha, 10);

    // Inserir usuário
    const [resultadoUsuario] = await db.query(
      'INSERT INTO usuarios (email, senha_hash, perfil) VALUES (?, ?, ?)',
      [email, senha_hash, 'paciente']
    );

    const usuario_id = resultadoUsuario.insertId;

    // Inserir paciente
    const [resultadoPaciente] = await db.query(
      'INSERT INTO pacientes (nome, cpf, data_nascimento, telefone, email, usuario_id) VALUES (?, ?, ?, ?, ?, ?)',
      [nome, cpf, data_nascimento, telefone, email, usuario_id]
    );

    // Registrar log
    await registrarLog(usuario_id, 'cadastro_usuario', 'usuarios', usuario_id, null, { email }, req);

    res.status(201).json({
      id: usuario_id,
      nome,
      email,
      perfil: 'paciente',
      mensagem: 'Usuário cadastrado com sucesso'
    });

  } catch (erro) {
    console.error('Erro no cadastro:', erro);
    res.status(500).json({
      erro: 'Erro ao cadastrar usuário'
    });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    // Validações
    if (!email || !senha) {
      return res.status(400).json({
        erro: 'E-mail e senha são obrigatórios'
      });
    }

    // Buscar usuário
    const [usuarios] = await db.query(
      'SELECT * FROM usuarios WHERE email = ?',
      [email]
    );

    if (usuarios.length === 0) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos'
      });
    }

    const usuario = usuarios[0];

    // Verificar se usuário está bloqueado
    if (usuario.bloqueado) {
      return res.status(403).json({
        erro: 'Usuário bloqueado. Tente novamente mais tarde'
      });
    }

    // Verificar se usuário está ativo
    if (!usuario.ativo) {
      return res.status(403).json({
        erro: 'Usuário inativo. Entre em contato com o suporte'
      });
    }

    // Verificar senha
    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);

    if (!senhaValida) {
      // Incrementar tentativas de login
      const tentativas = usuario.tentativas_login + 1;
      
      // Bloquear após 5 tentativas
      if (tentativas >= 5) {
        await db.query(
          'UPDATE usuarios SET tentativas_login = ?, bloqueado = TRUE WHERE id = ?',
          [tentativas, usuario.id]
        );
        
        return res.status(403).json({
          erro: 'Usuário bloqueado após 5 tentativas falhas. Tente novamente em 15 minutos'
        });
      }
      
      await db.query(
        'UPDATE usuarios SET tentativas_login = ? WHERE id = ?',
        [tentativas, usuario.id]
      );
      
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos',
        tentativas_restantes: 5 - tentativas
      });
    }

    // Login bem-sucedido - resetar tentativas e atualizar último login
    await db.query(
      'UPDATE usuarios SET tentativas_login = 0, bloqueado = FALSE, ultimo_login = NOW() WHERE id = ?',
      [usuario.id]
    );

    // Buscar dados adicionais do usuário
    let nomeUsuario = email;
    
    if (usuario.perfil === 'paciente') {
      const [pacientes] = await db.query(
        'SELECT nome FROM pacientes WHERE usuario_id = ?',
        [usuario.id]
      );
      if (pacientes.length > 0) nomeUsuario = pacientes[0].nome;
    } else if (usuario.perfil === 'profissional') {
      const [profissionais] = await db.query(
        'SELECT nome FROM profissionais_saude WHERE usuario_id = ?',
        [usuario.id]
      );
      if (profissionais.length > 0) nomeUsuario = profissionais[0].nome;
    }

    // Gerar token JWT
    const token = jwt.sign(
      { 
        id: usuario.id, 
        email: usuario.email, 
        perfil: usuario.perfil 
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Calcular expiração do token
    const expiraEm = new Date();
    expiraEm.setHours(expiraEm.getHours() + 24);

    // Registrar log
    await registrarLog(usuario.id, 'login', null, null, null, null, req);

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: nomeUsuario,
        email: usuario.email,
        perfil: usuario.perfil
      },
      expira_em: expiraEm.toISOString()
    });

  } catch (erro) {
    console.error('Erro no login:', erro);
    res.status(500).json({
      erro: 'Erro ao fazer login'
    });
  }
};

// Recuperar senha
const recuperarSenha = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        erro: 'E-mail é obrigatório'
      });
    }

    // Verificar se usuário existe
    const [usuarios] = await db.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    // Por segurança, sempre retornar sucesso (não revelar se email existe)
    // Em produção, aqui enviaria um e-mail real
    console.log(`📬 E-mail de recuperação seria enviado para: ${email}`);
    
    if (usuarios.length > 0) {
      await registrarLog(usuarios[0].id, 'recuperacao_senha', null, null, null, null, req);
    }

    res.json({
      mensagem: 'E-mail de recuperação enviado com sucesso'
    });

  } catch (erro) {
    console.error('Erro ao recuperar senha:', erro);
    res.status(500).json({
      erro: 'Erro ao processar solicitação'
    });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    // Registrar log
    await registrarLog(req.usuario.id, 'logout', null, null, null, null, req);

    res.json({
      mensagem: 'Logout realizado com sucesso'
    });

  } catch (erro) {
    console.error('Erro no logout:', erro);
    res.status(500).json({
      erro: 'Erro ao fazer logout'
    });
  }
};

module.exports = {
  signup,
  login,
  recuperarSenha,
  logout
};
