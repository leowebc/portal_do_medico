"""
Modelo de Departamento
"""

from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class Departamento(Base):
    __tablename__ = "departamentos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(100), nullable=False)  # varchar(100) no banco
    descricao = Column(Text, nullable=True)
    criado_em = Column(DateTime, server_default=func.now(), name="criado_em")  # timestamp no banco

    cargos = relationship("Cargo", back_populates="departamento", cascade="all, delete-orphan")

