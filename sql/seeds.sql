-- ============================================
-- SGHSS - Sistema de Gestão Hospitalar
-- Script de Dados de Teste (Seeds)
-- ============================================

USE sghss_db;

-- ============================================
-- Seeds: convenios
-- ============================================
INSERT INTO convenios (nome, cnpj, telefone, email, ativo) VALUES
('Unimed', '12345678000190', '1133334444', 'contato@unimed.com.br', TRUE),
('Amil', '98765432000100', '1133335555', 'atendimento@amil.com.br', TRUE),
('Bradesco Saúde', '11122233000144', '1133336666', 'sac@bradescosaude.com.br', TRUE),
('SulAmérica', '22233344000155', '1133337777', 'contato@sulamerica.com.br', TRUE),
('Particular', NULL, NULL, NULL, TRUE);

-- ============================================
-- Seeds: especialidades
-- ============================================
INSERT INTO especialidades (nome, descricao, ativo) VALUES
('Clínica Geral', 'Atendimento médico geral e encaminhamentos', TRUE),
('Cardiologia', 'Especialidade médica que trata do coração', TRUE),
('Pediatria', 'Especialidade médica dedicada às crianças', TRUE),
('Ortopedia', 'Tratamento de problemas do sistema musculoesquelético', TRUE),
('Ginecologia', 'Saúde da mulher e sistema reprodutor feminino', TRUE),
('Dermatologia', 'Tratamento de doenças de pele', TRUE),
('Oftalmologia', 'Cuidados com os olhos e visão', TRUE),
('Psiquiatria', 'Saúde mental e transtornos psiquiátricos', TRUE);

-- ============================================
-- Seeds: unidades
-- ============================================
INSERT INTO unidades (nome, tipo, endereco, telefone, cnpj, ativo) VALUES
('Hospital Central VidaPlus', 'hospital', 'Av. Principal, 500 - Centro, São Paulo - SP, CEP: 01234-000', '1133330000', '33344455000166', TRUE),
('Clínica VidaPlus Zona Sul', 'clinica', 'Rua das Palmeiras, 200 - Zona Sul, São Paulo - SP, CEP: 04567-100', '1133331111', '44455566000177', TRUE),
('Laboratório VidaPlus', 'laboratorio', 'Av. dos Exames, 150 - Centro, São Paulo - SP, CEP: 01235-000', '1133332222', '55566677000188', TRUE),
('VidaPlus Home Care', 'home_care', 'Rua do Atendimento, 80 - Zona Norte, São Paulo - SP, CEP: 02345-000', '1133333333', '66677788000199', TRUE);

-- ============================================
-- Seeds: usuarios
-- Senha padrão para todos: Senha@123
-- Hash: $2b$10$rQ3k5J5GZW4XJZ7X8Z7X8u3Z7X8Z7X8Z7X8Z7X8Z7X8Z7X8Z7X8
-- ============================================
INSERT INTO usuarios (email, senha_hash, perfil, ativo) VALUES
-- Admin
('admin@vidaplus.com.br', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'administrador', TRUE),

-- Secretárias
('secretaria@vidaplus.com.br', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'secretaria', TRUE),

-- Profissionais
('carlos.mendes@vidaplus.com.br', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'profissional', TRUE),
('ana.paula@vidaplus.com.br', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'profissional', TRUE),
('roberto.silva@vidaplus.com.br', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'profissional', TRUE),
('patricia.lima@vidaplus.com.br', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'profissional', TRUE),

-- Pacientes
('joao.silva@email.com', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'paciente', TRUE),
('maria.oliveira@email.com', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'paciente', TRUE),
('pedro.santos@email.com', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'paciente', TRUE),
('ana.costa@email.com', '$2b$10$rQ3k5J5GZW4XJZ7X8Z7X8uYvz5K3pXZ7X8Z7X8Z7X8Z7X8Z7X8Z7', 'paciente', TRUE);

-- ============================================
-- Seeds: profissionais_saude
-- ============================================
INSERT INTO profissionais_saude (nome, cpf, registro_profissional, tipo_registro, especialidade_id, telefone, email, unidade_id, usuario_id, ativo) VALUES
('Dr. Carlos Mendes', '11122233344', 'CRM-SP 123456', 'CRM', 2, '11988887777', 'carlos.mendes@vidaplus.com.br', 1, 3, TRUE),
('Dra. Ana Paula Ferreira', '22233344455', 'CRM-SP 234567', 'CRM', 1, '11977776666', 'ana.paula@vidaplus.com.br', 1, 4, TRUE),
('Dr. Roberto Silva', '33344455566', 'CRM-SP 345678', 'CRM', 3, '11966665555', 'roberto.silva@vidaplus.com.br', 2, 5, TRUE),
('Dra. Patricia Lima', '44455566677', 'CRM-SP 456789', 'CRM', 5, '11955554444', 'patricia.lima@vidaplus.com.br', 2, 6, TRUE);

-- ============================================
-- Seeds: pacientes
-- ============================================
INSERT INTO pacientes (nome, cpf, data_nascimento, telefone, email, endereco, tipo_sanguineo, alergias, doencas_preexistentes, medicamentos_uso_continuo, convenio_id, usuario_id) VALUES
('João Silva', '12345678900', '1990-05-15', '11987654321', 'joao.silva@email.com', '{"logradouro":"Av. Paulista, 1000","bairro":"Bela Vista","cidade":"São Paulo","estado":"SP","cep":"01310-100"}', 'A+', 'Nenhuma', 'Nenhuma', 'Nenhum', 1, 7),
('Maria Oliveira', '98765432100', '1985-03-20', '11912345678', 'maria.oliveira@email.com', '{"logradouro":"Rua das Flores, 123","bairro":"Centro","cidade":"São Paulo","estado":"SP","cep":"01234-567"}', 'O+', 'Penicilina', 'Hipertensão', 'Losartana 50mg', 2, 8),
('Pedro Santos', '11122233300', '1978-11-08', '11923456789', 'pedro.santos@email.com', '{"logradouro":"Rua das Acácias, 456","bairro":"Vila Mariana","cidade":"São Paulo","estado":"SP","cep":"04567-890"}', 'B+', 'Dipirona', 'Diabetes tipo 2', 'Metformina 850mg', 3, 9),
('Ana Costa', '22233344400', '1995-07-25', '11934567890', 'ana.costa@email.com', '{"logradouro":"Av. Rebouças, 789","bairro":"Pinheiros","cidade":"São Paulo","estado":"SP","cep":"05401-000"}', 'AB+', 'Nenhuma', 'Nenhuma', 'Nenhum', 5, 10);

-- ============================================
-- Seeds: consultas
-- ============================================
INSERT INTO consultas (paciente_id, profissional_id, unidade_id, data_hora, tipo, status, motivo_consulta) VALUES
(1, 1, 1, '2025-12-20 14:00:00', 'presencial', 'agendada', 'Dor no peito'),
(2, 2, 1, '2025-12-18 10:00:00', 'presencial', 'realizada', 'Consulta de rotina'),
(3, 3, 2, '2025-12-19 15:30:00', 'presencial', 'agendada', 'Dor nas articulações'),
(4, 4, 2, '2025-12-21 09:00:00', 'telemedicina', 'agendada', 'Consulta ginecológica'),
(1, 2, 1, '2025-11-15 11:00:00', 'presencial', 'realizada', 'Gripe'),
(2, 1, 1, '2025-10-10 16:00:00', 'presencial', 'realizada', 'Check-up cardiológico');

-- ============================================
-- Seeds: prontuarios
-- ============================================
INSERT INTO prontuarios (consulta_id, paciente_id, profissional_id, data_atendimento, anamnese, exame_fisico, hipotese_diagnostica, conduta, observacoes) VALUES
(2, 2, 2, '2025-12-18 10:00:00', 
  'Paciente relata consulta de rotina. Sem queixas específicas. Hipertensa em tratamento.',
  'PA: 130/85 mmHg, FC: 78 bpm, Peso: 68kg, Altura: 1.65m. Exame físico sem alterações significativas.',
  'Hipertensão arterial controlada',
  'Manter tratamento com Losartana. Orientações sobre dieta hipossódica e exercícios físicos.',
  'Retorno em 6 meses ou se sintomas'),

(5, 1, 2, '2025-11-15 11:00:00',
  'Paciente com quadro gripal há 3 dias. Febre, tosse e coriza.',
  'Temperatura: 37.8°C, PA: 120/80 mmHg. Orofaringe hiperemiada. Ausculta pulmonar limpa.',
  'Infecção viral das vias aéreas superiores (gripe)',
  'Prescrição de antitérmico e analgésico. Orientação de repouso e hidratação. Retorno se piora.',
  'Paciente orientado sobre sinais de alerta');

-- ============================================
-- Seeds: prescricoes
-- ============================================
INSERT INTO prescricoes (prontuario_id, paciente_id, profissional_id, data_prescricao, medicamentos, posologia, validade, tipo_receita, assinatura_digital) VALUES
(2, 1, 2, '2025-11-15 11:30:00',
  '[{"nome":"Paracetamol 750mg","posologia":"1 comprimido de 6/6 horas se dor ou febre","duracao":"5 dias"},{"nome":"Dipirona 500mg","posologia":"30 gotas de 6/6 horas se febre persistente","duracao":"5 dias"}]',
  'Tomar conforme prescrição médica. Não ultrapassar doses indicadas.',
  '2026-05-15',
  'simples',
  'a3f5c8d9e1b2f4c7a8e9d0b1c2f3a4e5');

-- ============================================
-- Seeds: exames
-- ============================================
INSERT INTO exames (paciente_id, profissional_solicitante_id, tipo_exame, data_solicitacao, data_realizacao, status, resultado, observacoes) VALUES
(1, 1, 'Eletrocardiograma (ECG)', '2025-12-20 14:35:00', NULL, 'solicitado', NULL, 'Urgente - paciente com dor torácica'),
(2, 2, 'Hemograma completo', '2025-12-18 10:15:00', '2025-12-18 14:00:00', 'realizado', 'Hemácias: 4.5 milhões/mm³, Hemoglobina: 13.5 g/dL, Leucócitos: 7.200/mm³. Resultados dentro da normalidade.', 'Exame de rotina'),
(3, 3, 'Raio-X de joelho', '2025-12-19 15:45:00', NULL, 'solicitado', NULL, 'Investigação de dor articular');

-- ============================================
-- Seeds: agendas_profissionais
-- ============================================
INSERT INTO agendas_profissionais (profissional_id, dia_semana, hora_inicio, hora_fim, duracao_consulta, unidade_id, ativo) VALUES
-- Dr. Carlos Mendes (Cardiologia)
(1, 'segunda', '08:00:00', '12:00:00', 30, 1, TRUE),
(1, 'quarta', '14:00:00', '18:00:00', 30, 1, TRUE),
(1, 'sexta', '08:00:00', '12:00:00', 30, 1, TRUE),

-- Dra. Ana Paula (Clínica Geral)
(2, 'segunda', '14:00:00', '18:00:00', 30, 1, TRUE),
(2, 'terca', '08:00:00', '12:00:00', 30, 1, TRUE),
(2, 'quinta', '14:00:00', '18:00:00', 30, 1, TRUE),

-- Dr. Roberto Silva (Pediatria)
(3, 'terca', '09:00:00', '13:00:00', 30, 2, TRUE),
(3, 'quinta', '09:00:00', '13:00:00', 30, 2, TRUE),

-- Dra. Patricia Lima (Ginecologia)
(4, 'quarta', '08:00:00', '12:00:00', 30, 2, TRUE),
(4, 'sexta', '14:00:00', '18:00:00', 30, 2, TRUE);

-- ============================================
-- Seeds: leitos
-- ============================================
INSERT INTO leitos (unidade_id, numero_leito, setor, tipo, status) VALUES
-- Hospital Central VidaPlus
(1, '101', 'Enfermaria A', 'comum', 'disponivel'),
(1, '102', 'Enfermaria A', 'comum', 'disponivel'),
(1, '103', 'Enfermaria A', 'comum', 'disponivel'),
(1, '201', 'Semi-UTI', 'semi_intensivo', 'disponivel'),
(1, '202', 'Semi-UTI', 'semi_intensivo', 'disponivel'),
(1, '301', 'UTI', 'uti', 'disponivel'),
(1, '302', 'UTI', 'uti', 'disponivel'),
(1, '303', 'UTI', 'uti', 'disponivel');

-- ============================================
-- Seeds: logs_auditoria (exemplos)
-- ============================================
INSERT INTO logs_auditoria (usuario_id, acao, tabela_afetada, registro_id, ip_origem, user_agent) VALUES
(7, 'login', NULL, NULL, '192.168.1.100', 'Mozilla/5.0'),
(3, 'consulta_prontuario', 'prontuarios', 1, '192.168.1.50', 'Mozilla/5.0'),
(2, 'criacao_consulta', 'consultas', 1, '192.168.1.60', 'Mozilla/5.0');

-- ============================================
-- FIM DOS SEEDS
-- ============================================
