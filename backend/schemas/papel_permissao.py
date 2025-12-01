"""
Schemas da relação Papel <-> Permissão
"""

from typing import Optional

from pydantic import BaseModel, Field

from .papel import PapelResponse
from .permissao import PermissaoResponse


class PapelPermissaoBase(BaseModel):
    id_papel: int = Field(..., gt=0)
    id_permissao: int = Field(..., gt=0)


class PapelPermissaoCreate(PapelPermissaoBase):
    ...


class PapelPermissaoUpdate(BaseModel):
    id_papel: Optional[int] = Field(None, gt=0)
    id_permissao: Optional[int] = Field(None, gt=0)


class PapelPermissaoResponse(PapelPermissaoBase):
    id: int
    papel: Optional[PapelResponse] = None
    permissao: Optional[PermissaoResponse] = None

    class Config:
        from_attributes = True


