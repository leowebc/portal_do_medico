"""
Modelo de Permissão
"""

from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.orm import relationship

from database import Base


class Permissao(Base):
    __tablename__ = "permissoes"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), unique=True, nullable=False)
    descricao = Column(Text, nullable=True)

    papeis = relationship(
        "PapelPermissao", back_populates="permissao", cascade="all, delete-orphan"
    )


