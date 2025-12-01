"""
Modelo de Paciente
"""

from sqlalchemy import Column, Integer, ForeignKey
from sqlalchemy.orm import relationship

from database import Base


class Paciente(Base):
    __tablename__ = "pacientes"

    id = Column(Integer, primary_key=True, index=True)
    pessoa_id = Column("id_pessoa", Integer, ForeignKey("pessoas.id"), nullable=False, unique=True)

    pessoa = relationship("Pessoa", back_populates="pacientes")

