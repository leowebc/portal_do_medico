"""
Migração auxiliar para alinhar a tabela 'especialidades' ao novo modelo.

Execute: python scripts/migrate_especialidades.py
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import inspect, text  # noqa: E402

from database import engine  # noqa: E402
from models.especialidade import Especialidade  # noqa: E402


def ensure_especialidades_table():
    inspector = inspect(engine)
    table_name = Especialidade.__tablename__

    if table_name not in inspector.get_table_names():
        print(f"🔧 Tabela '{table_name}' não existe. Criando...")
        Especialidade.__table__.create(bind=engine, checkfirst=True)
        print("✅ Tabela criada com sucesso.")
        return

    existing_columns = {col["name"] for col in inspector.get_columns(table_name)}
    print(f"🔎 Colunas atuais da tabela '{table_name}': {sorted(existing_columns)}")
    statements = []

    if "status" not in existing_columns:
        statements.append(
            text(
                "ALTER TABLE especialidades "
                "ADD COLUMN status BOOLEAN NOT NULL DEFAULT TRUE"
            )
        )

    if "criado_em" not in existing_columns:
        statements.append(
            text(
                "ALTER TABLE especialidades "
                "ADD COLUMN criado_em TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP"
            )
        )

    if not statements:
        print("✅ Tabela 'especialidades' já está alinhada ao modelo.")
        return

    with engine.begin() as conn:
        for stmt in statements:
            conn.execute(stmt)

    print("✅ Migração concluída com sucesso.")


if __name__ == "__main__":
    try:
        ensure_especialidades_table()
        sys.exit(0)
    except Exception as exc:
        print(f"❌ Falha ao migrar tabela 'especialidades': {exc}")
        sys.exit(1)

