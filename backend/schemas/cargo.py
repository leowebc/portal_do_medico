"""
Schemas de Cargo
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from schemas.departamento import DepartamentoResponse

class CargoBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=100)
    descricao: Optional[str] = None

class CargoCreate(CargoBase):
    departamento_id: int = Field(..., gt=0)

class CargoUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=100)
    descricao: Optional[str] = None
    departamento_id: Optional[int] = Field(None, gt=0)

class CargoResponse(CargoBase):
    id: int
    departamento_id: int
    criado_em: Optional[datetime] = None
    departamento: Optional[DepartamentoResponse] = None
    
    class Config:
        from_attributes = True

