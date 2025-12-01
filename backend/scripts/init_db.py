"""
Script para inicializar o banco de dados (criar tabelas)
Execute: python scripts/init_db.py
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import Base, engine
from models import Usuario, Cargo, Departamento, Especialidade, Pessoa, Medico, Paciente, Funcionario

def init_db():
    """Cria todas as tabelas no banco de dados"""
    print("🔧 Inicializando banco de dados...")
    print(f"📍 URL: {engine.url}")
    print()
    
    try:
        # Criar todas as tabelas
        Base.metadata.create_all(bind=engine)
        print("✅ Tabelas criadas com sucesso!")
        print()
        print("📊 Tabelas criadas:")
        for table in Base.metadata.tables.keys():
            print(f"   - {table}")
        print()
        print("💡 Próximo passo: Execute 'python scripts/create_admin.py' para criar o usuário administrador")
        return True
    except Exception as e:
        print(f"❌ Erro ao criar tabelas: {e}")
        print("\n💡 Dicas:")
        print("   1. Verifique se o banco de dados está rodando")
        print("   2. Verifique as credenciais no arquivo .env")
        print("   3. Verifique se o banco de dados existe")
        return False

if __name__ == "__main__":
    success = init_db()
    sys.exit(0 if success else 1)

