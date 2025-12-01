"""
Schemas de Médico
"""

from datetime import date
from typing import Optional

from pydantic import BaseModel, Field


class MedicoBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=100)
    crm: str = Field(..., min_length=3, max_length=45)
    cpf: Optional[str] = Field(None, max_length=14)
    data_nascimento: Optional[date] = None
    sexo: Optional[str] = Field(None, max_length=1)
    telefone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=100)
    endereco: Optional[str] = None
    especialidade_id: Optional[int] = Field(None, gt=0)
    especialidade: Optional[str] = Field(None, max_length=120)


class MedicoCreate(MedicoBase):
    pass


class MedicoUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=100)
    crm: Optional[str] = Field(None, min_length=3, max_length=45)
    cpf: Optional[str] = Field(None, max_length=14)
    data_nascimento: Optional[date] = None
    sexo: Optional[str] = Field(None, max_length=1)
    telefone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=100)
    endereco: Optional[str] = None
    especialidade_id: Optional[int] = Field(None, gt=0)
    especialidade: Optional[str] = Field(None, max_length=120)


class MedicoResponse(MedicoBase):
    id: int
    pessoa_id: int

    class Config:
        from_attributes = True

