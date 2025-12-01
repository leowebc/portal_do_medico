"""
Rotas de Consultas
"""

import random
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.consulta import Consulta
from models.medico import Medico
from models.paciente import Paciente
from schemas.consulta import ConsultaCreate, ConsultaResponse
from .usuarios import Usuario, get_current_user

router = APIRouter()


def _ensure_medico(current_user: Usuario, db: Session) -> Medico:
    papel_nome = (current_user.papel.nome if current_user.papel else "").lower()
    if papel_nome != "medico":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Somente médicos podem criar consultas",
        )

    medico = (
        db.query(Medico)
        .filter(Medico.pessoa_id == current_user.pessoa_id)
        .first()
    )
    if not medico:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Médico não encontrado para o usuário atual",
        )
    return medico


def _ensure_paciente(db: Session, paciente_id: int) -> Paciente:
    paciente = db.query(Paciente).filter(Paciente.id == paciente_id).first()
    if not paciente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paciente não encontrado",
        )
    return paciente


def _generate_unique_code(db: Session) -> int:
    for _ in range(10):
        code = random.randint(1000, 9999)
        exists = db.query(Consulta).filter(Consulta.cod == code).first()
        if not exists:
            return code
    raise HTTPException(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        detail="Não foi possível gerar o código da consulta",
    )


@router.post("/", response_model=ConsultaResponse, status_code=status.HTTP_201_CREATED)
def create_consulta(
    payload: ConsultaCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    medico = _ensure_medico(current_user, db)
    _ensure_paciente(db, payload.paciente_id)

    # Evitar múltiplos registros em sequência para o mesmo vínculo (últimas 2 horas)
    limite_tempo = datetime.utcnow() - timedelta(hours=2)
    existing = (
        db.query(Consulta)
        .filter(
            Consulta.medico_id == medico.id,
            Consulta.paciente_id == payload.paciente_id,
            Consulta.data >= limite_tempo,
        )
        .order_by(Consulta.data.desc())
        .first()
    )
    if existing:
        return ConsultaResponse.model_validate(existing)

    consulta = Consulta(
        cod=_generate_unique_code(db),
        data=datetime.utcnow(),
        tipo=payload.tipo,
        medico_id=medico.id,
        paciente_id=payload.paciente_id,
    )
    db.add(consulta)
    db.commit()
    db.refresh(consulta)
    return ConsultaResponse.model_validate(consulta)


