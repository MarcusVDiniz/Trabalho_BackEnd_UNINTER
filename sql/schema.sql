-- ============================================
-- SGHSS - Sistema de Gestão Hospitalar
-- Script de Criação do Banco de Dados
-- ============================================

-- Criar banco de dados
CREATE DATABASE IF NOT EXISTS sghss_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sghss_db;

-- ============================================
-- Tabela: usuarios
-- ============================================
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  perfil ENUM('paciente', 'profissional', 'administrador', 'secretaria') NOT NULL,
  ativo BOOLEAN DEFAULT TRUE,
  ultimo_login TIMESTAMP NULL,
  tentativas_login INT DEFAULT 0,
  bloqueado BOOLEAN DEFAULT FALSE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_perfil (perfil)
);

-- ============================================
-- Tabela: convenios
-- ============================================
CREATE TABLE convenios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) UNIQUE NOT NULL,
  cnpj VARCHAR(14) UNIQUE,
  telefone VARCHAR(20),
  email VARCHAR(255),
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Tabela: especialidades
-- ============================================
CREATE TABLE especialidades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) UNIQUE NOT NULL,
  descricao TEXT,
  ativo BOOLEAN DEFAULT TRUE
);

-- ============================================
-- Tabela: unidades
-- ============================================
CREATE TABLE unidades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  tipo ENUM('hospital', 'clinica', 'laboratorio', 'home_care') NOT NULL,
  endereco TEXT NOT NULL,
  telefone VARCHAR(20),
  cnpj VARCHAR(14) UNIQUE,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Tabela: pacientes
-- ============================================
CREATE TABLE pacientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  cpf VARCHAR(11) UNIQUE NOT NULL,
  data_nascimento DATE NOT NULL,
  telefone VARCHAR(20) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  endereco TEXT,
  tipo_sanguineo VARCHAR(5),
  alergias TEXT,
  doencas_preexistentes TEXT,
  medicamentos_uso_continuo TEXT,
  convenio_id INT,
  usuario_id INT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (convenio_id) REFERENCES convenios(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_cpf (cpf),
  INDEX idx_nome (nome)
);

-- ============================================
-- Tabela: profissionais_saude
-- ============================================
CREATE TABLE profissionais_saude (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  cpf VARCHAR(11) UNIQUE NOT NULL,
  registro_profissional VARCHAR(50) UNIQUE NOT NULL,
  tipo_registro ENUM('CRM', 'COREN', 'CRF', 'CRO', 'CREFITO', 'CRP') NOT NULL,
  especialidade_id INT,
  telefone VARCHAR(20),
  email VARCHAR(255) UNIQUE NOT NULL,
  unidade_id INT,
  usuario_id INT,
  ativo BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (especialidade_id) REFERENCES especialidades(id),
  FOREIGN KEY (unidade_id) REFERENCES unidades(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_cpf (cpf),
  INDEX idx_registro (registro_profissional)
);

-- ============================================
-- Tabela: consultas
-- ============================================
CREATE TABLE consultas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id INT NOT NULL,
  profissional_id INT NOT NULL,
  unidade_id INT,
  data_hora DATETIME NOT NULL,
  tipo ENUM('presencial', 'telemedicina') NOT NULL,
  status ENUM('agendada', 'confirmada', 'realizada', 'cancelada', 'falta') DEFAULT 'agendada',
  motivo_consulta TEXT,
  observacoes TEXT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  cancelado_em TIMESTAMP NULL,
  cancelado_por INT,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (profissional_id) REFERENCES profissionais_saude(id),
  FOREIGN KEY (unidade_id) REFERENCES unidades(id),
  FOREIGN KEY (cancelado_por) REFERENCES usuarios(id),
  INDEX idx_data_hora (data_hora),
  INDEX idx_status (status)
);

-- ============================================
-- Tabela: prontuarios
-- ============================================
CREATE TABLE prontuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  consulta_id INT NOT NULL,
  paciente_id INT NOT NULL,
  profissional_id INT NOT NULL,
  data_atendimento DATETIME NOT NULL,
  anamnese TEXT,
  exame_fisico TEXT,
  hipotese_diagnostica TEXT,
  conduta TEXT,
  observacoes TEXT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (consulta_id) REFERENCES consultas(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (profissional_id) REFERENCES profissionais_saude(id),
  INDEX idx_paciente (paciente_id),
  INDEX idx_data (data_atendimento)
);

-- ============================================
-- Tabela: prescricoes
-- ============================================
CREATE TABLE prescricoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  prontuario_id INT,
  paciente_id INT NOT NULL,
  profissional_id INT NOT NULL,
  data_prescricao DATETIME NOT NULL,
  medicamentos TEXT NOT NULL,
  posologia TEXT NOT NULL,
  validade DATE,
  tipo_receita ENUM('simples', 'controlada', 'especial') NOT NULL,
  assinatura_digital VARCHAR(255),
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (prontuario_id) REFERENCES prontuarios(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (profissional_id) REFERENCES profissionais_saude(id),
  INDEX idx_paciente (paciente_id),
  INDEX idx_validade (validade)
);

-- ============================================
-- Tabela: exames
-- ============================================
CREATE TABLE exames (
  id INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id INT NOT NULL,
  profissional_solicitante_id INT,
  tipo_exame VARCHAR(255) NOT NULL,
  data_solicitacao DATETIME NOT NULL,
  data_realizacao DATETIME,
  status ENUM('solicitado', 'agendado', 'realizado', 'cancelado') DEFAULT 'solicitado',
  resultado TEXT,
  arquivo_resultado VARCHAR(255),
  observacoes TEXT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (profissional_solicitante_id) REFERENCES profissionais_saude(id),
  INDEX idx_paciente (paciente_id),
  INDEX idx_status (status)
);

-- ============================================
-- Tabela: agendas_profissionais
-- ============================================
CREATE TABLE agendas_profissionais (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profissional_id INT NOT NULL,
  dia_semana ENUM('segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo') NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fim TIME NOT NULL,
  duracao_consulta INT DEFAULT 30,
  unidade_id INT,
  ativo BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (profissional_id) REFERENCES profissionais_saude(id),
  FOREIGN KEY (unidade_id) REFERENCES unidades(id),
  INDEX idx_profissional (profissional_id)
);

-- ============================================
-- Tabela: bloqueios_agenda
-- ============================================
CREATE TABLE bloqueios_agenda (
  id INT AUTO_INCREMENT PRIMARY KEY,
  profissional_id INT NOT NULL,
  data_inicio DATETIME NOT NULL,
  data_fim DATETIME NOT NULL,
  motivo VARCHAR(255),
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (profissional_id) REFERENCES profissionais_saude(id),
  INDEX idx_profissional (profissional_id),
  INDEX idx_periodo (data_inicio, data_fim)
);

-- ============================================
-- Tabela: leitos
-- ============================================
CREATE TABLE leitos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  unidade_id INT NOT NULL,
  numero_leito VARCHAR(20) NOT NULL,
  setor VARCHAR(100),
  tipo ENUM('comum', 'semi_intensivo', 'uti') NOT NULL,
  status ENUM('disponivel', 'ocupado', 'manutencao', 'bloqueado') DEFAULT 'disponivel',
  paciente_id INT,
  data_ocupacao DATETIME,
  FOREIGN KEY (unidade_id) REFERENCES unidades(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  INDEX idx_status (status),
  INDEX idx_unidade (unidade_id)
);

-- ============================================
-- Tabela: internacoes
-- ============================================
CREATE TABLE internacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id INT NOT NULL,
  leito_id INT NOT NULL,
  profissional_responsavel_id INT,
  data_internacao DATETIME NOT NULL,
  data_alta DATETIME,
  motivo_internacao TEXT,
  diagnostico TEXT,
  status ENUM('ativa', 'alta', 'transferido', 'obito') DEFAULT 'ativa',
  observacoes TEXT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (leito_id) REFERENCES leitos(id),
  FOREIGN KEY (profissional_responsavel_id) REFERENCES profissionais_saude(id),
  INDEX idx_paciente (paciente_id),
  INDEX idx_status (status)
);

-- ============================================
-- Tabela: logs_auditoria
-- ============================================
CREATE TABLE logs_auditoria (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT,
  acao VARCHAR(255) NOT NULL,
  tabela_afetada VARCHAR(100),
  registro_id INT,
  dados_anteriores JSON,
  dados_novos JSON,
  ip_origem VARCHAR(50),
  user_agent TEXT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_usuario (usuario_id),
  INDEX idx_acao (acao),
  INDEX idx_criado_em (criado_em)
);

-- ============================================
-- Tabela: notificacoes
-- ============================================
CREATE TABLE notificacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  tipo ENUM('email', 'sms', 'push') NOT NULL,
  assunto VARCHAR(255),
  mensagem TEXT NOT NULL,
  status ENUM('pendente', 'enviada', 'erro') DEFAULT 'pendente',
  enviado_em TIMESTAMP NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  INDEX idx_usuario (usuario_id),
  INDEX idx_status (status)
);

-- ============================================
-- FIM DO SCRIPT
-- ============================================
