"""
Schemas de Consulta
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ConsultaCreate(BaseModel):
    paciente_id: int = Field(..., gt=0)
    tipo: Optional[int] = Field(None, ge=0)


class ConsultaResponse(BaseModel):
    id: int
    cod: int
    data: datetime
    tipo: Optional[int] = None
    medico_id: int
    paciente_id: int

    class Config:
        from_attributes = True


