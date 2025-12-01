"""
Schemas de Usuário
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field

from schemas.papel import PapelResponse
from schemas.pessoa import PessoaResponse


class UsuarioBase(BaseModel):
    pessoa_id: int = Field(..., gt=0)
    papel_id: int = Field(..., gt=0)


class UsuarioCreate(UsuarioBase):
    senha: str = Field(..., min_length=6)


class UsuarioUpdate(BaseModel):
    pessoa_id: Optional[int] = Field(None, gt=0)
    papel_id: Optional[int] = Field(None, gt=0)
    senha: Optional[str] = Field(None, min_length=6)


class UsuarioResponse(BaseModel):
    id: int
    pessoa_id: int
    papel_id: int
    criado_em: Optional[datetime] = None
    pessoa: Optional[PessoaResponse] = None
    papel: Optional[PapelResponse] = None
    permissoes: list[str] = []

    class Config:
        from_attributes = True


class UsuarioLogin(BaseModel):
    email: EmailStr
    senha: str


class TokenResponse(BaseModel):
    token: str
    usuario: UsuarioResponse

