"""
Migração auxiliar para alinhar a tabela 'pessoas' com o modelo vigente.

Execute: python scripts/migrate_pessoas.py
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import inspect, text  # noqa: E402

from database import engine  # noqa: E402


def migrate_pessoas():
    inspector = inspect(engine)
    table_name = "pessoas"

    if table_name not in inspector.get_table_names():
        print("⚠️  Tabela 'pessoas' não encontrada. Nenhuma alteração realizada.")
        return True

    existing_columns = {col["name"] for col in inspector.get_columns(table_name)}
    print(f"🔎 Colunas atuais de 'pessoas': {sorted(existing_columns)}")
    statements = []

    if "sexo" not in existing_columns:
        statements.append(
            text(
                "ALTER TABLE pessoas "
                "ADD COLUMN sexo VARCHAR(1)"
            )
        )

    if not statements:
        print("✅ Tabela 'pessoas' já está alinhada.")
        return True

    with engine.begin() as conn:
        for stmt in statements:
            conn.execute(stmt)

    print("✅ Migração concluída com sucesso.")
    return True


if __name__ == "__main__":
    success = migrate_pessoas()
    sys.exit(0 if success else 1)

