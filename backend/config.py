"""
Configurações do Backend
"""

from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Servidor
    HOST: str = "0.0.0.0"
    PORT: int = 8001
    DEBUG: bool = True
    
    # Banco de Dados
    # Para SQLite: sqlite:///./medic.db
    # Para PostgreSQL: postgresql://usuario:senha@localhost:5432/nome_banco
    DATABASE_URL: str = "sqlite:///./medic.db"
    
    # Configurações específicas do PostgreSQL (opcional, pode usar DATABASE_URL completo)
    DB_HOST: Optional[str] = "localhost"
    DB_PORT: Optional[int] = 5432
    DB_USER: Optional[str] = "postgres"
    DB_PASSWORD: Optional[str] = "senha123"
    DB_NAME: Optional[str] = "medic"
    
    # JWT
    SECRET_KEY: str = "sua-chave-secreta-super-segura-aqui-mude-em-producao"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 horas
    
    class Config:
        env_file = ".env"
        case_sensitive = True
    
    def get_database_url(self) -> str:
        """Retorna a URL do banco de dados"""
        # Se DATABASE_URL estiver definido e não for o padrão SQLite, usa ele
        # Isso permite sobrescrever via .env
        if self.DATABASE_URL and self.DATABASE_URL != "sqlite:///./medic.db":
            return self.DATABASE_URL
        
        # Se não, tenta montar a URL a partir das variáveis individuais
        # (útil quando DATABASE_URL não está definido mas as variáveis estão)
        if self.DB_USER and self.DB_PASSWORD and self.DB_NAME:
            # Se as variáveis individuais estão definidas, monta a URL PostgreSQL
            return f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        
        # Fallback para SQLite (padrão)
        return self.DATABASE_URL or "sqlite:///./medic.db"

settings = Settings()

