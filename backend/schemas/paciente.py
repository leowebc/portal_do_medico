"""
Schemas de Paciente
"""

from datetime import date
from typing import Optional

from pydantic import BaseModel, Field


class PacienteBase(BaseModel):
    nome: str = Field(..., min_length=1, max_length=100)
    cpf: Optional[str] = Field(None, max_length=14)
    data_nascimento: Optional[date] = None
    sexo: Optional[str] = Field(None, max_length=1)
    telefone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=100)
    endereco: Optional[str] = None


class PacienteCreate(PacienteBase):
    pass


class PacienteUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, max_length=100)
    cpf: Optional[str] = Field(None, max_length=14)
    data_nascimento: Optional[date] = None
    sexo: Optional[str] = Field(None, max_length=1)
    telefone: Optional[str] = Field(None, max_length=20)
    email: Optional[str] = Field(None, max_length=100)
    endereco: Optional[str] = None


class PacienteResponse(PacienteBase):
    id: int
    pessoa_id: int

    class Config:
        from_attributes = True

