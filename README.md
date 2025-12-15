# SGHSS - Sistema de Gestão Hospitalar e de Serviços de Saúde

## 📋 Sobre o Projeto

Este é o backend do **Sistema de Gestão Hospitalar e de Serviços de Saúde (SGHSS)** desenvolvido para a instituição **VidaPlus**. O sistema centraliza a gestão de múltiplas unidades de saúde (hospitais, clínicas, laboratórios e home care).

### Instituição: VidaPlus
O SGHSS atende às necessidades de:
- Cadastro e atendimento de pacientes
- Gestão de profissionais de saúde
- Agendamento de consultas (presenciais e telemedicina)
- Prontuários eletrônicos
- Prescrições médicas digitais
- Controle de exames
- Relatórios gerenciais
- Conformidade com LGPD
- Sistema de auditoria

---

## 🚀 Tecnologias Utilizadas

- **Node.js** (v14+)
- **Express.js** - Framework web
- **MySQL** - Banco de dados
- **JWT** - Autenticação
- **Bcrypt** - Criptografia de senhas
- **Cors** - Controle de acesso
- **Dotenv** - Variáveis de ambiente

---

## 📁 Estrutura do Projeto

```
sghss_backend/
├── config/
│   └── database.js          # Configuração do banco de dados
├── controllers/
│   ├── authController.js           # Autenticação (login, signup)
│   ├── pacientesController.js      # Gestão de pacientes
│   ├── profissionaisController.js  # Gestão de profissionais
│   ├── consultasController.js      # Agendamento de consultas
│   ├── prontuariosController.js    # Prontuários eletrônicos
│   ├── prescricoesController.js    # Prescrições médicas
│   ├── examesController.js         # Solicitação de exames
│   ├── especialidadesController.js # Especialidades médicas
│   ├── unidadesController.js       # Unidades hospitalares
│   ├── relatoriosController.js     # Relatórios gerenciais
│   ├── lgpdController.js           # LGPD (meus dados, exclusão)
│   └── logsController.js           # Logs de auditoria
├── middleware/
│   ├── auth.js              # Middleware de autenticação JWT
│   └── logger.js            # Sistema de logs
├── routes/
│   ├── auth.js              # Rotas de autenticação
│   ├── pacientes.js         # Rotas de pacientes
│   ├── profissionais.js     # Rotas de profissionais
│   ├── consultas.js         # Rotas de consultas
│   ├── prontuarios.js       # Rotas de prontuários
│   ├── prescricoes.js       # Rotas de prescrições
│   ├── exames.js            # Rotas de exames
│   ├── especialidades.js    # Rotas de especialidades
│   ├── unidades.js          # Rotas de unidades
│   ├── relatorios.js        # Rotas de relatórios
│   ├── lgpd.js              # Rotas LGPD
│   └── logs.js              # Rotas de logs
├── sql/
│   ├── schema.sql           # Script de criação das tabelas
│   └── seeds.sql            # Dados de teste
├── .env.example             # Exemplo de variáveis de ambiente
├── .gitignore               # Arquivos ignorados pelo Git
├── package.json             # Dependências do projeto
├── server.js                # Arquivo principal
└── README.md                # Este arquivo

```

---

## ⚙️ Instalação e Configuração

### 1. Pré-requisitos

Certifique-se de ter instalado:
- **Node.js** (versão 14 ou superior)
- **MySQL** (versão 5.7 ou superior)
- **npm** ou **yarn**

### 2. Clonar o Repositório

```bash
# Caso esteja em um repositório Git
git clone <url-do-repositorio>
cd sghss_backend
```

### 3. Instalar Dependências

```bash
npm install
```

### 4. Configurar Banco de Dados

#### 4.1. Criar o Banco de Dados

Acesse o MySQL e execute:

```bash
mysql -u root -p
```

Depois, dentro do MySQL:

```sql
CREATE DATABASE sghss_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 4.2. Criar as Tabelas

Execute o script SQL de criação das tabelas:

```bash
mysql -u root -p sghss_db < sql/schema.sql
```

#### 4.3. Inserir Dados de Teste (Opcional)

```bash
mysql -u root -p sghss_db < sql/seeds.sql
```

### 5. Configurar Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Servidor
PORT=3000
NODE_ENV=development

# Banco de Dados MySQL
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=sghss_db
DB_PORT=3306

# JWT
JWT_SECRET=sua_chave_secreta_super_segura_aqui_123456
JWT_EXPIRES_IN=24h

# Segurança
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME=15

# Agendamento
ANTECEDENCIA_MINIMA_AGENDAMENTO=2
ANTECEDENCIA_MINIMA_CANCELAMENTO=24
```

⚠️ **IMPORTANTE**: Altere `JWT_SECRET` para uma chave secreta forte e única!

### 6. Iniciar o Servidor

#### Modo de Desenvolvimento (com auto-reload):

```bash
npm run dev
```

#### Modo de Produção:

```bash
npm start
```

O servidor estará rodando em: **http://localhost:3000**

---

## 🧪 Testando a API

### Usando o Postman ou Insomnia

#### 1. Cadastrar um Usuário (Sign-up)

**Endpoint:** `POST http://localhost:3000/api/v1/auth/signup`

**Body (JSON):**
```json
{
  "nome": "João Silva",
  "cpf": "12345678900",
  "email": "joao@email.com",
  "senha": "Senha@123",
  "telefone": "11987654321",
  "data_nascimento": "1990-05-15"
}
```

**Resposta Esperada:**
```json
{
  "id": 1,
  "nome": "João Silva",
  "email": "joao@email.com",
  "perfil": "paciente",
  "mensagem": "Usuário cadastrado com sucesso"
}
```

#### 2. Fazer Login

**Endpoint:** `POST http://localhost:3000/api/v1/auth/login`

**Body (JSON):**
```json
{
  "email": "joao@email.com",
  "senha": "Senha@123"
}
```

**Resposta Esperada:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": 1,
    "nome": "João Silva",
    "email": "joao@email.com",
    "perfil": "paciente"
  },
  "expira_em": "2025-12-16T12:00:00Z"
}
```

#### 3. Acessar Rotas Protegidas

Para acessar rotas protegidas, adicione o token no header:

**Header:**
```
Authorization: Bearer <seu_token_aqui>
```

**Exemplo - Listar Especialidades:**

**Endpoint:** `GET http://localhost:3000/api/v1/especialidades`

**Resposta Esperada:**
```json
{
  "especialidades": [
    { "id": 1, "nome": "Clínica Geral" },
    { "id": 2, "nome": "Cardiologia" },
    { "id": 3, "nome": "Pediatria" }
  ]
}
```

---

## 📚 Documentação dos Endpoints

### Base URL
```
http://localhost:3000/api/v1
```

### 🔐 Autenticação

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| POST | `/auth/signup` | Cadastrar novo usuário | Não |
| POST | `/auth/login` | Fazer login | Não |
| POST | `/auth/recuperar-senha` | Recuperar senha | Não |
| POST | `/auth/logout` | Fazer logout | Sim |

### 👤 Pacientes

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| POST | `/pacientes` | Criar paciente | Admin/Secretaria |
| GET | `/pacientes` | Listar pacientes | Admin/Profissional/Secretaria |
| GET | `/pacientes/:id` | Obter paciente | Todos autenticados |
| PUT | `/pacientes/:id` | Atualizar paciente | Todos autenticados |
| DELETE | `/pacientes/:id` | Excluir paciente | Admin |

### 👨‍⚕️ Profissionais

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| POST | `/profissionais` | Criar profissional | Admin |
| GET | `/profissionais` | Listar profissionais | Todos autenticados |
| GET | `/profissionais/:id/agenda` | Ver agenda | Todos autenticados |

### 📅 Consultas

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| POST | `/consultas` | Agendar consulta | Todos autenticados |
| GET | `/consultas` | Listar consultas | Todos autenticados |
| GET | `/consultas/:id` | Obter consulta | Todos autenticados |
| PUT | `/consultas/:id/cancelar` | Cancelar consulta | Todos autenticados |
| PUT | `/consultas/:id/confirmar` | Confirmar consulta | Todos autenticados |

### 📋 Prontuários

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| POST | `/prontuarios` | Criar prontuário | Profissional |
| GET | `/prontuarios/paciente/:id` | Histórico do paciente | Todos autenticados |
| GET | `/prontuarios/:id` | Obter prontuário | Todos autenticados |

### 💊 Prescrições

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| POST | `/prescricoes` | Criar prescrição | Profissional |
| GET | `/prescricoes/paciente/:id` | Listar prescrições | Todos autenticados |

### 🔬 Exames

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| POST | `/exames` | Solicitar exame | Profissional |
| GET | `/exames/paciente/:id` | Listar exames | Todos autenticados |
| GET | `/exames/:id` | Obter exame | Todos autenticados |

### 🏥 Auxiliares

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| GET | `/especialidades` | Listar especialidades | Não |
| GET | `/unidades` | Listar unidades | Não |

### 📊 Relatórios

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| GET | `/relatorios/atendimentos` | Relatório de atendimentos | Admin |

### 🔒 LGPD

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| GET | `/lgpd/meus-dados` | Obter meus dados | Paciente |
| DELETE | `/lgpd/excluir-dados` | Solicitar exclusão | Paciente |

### 📝 Logs

| Método | Endpoint | Descrição | Perfil |
|--------|----------|-----------|--------|
| GET | `/logs/auditoria` | Listar logs | Admin |

---

## 👥 Usuários de Teste

Após executar o script `seeds.sql`, você terá os seguintes usuários de teste:

**Senha padrão para todos:** `Senha@123`

### Administrador
- Email: `admin@vidaplus.com.br`
- Perfil: Administrador

### Secretária
- Email: `secretaria@vidaplus.com.br`
- Perfil: Secretaria

### Profissionais
- Email: `carlos.mendes@vidaplus.com.br` (Dr. Carlos - Cardiologia)
- Email: `ana.paula@vidaplus.com.br` (Dra. Ana - Clínica Geral)

### Pacientes
- Email: `joao.silva@email.com` (João Silva)
- Email: `maria.oliveira@email.com` (Maria Oliveira)

---

## 🔐 Segurança e LGPD

### Segurança Implementada

- ✅ Autenticação JWT
- ✅ Senhas criptografadas com bcrypt
- ✅ Proteção contra SQL Injection (prepared statements)
- ✅ Controle de acesso por perfil
- ✅ Bloqueio após tentativas de login falhas
- ✅ Rate limiting (recomendado em produção)
- ✅ Logs de auditoria imutáveis

### Conformidade LGPD

- ✅ Direito de acesso aos dados (`/lgpd/meus-dados`)
- ✅ Direito de correção (`PUT /pacientes/:id`)
- ✅ Direito ao esquecimento (`DELETE /lgpd/excluir-dados`)
- ✅ Anonimização de dados em exclusões
- ✅ Logs de todas as ações críticas
- ✅ Dados clínicos obrigatórios por lei são mantidos anonimizados

---

## 🗄️ Banco de Dados

### 14 Tabelas Principais

1. **usuarios** - Dados de login
2. **pacientes** - Dados dos pacientes
3. **profissionais_saude** - Dados dos profissionais
4. **especialidades** - Especialidades médicas
5. **unidades** - Unidades hospitalares
6. **convenios** - Convênios médicos
7. **consultas** - Agendamentos
8. **prontuarios** - Prontuários eletrônicos
9. **prescricoes** - Prescrições médicas
10. **exames** - Solicitações de exames
11. **agendas_profissionais** - Horários disponíveis
12. **bloqueios_agenda** - Bloqueios de agenda
13. **leitos** - Controle de leitos
14. **internacoes** - Internações hospitalares
15. **logs_auditoria** - Registros de auditoria
16. **notificacoes** - Sistema de notificações

---

## 📈 Melhorias Futuras

- [ ] Implementar refresh tokens
- [ ] Adicionar rate limiting com express-rate-limit
- [ ] Implementar upload de arquivos (resultados de exames)
- [ ] Adicionar testes automatizados (Jest, Mocha)
- [ ] Implementar sistema de notificações por e-mail/SMS real
- [ ] Adicionar documentação Swagger/OpenAPI
- [ ] Implementar cache com Redis
- [ ] Adicionar monitoramento com PM2
- [ ] Implementar CI/CD

---

## 🤝 Contribuindo

Este é um projeto acadêmico desenvolvido para fins educacionais. Sugestões e melhorias são bem-vindas!

---

## 📄 Licença

Este projeto é licenciado sob a licença MIT.

---

## 👨‍💻 Autor

**Estudante VidaPlus**  
Projeto Multidisciplinar - 2025  
Instituição: UNINTER

---

## 📞 Suporte

Em caso de dúvidas ou problemas:
1. Verifique este README
2. Consulte os arquivos de documentação
3. Entre em contato com o professor/tutor

---

## 🎯 Observações Importantes

### ⚠️ Localhost

**Nota:** Este sistema roda em `localhost` (127.0.0.1), que é o computador onde o servidor está sendo executado. Se você quiser acessar de outro computador ou disponibilizar na internet, será necessário:

1. **Hospedagem:** Fazer deploy em um serviço de hospedagem (Heroku, AWS, DigitalOcean, etc.)
2. **Configuração:** Ajustar configurações de CORS e variáveis de ambiente
3. **Banco de Dados:** Configurar banco de dados remoto

### 🔄 Desenvolvimento

Este código foi desenvolvido com foco em **simplicidade e funcionalidade**, ideal para aprendizado e demonstração de conceitos. Para produção, considere:

- Implementar testes automatizados
- Adicionar documentação Swagger
- Configurar ambiente de staging
- Implementar CI/CD
- Adicionar monitoramento e alertas

---

**Bem-vindo ao SGHSS - Sistema de Gestão Hospitalar e de Serviços de Saúde! 🏥**
