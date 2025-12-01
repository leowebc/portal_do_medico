"""
Backend Principal - API FastAPI
Sistema Médico - Portal de Gestão
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from database import engine, Base
from routes import cargos, consultas, departamentos, especialidades, funcionarios, medicos, pacientes, permissoes, papeis, papeis_permissoes, pessoas, usuarios
from config import settings

# Importar modelos para criar tabelas (isso força o SQLAlchemy a registrar os modelos)
from models.cargo import Cargo
from models.departamento import Departamento
from models.especialidade import Especialidade
from models.funcionario import Funcionario
from models.medico import Medico
from models.consulta import Consulta
from models.paciente import Paciente
from models.papel import Papel
from models.permissao import Permissao
from models.papel_permissao import PapelPermissao
from models.pessoa import Pessoa

# Criar tabelas (apenas se o banco existir)
try:
    Base.metadata.create_all(bind=engine)
    print("✅ Tabelas verificadas/criadas com sucesso")
except Exception as e:
    print(f"⚠️  Aviso: Não foi possível criar as tabelas: {e}")
    print("💡 Execute: python scripts/create_database.py para criar o banco de dados")

# Inicializar FastAPI
app = FastAPI(
    title="Sistema Médico API",
    description="API para gestão de sistema médico",
    version="1.0.0"
)

# CORS - Permitir requisições do frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permite todas as origens para desenvolvimento
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency para obter DB session (já definida nas rotas, mas podemos manter aqui se necessário)

# Incluir rotas
app.include_router(cargos.router, prefix="/api/cargos", tags=["cargos"])
app.include_router(departamentos.router, prefix="/api/departamentos", tags=["departamentos"])
app.include_router(especialidades.router, prefix="/api/especialidades", tags=["especialidades"])
app.include_router(funcionarios.router, prefix="/api/funcionarios", tags=["funcionarios"])
app.include_router(pessoas.router, prefix="/api/pessoas", tags=["pessoas"])
app.include_router(usuarios.router, prefix="/api/usuarios", tags=["usuarios"])
app.include_router(medicos.router, prefix="/api/medicos", tags=["medicos"])
app.include_router(pacientes.router, prefix="/api/pacientes", tags=["pacientes"])
app.include_router(consultas.router, prefix="/api/consultas", tags=["consultas"])
app.include_router(permissoes.router, prefix="/api/permissoes", tags=["permissoes"])
app.include_router(papeis.router, prefix="/api/papeis", tags=["papeis"])
app.include_router(
    papeis_permissoes.router,
    prefix="/api/papeis-permissoes",
    tags=["papeis_permissoes"],
)

@app.get("/")
def root():
    return {"message": "Sistema Médico API", "version": "1.0.0"}

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    uvicorn.run(
        app,
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG
    )

