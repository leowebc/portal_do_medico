"""
Modelo de Funcionário
"""

from sqlalchemy import Boolean, Column, ForeignKey, Integer, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from database import Base


class Funcionario(Base):
    __tablename__ = "funcionarios"

    id = Column(Integer, primary_key=True, index=True)
    pessoa_id = Column("id_pessoa", Integer, ForeignKey("pessoas.id"), nullable=False, unique=True)
    cargo_id = Column("id_cargo", Integer, ForeignKey("cargos.id"), nullable=True)
    departamento_id = Column("id_departamento", Integer, ForeignKey("departamentos.id"), nullable=True)
    ativo = Column(Boolean, nullable=False, default=True, server_default="true")
    criado_em = Column(DateTime, server_default=func.now(), name="criado_em")

    pessoa = relationship("Pessoa", back_populates="funcionarios", lazy="joined")
    cargo = relationship("Cargo", lazy="joined")
    departamento = relationship("Departamento", lazy="joined")

