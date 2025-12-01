"""
Rotas de Permissões
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from database import get_db
from models.permissao import Permissao
from schemas.permissao import (
    PermissaoCreate,
    PermissaoResponse,
    PermissaoUpdate,
)

router = APIRouter()


@router.get("/", response_model=List[PermissaoResponse])
def list_permissoes(
    search: str | None = Query(default=None, description="Filtrar por nome"),
    db: Session = Depends(get_db),
):
    query = db.query(Permissao)
    if search:
        query = query.filter(Permissao.nome.ilike(f"%{search}%"))
    return query.order_by(Permissao.nome).all()


@router.get("/{permissao_id}", response_model=PermissaoResponse)
def get_permissao(permissao_id: int, db: Session = Depends(get_db)):
    permissao = db.query(Permissao).filter(Permissao.id == permissao_id).first()
    if not permissao:
        raise HTTPException(status_code=404, detail="Permissão não encontrada")
    return permissao


@router.post("/", response_model=PermissaoResponse, status_code=201)
def create_permissao(permissao: PermissaoCreate, db: Session = Depends(get_db)):
    exists = db.query(Permissao).filter(Permissao.nome == permissao.nome).first()
    if exists:
        raise HTTPException(status_code=400, detail="Permissão com este nome já existe")
    db_perm = Permissao(**permissao.dict())
    db.add(db_perm)
    db.commit()
    db.refresh(db_perm)
    return db_perm


@router.put("/{permissao_id}", response_model=PermissaoResponse)
def update_permissao(
    permissao_id: int, payload: PermissaoUpdate, db: Session = Depends(get_db)
):
    db_perm = db.query(Permissao).filter(Permissao.id == permissao_id).first()
    if not db_perm:
        raise HTTPException(status_code=404, detail="Permissão não encontrada")

    update_data = payload.dict(exclude_unset=True)
    if "nome" in update_data and update_data["nome"] != db_perm.nome:
        exists = db.query(Permissao).filter(Permissao.nome == update_data["nome"]).first()
        if exists:
            raise HTTPException(status_code=400, detail="Permissão com este nome já existe")

    for field, value in update_data.items():
        setattr(db_perm, field, value)

    db.commit()
    db.refresh(db_perm)
    return db_perm


@router.delete("/{permissao_id}", status_code=204)
def delete_permissao(permissao_id: int, db: Session = Depends(get_db)):
    db_perm = db.query(Permissao).filter(Permissao.id == permissao_id).first()
    if not db_perm:
        raise HTTPException(status_code=404, detail="Permissão não encontrada")

    db.delete(db_perm)
    db.commit()
    return None


