"""
Modelo de Papel
"""

from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class Papel(Base):
    __tablename__ = "papeis"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(50), unique=True, nullable=False)
    descricao = Column(Text, nullable=True)
    criado_em = Column(DateTime, server_default=func.now(), name="criado_em")

    permissoes = relationship(
        "PapelPermissao", back_populates="papel", cascade="all, delete-orphan"
    )
    usuarios = relationship("Usuario", back_populates="papel")


