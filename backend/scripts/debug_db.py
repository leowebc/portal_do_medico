"""
Script para diagnosticar problemas com o banco de dados
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import engine, Base
from models.cargo import Cargo
from models.departamento import Departamento
from config import settings

def debug_db():
    print("🔍 Diagnosticando banco de dados...")
    print(f"📍 URL: {settings.get_database_url()}")
    print()
    
    # Testar conexão
    try:
        with engine.connect() as conn:
            print("✅ Conexão com banco estabelecida")
            
            # Verificar se as tabelas existem
            inspector = engine.dialect.get_inspector(engine)
            tables = inspector.get_table_names()
            print(f"📊 Tabelas encontradas: {tables}")
            
            if 'cargos' not in tables:
                print("⚠️  Tabela 'cargos' não existe. Criando...")
                Base.metadata.create_all(bind=engine, tables=[Cargo.__table__])
                print("✅ Tabela 'cargos' criada")
            
            if 'departamentos' not in tables:
                print("⚠️  Tabela 'departamentos' não existe. Criando...")
                Base.metadata.create_all(bind=engine, tables=[Departamento.__table__])
                print("✅ Tabela 'departamentos' criada")
            
            # Testar query
            from sqlalchemy.orm import Session
            from database import SessionLocal
            db = SessionLocal()
            try:
                count = db.query(Cargo).count()
                print(f"✅ Query de teste OK - Cargos no banco: {count}")
            except Exception as e:
                print(f"❌ Erro ao fazer query: {e}")
            finally:
                db.close()
                
    except Exception as e:
        print(f"❌ Erro na conexão: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    return True

if __name__ == "__main__":
    success = debug_db()
    sys.exit(0 if success else 1)

