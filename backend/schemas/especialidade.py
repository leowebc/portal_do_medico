"""
Schemas de Especialidade
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class EspecialidadeBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=120)
    descricao: Optional[str] = None
    status: bool = True


class EspecialidadeCreate(EspecialidadeBase):
    pass


class EspecialidadeUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=120)
    descricao: Optional[str] = None
    status: Optional[bool] = None


class EspecialidadeResponse(EspecialidadeBase):
    id: int
    criado_em: Optional[datetime] = None

    class Config:
        from_attributes = True


