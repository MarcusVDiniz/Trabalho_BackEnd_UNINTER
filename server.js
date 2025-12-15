// Importar dependências
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Carregar variáveis de ambiente
dotenv.config();

// Importar rotas
const authRoutes = require('./routes/auth');
const pacientesRoutes = require('./routes/pacientes');
const profissionaisRoutes = require('./routes/profissionais');
const consultasRoutes = require('./routes/consultas');
const prontuariosRoutes = require('./routes/prontuarios');
const prescricoesRoutes = require('./routes/prescricoes');
const examesRoutes = require('./routes/exames');
const especialidadesRoutes = require('./routes/especialidades');
const unidadesRoutes = require('./routes/unidades');
const relatoriosRoutes = require('./routes/relatorios');
const lgpdRoutes = require('./routes/lgpd');
const logsRoutes = require('./routes/logs');

// Criar aplicação Express
const app = express();

// Middlewares básicos
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log simples de requisições
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Rotas da API
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/pacientes', pacientesRoutes);
app.use('/api/v1/profissionais', profissionaisRoutes);
app.use('/api/v1/consultas', consultasRoutes);
app.use('/api/v1/prontuarios', prontuariosRoutes);
app.use('/api/v1/prescricoes', prescricoesRoutes);
app.use('/api/v1/exames', examesRoutes);
app.use('/api/v1/especialidades', especialidadesRoutes);
app.use('/api/v1/unidades', unidadesRoutes);
app.use('/api/v1/relatorios', relatoriosRoutes);
app.use('/api/v1/lgpd', lgpdRoutes);
app.use('/api/v1/logs', logsRoutes);

// Rota raiz
app.get('/', (req, res) => {
  res.json({
    mensagem: 'Bem-vindo ao SGHSS - Sistema de Gestão Hospitalar e de Serviços de Saúde',
    versao: '1.0.0',
    status: 'Online'
  });
});

// Tratamento de rotas não encontradas
app.use((req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada'
  });
});

// Tratamento de erros
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({
    erro: 'Erro interno do servidor',
    mensagem: err.message
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n==============================================`);
  console.log(`🏥 SGHSS - Sistema de Gestão Hospitalar`);
  console.log(`==============================================`);
  console.log(`✅ Servidor rodando na porta ${PORT}`);
  console.log(`🌐 Acesse: http://localhost:${PORT}`);
  console.log(`📚 API Base: http://localhost:${PORT}/api/v1`);
  console.log(`==============================================\n`);
});
