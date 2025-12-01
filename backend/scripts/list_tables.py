"""
Script para listar tabelas do banco de dados
Execute: python scripts/list_tables.py
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import engine
from sqlalchemy import inspect, text

def list_tables():
    """Lista todas as tabelas do banco de dados"""
    print("🔍 Verificando tabelas do banco de dados...")
    print(f"📍 URL: {engine.url}")
    print()
    
    try:
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        
        if not tables:
            print("⚠️  Nenhuma tabela encontrada no banco de dados")
            return
        
        print(f"✅ Encontradas {len(tables)} tabela(s):\n")
        
        for table_name in tables:
            print(f"📊 Tabela: {table_name}")
            columns = inspector.get_columns(table_name)
            
            if columns:
                print("   Colunas:")
                for col in columns:
                    col_type = str(col['type'])
                    nullable = "NULL" if col['nullable'] else "NOT NULL"
                    default = f" DEFAULT {col['default']}" if col.get('default') else ""
                    print(f"      - {col['name']}: {col_type} {nullable}{default}")
            
            # Contar registros
            with engine.connect() as conn:
                result = conn.execute(text(f"SELECT COUNT(*) FROM {table_name}"))
                count = result.scalar()
                print(f"   Registros: {count}")
            
            print()
        
    except Exception as e:
        print(f"❌ Erro ao listar tabelas: {e}")
        return False
    
    return True

if __name__ == "__main__":
    success = list_tables()
    sys.exit(0 if success else 1)

