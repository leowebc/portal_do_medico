"""
Modelo de Pessoa
"""

from sqlalchemy import Column, Integer, String, Text, Date, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from database import Base


class Pessoa(Base):
    __tablename__ = "pessoas"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)
    cpf = Column(String(14), unique=True, nullable=True, index=True)
    telefone = Column(String(20), nullable=True)
    email = Column(String(100), nullable=True)
    endereco = Column(Text, nullable=True)
    data_nascimento = Column(Date, nullable=True)
    sexo = Column(String(1), nullable=True)
    criado_em = Column(DateTime, server_default=func.now(), name="criado_em")

    medicos = relationship(
        "Medico", back_populates="pessoa", cascade="all, delete-orphan"
    )
    pacientes = relationship(
        "Paciente", back_populates="pessoa", cascade="all, delete-orphan"
    )
    funcionarios = relationship(
        "Funcionario", back_populates="pessoa", cascade="all, delete-orphan"
    )
    usuarios = relationship(
        "Usuario", back_populates="pessoa", cascade="all, delete-orphan"
    )

