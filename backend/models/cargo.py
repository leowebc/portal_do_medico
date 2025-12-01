"""
Modelo de Cargo
"""

from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Cargo(Base):
    __tablename__ = "cargos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)  # varchar(100) no banco
    descricao = Column(Text, nullable=True)
    departamento_id = Column(Integer, ForeignKey("departamentos.id"), nullable=False)
    criado_em = Column(DateTime, server_default=func.now(), name="criado_em")  # timestamp no banco

    departamento = relationship("Departamento", back_populates="cargos")

