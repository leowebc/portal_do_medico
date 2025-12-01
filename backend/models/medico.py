"""
Modelo de Médico
"""

from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from database import Base


class Medico(Base):
    __tablename__ = "medicos"

    id = Column(Integer, primary_key=True, index=True)
    crm = Column(String(45), nullable=False, unique=True)
    especialidade_id = Column(
        "especialidades_id", Integer, ForeignKey("especialidades.id"), nullable=True
    )
    pessoa_id = Column("id_pessoa", Integer, ForeignKey("pessoas.id"), nullable=False, unique=True)

    pessoa = relationship("Pessoa", back_populates="medicos")
    especialidade = relationship("Especialidade", lazy="joined")

