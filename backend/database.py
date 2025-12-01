"""
Configuração do Banco de Dados
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

from config import settings

# Obter URL do banco de dados
database_url = settings.get_database_url()

# Configurações específicas por tipo de banco
if "sqlite" in database_url:
    # SQLite
    engine = create_engine(
        database_url,
        connect_args={"check_same_thread": False},
        echo=settings.DEBUG
    )
elif "postgresql" in database_url:
    # PostgreSQL
    engine = create_engine(
        database_url,
        pool_pre_ping=True,  # Verifica conexões antes de usar
        pool_size=10,  # Tamanho do pool de conexões
        max_overflow=20,  # Máximo de conexões extras
        echo=settings.DEBUG  # Log de queries SQL (útil para debug)
    )
else:
    # Outros bancos (MySQL, etc)
    engine = create_engine(
        database_url,
        pool_pre_ping=True,
        echo=settings.DEBUG
    )

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base para modelos
Base = declarative_base()

# Dependency para obter sessão do banco de dados
def get_db():
    """Dependency para obter sessão do banco de dados"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

