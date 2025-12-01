"""
Modelo de Usuário
"""

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from database import Base


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    pessoa_id = Column("id_pessoa", Integer, ForeignKey("pessoas.id"), nullable=False, unique=True)
    papel_id = Column("id_papel", Integer, ForeignKey("papeis.id"), nullable=False)
    senha_hash = Column("senha", String(255), nullable=False)
    criado_em = Column(DateTime(timezone=True), server_default=func.now(), name="criado_em")

    pessoa = relationship("Pessoa", back_populates="usuarios")
    papel = relationship("Papel", back_populates="usuarios")

