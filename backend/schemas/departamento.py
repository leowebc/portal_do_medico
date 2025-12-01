"""
Schemas de Departamento
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class DepartamentoBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=100)
    descricao: Optional[str] = None

class DepartamentoCreate(DepartamentoBase):
    pass

class DepartamentoUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=100)
    descricao: Optional[str] = None

class DepartamentoResponse(DepartamentoBase):
    id: int
    criado_em: Optional[datetime] = None
    
    class Config:
        from_attributes = True

