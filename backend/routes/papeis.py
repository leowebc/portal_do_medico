"""
Rotas de Papéis
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from database import get_db
from models.papel import Papel
from schemas.papel import PapelCreate, PapelResponse, PapelUpdate

router = APIRouter()


@router.get("/", response_model=List[PapelResponse])
def list_papeis(
    search: str | None = Query(default=None, description="Filtrar por nome"),
    db: Session = Depends(get_db),
):
    query = db.query(Papel)
    if search:
        query = query.filter(Papel.nome.ilike(f"%{search}%"))
    return query.order_by(Papel.nome).all()


@router.get("/{papel_id}", response_model=PapelResponse)
def get_papel(papel_id: int, db: Session = Depends(get_db)):
    papel = db.query(Papel).filter(Papel.id == papel_id).first()
    if not papel:
        raise HTTPException(status_code=404, detail="Papel não encontrado")
    return papel


@router.post("/", response_model=PapelResponse, status_code=201)
def create_papel(papel: PapelCreate, db: Session = Depends(get_db)):
    exists = db.query(Papel).filter(Papel.nome == papel.nome).first()
    if exists:
        raise HTTPException(status_code=400, detail="Já existe um papel com este nome")
    db_papel = Papel(**papel.dict())
    db.add(db_papel)
    db.commit()
    db.refresh(db_papel)
    return db_papel


@router.put("/{papel_id}", response_model=PapelResponse)
def update_papel(papel_id: int, payload: PapelUpdate, db: Session = Depends(get_db)):
    db_papel = db.query(Papel).filter(Papel.id == papel_id).first()
    if not db_papel:
        raise HTTPException(status_code=404, detail="Papel não encontrado")

    update_data = payload.dict(exclude_unset=True)
    if "nome" in update_data and update_data["nome"] != db_papel.nome:
        exists = db.query(Papel).filter(Papel.nome == update_data["nome"]).first()
        if exists:
            raise HTTPException(status_code=400, detail="Já existe um papel com este nome")

    for field, value in update_data.items():
        setattr(db_papel, field, value)

    db.commit()
    db.refresh(db_papel)
    return db_papel


@router.delete("/{papel_id}", status_code=204)
def delete_papel(papel_id: int, db: Session = Depends(get_db)):
    db_papel = db.query(Papel).filter(Papel.id == papel_id).first()
    if not db_papel:
        raise HTTPException(status_code=404, detail="Papel não encontrado")

    db.delete(db_papel)
    db.commit()
    return None


