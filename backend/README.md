# Backend - Sistema Médico API

Backend Python com FastAPI para o sistema médico.

## Instalação

1. Crie um ambiente virtual:
```bash
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# ou
venv\Scripts\activate  # Windows
```

2. Instale as dependências:
```bash
pip install -r requirements.txt
```

3. Configure o arquivo `.env`:
```bash
cp env.example .env
# Edite o .env com suas credenciais do PostgreSQL
```

## Executar

```bash
python main.py
```

Ou com uvicorn diretamente:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Nota:** Se usar `python main.py`, o servidor iniciará automaticamente com as configurações do `.env`.

A API estará disponível em: http://localhost:8000

Documentação interativa: http://localhost:8000/docs

## Estrutura

```
backend/
├── main.py              # Aplicação FastAPI principal
├── config.py            # Configurações
├── database.py          # Configuração do banco de dados
├── models/              # Modelos SQLAlchemy
│   ├── usuario.py
│   ├── cargo.py
│   └── departamento.py
├── schemas/             # Schemas Pydantic
│   ├── usuario.py
│   ├── cargo.py
│   └── departamento.py
├── routes/              # Rotas da API
│   ├── usuarios.py
│   ├── cargos.py
│   └── departamentos.py
└── requirements.txt     # Dependências
```

## Endpoints

### Usuários
- `POST /api/usuarios/login` - Login
- `GET /api/usuarios/` - Lista usuários (com paginação)
- `GET /api/usuarios/{id}` - Obtém usuário
- `POST /api/usuarios/` - Cria usuário
- `PUT /api/usuarios/{id}` - Atualiza usuário
- `DELETE /api/usuarios/{id}` - Deleta usuário

### Cargos
- `GET /api/cargos/` - Lista cargos
- `GET /api/cargos/{id}` - Obtém cargo
- `POST /api/cargos/` - Cria cargo
- `PUT /api/cargos/{id}` - Atualiza cargo
- `DELETE /api/cargos/{id}` - Deleta cargo

### Departamentos
- `GET /api/departamentos/` - Lista departamentos
- `GET /api/departamentos/{id}` - Obtém departamento
- `POST /api/departamentos/` - Cria departamento
- `PUT /api/departamentos/{id}` - Atualiza departamento
- `DELETE /api/departamentos/{id}` - Deleta departamento

Todos os endpoints (exceto login) requerem autenticação via Bearer Token.

## Banco de Dados

Configure o arquivo `.env` com suas credenciais PostgreSQL:
```env
DATABASE_URL=postgresql://postgres:senha123@localhost:5432/medic
```

Crie o banco de dados:
```sql
CREATE DATABASE medic;
```

Inicialize as tabelas:
```bash
python scripts/init_db.py
```
