"""
Schemas de Funcionário
"""

from typing import Optional
from datetime import date, datetime

from pydantic import BaseModel, Field


class FuncionarioBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=100)
    cpf: Optional[str] = Field(None, max_length=14)
    data_nascimento: Optional[date] = None
    sexo: Optional[str] = Field(None, max_length=1)
    telefone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=100)
    endereco: Optional[str] = None
    cargo_id: Optional[int] = Field(None, gt=0)
    departamento_id: Optional[int] = Field(None, gt=0)
    ativo: bool = True


class FuncionarioCreate(FuncionarioBase):
    pass


class FuncionarioUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=100)
    cpf: Optional[str] = Field(None, max_length=14)
    data_nascimento: Optional[date] = None
    sexo: Optional[str] = Field(None, max_length=1)
    telefone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=100)
    endereco: Optional[str] = None
    cargo_id: Optional[int] = Field(None, gt=0)
    departamento_id: Optional[int] = Field(None, gt=0)
    ativo: Optional[bool] = None


class FuncionarioResponse(FuncionarioBase):
    id: int
    pessoa_id: int
    cargo_nome: Optional[str] = None
    departamento_nome: Optional[str] = None
    criado_em: Optional[datetime] = None

    class Config:
        from_attributes = True

