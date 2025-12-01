"""
Schemas de Papel
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class PapelBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=50)
    descricao: Optional[str] = None


class PapelCreate(PapelBase):
    ...


class PapelUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=50)
    descricao: Optional[str] = None


class PapelResponse(PapelBase):
    id: int
    criado_em: Optional[datetime] = None

    class Config:
        from_attributes = True


