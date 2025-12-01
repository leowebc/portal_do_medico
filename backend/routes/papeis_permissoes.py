"""
Rotas de vínculos entre Papéis e Permissões
"""

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models.papel import Papel
from models.permissao import Permissao
from models.papel_permissao import PapelPermissao
from schemas.papel_permissao import (
    PapelPermissaoCreate,
    PapelPermissaoResponse,
    PapelPermissaoUpdate,
)

router = APIRouter()


@router.get("/", response_model=List[PapelPermissaoResponse])
def list_vinculos(
    papel_id: Optional[int] = Query(None),
    permissao_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
):
    query = (
        db.query(PapelPermissao)
        .options(joinedload(PapelPermissao.papel), joinedload(PapelPermissao.permissao))
        .order_by(PapelPermissao.id)
    )
    if papel_id:
        query = query.filter(PapelPermissao.id_papel == papel_id)
    if permissao_id:
        query = query.filter(PapelPermissao.id_permissao == permissao_id)
    return query.all()


@router.post("/", response_model=PapelPermissaoResponse, status_code=201)
def create_vinculo(payload: PapelPermissaoCreate, db: Session = Depends(get_db)):
    papel = db.query(Papel).filter(Papel.id == payload.id_papel).first()
    if not papel:
        raise HTTPException(status_code=404, detail="Papel não encontrado")

    permissao = db.query(Permissao).filter(Permissao.id == payload.id_permissao).first()
    if not permissao:
        raise HTTPException(status_code=404, detail="Permissão não encontrada")

    exists = (
        db.query(PapelPermissao)
        .filter(
            PapelPermissao.id_papel == payload.id_papel,
            PapelPermissao.id_permissao == payload.id_permissao,
        )
        .first()
    )
    if exists:
        raise HTTPException(status_code=400, detail="Este vínculo já existe")

    db_vinculo = PapelPermissao(**payload.dict())
    db.add(db_vinculo)
    db.commit()
    db.refresh(db_vinculo)
    return (
        db.query(PapelPermissao)
        .options(
            joinedload(PapelPermissao.papel),
            joinedload(PapelPermissao.permissao),
        )
        .filter(PapelPermissao.id == db_vinculo.id)
        .first()
    )


@router.put("/{vinculo_id}", response_model=PapelPermissaoResponse)
def update_vinculo(
    vinculo_id: int, payload: PapelPermissaoUpdate, db: Session = Depends(get_db)
):
    db_vinculo = db.query(PapelPermissao).filter(PapelPermissao.id == vinculo_id).first()
    if not db_vinculo:
        raise HTTPException(status_code=404, detail="Vínculo não encontrado")

    update_data = payload.dict(exclude_unset=True)
    if "id_papel" in update_data:
        papel = db.query(Papel).filter(Papel.id == update_data["id_papel"]).first()
        if not papel:
            raise HTTPException(status_code=404, detail="Papel não encontrado")
    if "id_permissao" in update_data:
        permissao = (
            db.query(Permissao).filter(Permissao.id == update_data["id_permissao"]).first()
        )
        if not permissao:
            raise HTTPException(status_code=404, detail="Permissão não encontrada")

    new_id_papel = update_data.get("id_papel", db_vinculo.id_papel)
    new_id_permissao = update_data.get("id_permissao", db_vinculo.id_permissao)
    exists = (
        db.query(PapelPermissao)
        .filter(
            PapelPermissao.id != vinculo_id,
            PapelPermissao.id_papel == new_id_papel,
            PapelPermissao.id_permissao == new_id_permissao,
        )
        .first()
    )
    if exists:
        raise HTTPException(
            status_code=400,
            detail="Já existe um vínculo para este papel e permissão",
        )

    for field, value in update_data.items():
        setattr(db_vinculo, field, value)

    db.commit()
    db.refresh(db_vinculo)
    return (
        db.query(PapelPermissao)
        .options(
            joinedload(PapelPermissao.papel),
            joinedload(PapelPermissao.permissao),
        )
        .filter(PapelPermissao.id == db_vinculo.id)
        .first()
    )


@router.delete("/{vinculo_id}", status_code=204)
def delete_vinculo(vinculo_id: int, db: Session = Depends(get_db)):
    db_vinculo = db.query(PapelPermissao).filter(PapelPermissao.id == vinculo_id).first()
    if not db_vinculo:
        raise HTTPException(status_code=404, detail="Vínculo não encontrado")

    db.delete(db_vinculo)
    db.commit()
    return None


