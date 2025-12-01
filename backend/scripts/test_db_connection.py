"""
Script para testar a conexão com o banco de dados
Execute: python scripts/test_db_connection.py
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import engine, SessionLocal
from sqlalchemy import text
from config import settings

def test_connection():
    """Testa a conexão com o banco de dados"""
    print("🔍 Testando conexão com o banco de dados...")
    print(f"📍 URL: {settings.get_database_url().replace(settings.DB_PASSWORD or '', '***') if settings.DB_PASSWORD else settings.get_database_url()}")
    print()
    
    try:
        # Testar conexão básica
        with engine.connect() as conn:
            if "postgresql" in settings.get_database_url():
                result = conn.execute(text('SELECT version()'))
                version = result.fetchone()[0]
                print("✅ Conexão com PostgreSQL bem-sucedida!")
                print(f"   Versão: {version.split(',')[0]}")
            elif "sqlite" in settings.get_database_url():
                result = conn.execute(text('SELECT sqlite_version()'))
                version = result.fetchone()[0]
                print("✅ Conexão com SQLite bem-sucedida!")
                print(f"   Versão: {version}")
            
            # Verificar se as tabelas existem
            print("\n📊 Verificando tabelas...")
            if "postgresql" in settings.get_database_url():
                result = conn.execute(text("""
                    SELECT table_name 
                    FROM information_schema.tables 
                    WHERE table_schema = 'public'
                    ORDER BY table_name
                """))
            else:
                result = conn.execute(text("""
                    SELECT name 
                    FROM sqlite_master 
                    WHERE type='table' 
                    ORDER BY name
                """))
            
            tables = [row[0] for row in result.fetchall()]
            if tables:
                print(f"   ✅ {len(tables)} tabela(s) encontrada(s):")
                for table in tables:
                    print(f"      - {table}")
            else:
                print("   ⚠️  Nenhuma tabela encontrada (serão criadas na primeira execução)")
            
            print("\n✅ Teste de conexão concluído com sucesso!")
            return True
            
    except Exception as e:
        print(f"\n❌ Erro na conexão: {e}")
        print("\n💡 Dicas:")
        print("   1. Verifique se o banco de dados está rodando")
        print("   2. Verifique as credenciais no arquivo .env")
        print("   3. Verifique se o banco de dados existe")
        print("   4. Consulte o arquivo SETUP_POSTGRESQL.md para mais informações")
        return False

if __name__ == "__main__":
    success = test_connection()
    sys.exit(0 if success else 1)

