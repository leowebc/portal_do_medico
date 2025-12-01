"""
Script para criar o banco de dados no PostgreSQL
Execute: python scripts/create_database.py
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from config import settings

def create_database():
    """Cria o banco de dados se não existir"""
    # Obter configurações do banco
    db_url = settings.get_database_url()
    
    # Se for SQLite, não precisa criar
    if "sqlite" in db_url:
        print("ℹ️  SQLite não requer criação de banco de dados")
        return True
    
    # Extrair informações do PostgreSQL
    if "postgresql://" in db_url:
        # Formato: postgresql://user:password@host:port/dbname
        url_parts = db_url.replace("postgresql://", "").split("/")
        db_name = url_parts[1] if len(url_parts) > 1 else "medic"
        auth_parts = url_parts[0].split("@")
        user_pass = auth_parts[0].split(":")
        host_port = auth_parts[1].split(":") if len(auth_parts) > 1 else ["localhost", "5432"]
        
        db_user = user_pass[0]
        db_password = user_pass[1] if len(user_pass) > 1 else ""
        db_host = host_port[0]
        db_port = host_port[1] if len(host_port) > 1 else "5432"
    else:
        # Usar variáveis individuais
        db_user = settings.DB_USER or "postgres"
        db_password = settings.DB_PASSWORD or "postgres"
        db_host = settings.DB_HOST or "localhost"
        db_port = settings.DB_PORT or 5432
        db_name = settings.DB_NAME or "medic"
    
    print(f"🔍 Tentando criar banco de dados '{db_name}'...")
    print(f"   Host: {db_host}:{db_port}")
    print(f"   Usuário: {db_user}")
    
    try:
        # Conectar ao PostgreSQL (sem especificar o banco de dados)
        conn = psycopg2.connect(
            host=db_host,
            port=db_port,
            user=db_user,
            password=db_password,
            database="postgres"  # Conecta ao banco padrão
        )
        
        # Permitir autocommit para criar banco
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        # Verificar se o banco já existe
        cursor.execute(
            "SELECT 1 FROM pg_catalog.pg_database WHERE datname = %s",
            (db_name,)
        )
        exists = cursor.fetchone()
        
        if exists:
            print(f"✅ Banco de dados '{db_name}' já existe!")
        else:
            # Criar banco de dados
            cursor.execute(f'CREATE DATABASE "{db_name}"')
            print(f"✅ Banco de dados '{db_name}' criado com sucesso!")
        
        cursor.close()
        conn.close()
        return True
        
    except psycopg2.OperationalError as e:
        print(f"❌ Erro ao conectar ao PostgreSQL: {e}")
        print("\n💡 Dicas:")
        print("   1. Verifique se o PostgreSQL está rodando")
        print("   2. Verifique as credenciais no arquivo .env")
        print("   3. Verifique se o usuário 'postgres' tem permissão para criar bancos")
        return False
    except Exception as e:
        print(f"❌ Erro inesperado: {e}")
        return False

if __name__ == "__main__":
    success = create_database()
    sys.exit(0 if success else 1)

