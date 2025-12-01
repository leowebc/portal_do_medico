"""
Modelo de Consulta
"""

from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer
from sqlalchemy.orm import relationship

from database import Base


class Consulta(Base):
    __tablename__ = "consultas"

    id = Column(Integer, primary_key=True, index=True)
    cod = Column(Integer, nullable=False, unique=True, index=True)
    data = Column(DateTime, nullable=False, default=datetime.utcnow)
    tipo = Column(Integer, nullable=True)
    medico_id = Column("medicos_id", Integer, ForeignKey("medicos.id"), nullable=False)
    paciente_id = Column("pacientes_id", Integer, ForeignKey("pacientes.id"), nullable=False)

    medico = relationship("Medico")
    paciente = relationship("Paciente")


