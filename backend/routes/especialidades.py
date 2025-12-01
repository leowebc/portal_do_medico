"""
Rotas de Especialidades
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.especialidade import Especialidade
from schemas.especialidade import (
    EspecialidadeCreate,
    EspecialidadeUpdate,
    EspecialidadeResponse,
)

router = APIRouter()


@router.get("/", response_model=List[EspecialidadeResponse])
def list_especialidades(db: Session = Depends(get_db)):
    """Lista todas as especialidades"""
    return db.query(Especialidade).order_by(Especialidade.nome).all()


@router.get("/{especialidade_id}", response_model=EspecialidadeResponse)
def get_especialidade(especialidade_id: int, db: Session = Depends(get_db)):
    """Obtém uma especialidade por ID"""
    especialidade = (
        db.query(Especialidade).filter(Especialidade.id == especialidade_id).first()
    )
    if not especialidade:
        raise HTTPException(status_code=404, detail="Especialidade não encontrada")
    return especialidade


@router.post("/", response_model=EspecialidadeResponse, status_code=201)
def create_especialidade(
    especialidade: EspecialidadeCreate, db: Session = Depends(get_db)
):
    """Cria uma nova especialidade"""
    existing = (
        db.query(Especialidade).filter(Especialidade.nome == especialidade.nome).first()
    )
    if existing:
        raise HTTPException(
            status_code=400, detail="Especialidade com este nome já existe"
        )

    db_especialidade = Especialidade(**especialidade.dict())
    db.add(db_especialidade)
    db.commit()
    db.refresh(db_especialidade)
    return db_especialidade


@router.put("/{especialidade_id}", response_model=EspecialidadeResponse)
def update_especialidade(
    especialidade_id: int,
    especialidade_update: EspecialidadeUpdate,
    db: Session = Depends(get_db),
):
    """Atualiza uma especialidade"""
    db_especialidade = (
        db.query(Especialidade).filter(Especialidade.id == especialidade_id).first()
    )
    if not db_especialidade:
        raise HTTPException(status_code=404, detail="Especialidade não encontrada")

    if (
        especialidade_update.nome
        and especialidade_update.nome != db_especialidade.nome
    ):
        existing = (
            db.query(Especialidade)
            .filter(Especialidade.nome == especialidade_update.nome)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=400, detail="Especialidade com este nome já existe"
            )

    update_data = especialidade_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_especialidade, field, value)

    db.commit()
    db.refresh(db_especialidade)
    return db_especialidade


@router.delete("/{especialidade_id}", status_code=204)
def delete_especialidade(especialidade_id: int, db: Session = Depends(get_db)):
    """Deleta uma especialidade"""
    db_especialidade = (
        db.query(Especialidade).filter(Especialidade.id == especialidade_id).first()
    )
    if not db_especialidade:
        raise HTTPException(status_code=404, detail="Especialidade não encontrada")

    db.delete(db_especialidade)
    db.commit()
    return None


