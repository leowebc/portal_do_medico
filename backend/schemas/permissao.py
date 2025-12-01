"""
Schemas de Permissão
"""

from typing import Optional

from pydantic import BaseModel, Field


class PermissaoBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=100)
    descricao: Optional[str] = None


class PermissaoCreate(PermissaoBase):
    ...


class PermissaoUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=100)
    descricao: Optional[str] = None


class PermissaoResponse(PermissaoBase):
    id: int

    class Config:
        from_attributes = True


