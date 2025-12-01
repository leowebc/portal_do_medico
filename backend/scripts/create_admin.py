"""
Script para criar usuário administrador inicial
Execute: python scripts/create_admin.py
"""

import os
import sys

from sqlalchemy import func

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import SessionLocal  # noqa: E402
from models.papel import Papel  # noqa: E402
from models.pessoa import Pessoa  # noqa: E402
from models.usuario import Usuario  # noqa: E402
from routes.usuarios import get_password_hash  # noqa: E402


def create_admin():
    db = SessionLocal()
    try:
        admin_email = "admin@medic.com"
        admin_papel = (
            db.query(Papel)
            .filter(func.lower(Papel.nome) == "admin")
            .first()
        )
        if not admin_papel:
            admin_papel = Papel(nome="admin", descricao="Administrador do sistema")
            db.add(admin_papel)
            db.commit()
            db.refresh(admin_papel)

        pessoa = (
            db.query(Pessoa)
            .filter(func.lower(Pessoa.email) == admin_email.lower())
            .first()
        )
        if not pessoa:
            pessoa = Pessoa(
                nome="Administrador",
                email=admin_email,
            )
            db.add(pessoa)
            db.commit()
            db.refresh(pessoa)

        existing = db.query(Usuario).filter(Usuario.pessoa_id == pessoa.id).first()
        if existing:
            print("ℹ️  Usuário admin já existe.")
            return
        
        usuario = Usuario(
            pessoa_id=pessoa.id,
            papel_id=admin_papel.id,
            senha_hash=get_password_hash("admin123"),
        )
        db.add(usuario)
        db.commit()

        print("✅ Usuário administrador criado com sucesso!")
        print(f"   Email: {admin_email}")
        print("   Senha: admin123")
        print("   ⚠️  IMPORTANTE: altere a senha após o primeiro login!")
    except Exception as exc:
        db.rollback()
        print(f"❌ Erro ao criar admin: {exc}")
    finally:
        db.close()


if __name__ == "__main__":
    create_admin()

