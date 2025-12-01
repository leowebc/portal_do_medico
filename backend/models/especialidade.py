"""
Modelo de Especialidade
"""

from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from sqlalchemy.sql import func, expression

from database import Base


class Especialidade(Base):
    __tablename__ = "especialidades"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(120), nullable=False, unique=True)
    descricao = Column(Text, nullable=True)
    status = Column(Boolean, nullable=False, default=True, server_default=expression.true())
    criado_em = Column(DateTime, server_default=func.now(), name="criado_em")


