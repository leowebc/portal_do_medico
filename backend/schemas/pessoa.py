"""
Schemas de Pessoa
"""

from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field


class PessoaBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=100)
    cpf: Optional[str] = Field(None, max_length=14)
    data_nascimento: Optional[date] = None
    sexo: Optional[str] = Field(None, max_length=1)
    telefone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=100)
    endereco: Optional[str] = None


class PessoaCreate(PessoaBase):
    pass


class PessoaUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=100)
    cpf: Optional[str] = Field(None, max_length=14)
    data_nascimento: Optional[date] = None
    sexo: Optional[str] = Field(None, max_length=1)
    telefone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=100)
    endereco: Optional[str] = None


class PessoaResponse(PessoaBase):
    id: int
    criado_em: Optional[datetime] = None

    class Config:
        from_attributes = True

