"""
Rotas de Pessoas (somente leitura para suporte ao cadastro de usuários)
"""

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from database import get_db
from models.pessoa import Pessoa
from models.usuario import Usuario
from schemas.pessoa import PessoaCreate, PessoaResponse, PessoaUpdate
from .usuarios import get_current_user, ensure_admin

router = APIRouter()


@router.get("/", response_model=List[PessoaResponse])
def list_pessoas(
    search: Optional[str] = None,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    ensure_admin(current_user)

    query = db.query(Pessoa)
    if search:
        like = f"%{search.lower()}%"
        query = query.filter(func.lower(Pessoa.nome).like(like))

    pessoas = query.order_by(Pessoa.nome).limit(limit).all()
    return [PessoaResponse.model_validate(p) for p in pessoas]


@router.get("/{pessoa_id}", response_model=PessoaResponse)
def get_pessoa(
    pessoa_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    ensure_admin(current_user)

    pessoa = db.query(Pessoa).filter(Pessoa.id == pessoa_id).first()
    if not pessoa:
        raise HTTPException(status_code=404, detail="Pessoa não encontrada")
    return PessoaResponse.model_validate(pessoa)


@router.post("/", response_model=PessoaResponse)
def create_pessoa(
    payload: PessoaCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    ensure_admin(current_user)

    # evitar CPF duplicado, se informado
    if payload.cpf:
        cpf_digits = payload.cpf.replace(".", "").replace("-", "")
        exists = (
            db.query(Pessoa)
            .filter(func.replace(func.replace(Pessoa.cpf, ".", ""), "-", "") == cpf_digits)
            .first()
        )
        if exists:
            raise HTTPException(status_code=400, detail="Já existe uma pessoa com este CPF")

    pessoa = Pessoa(**payload.model_dump())
    db.add(pessoa)
    db.commit()
    db.refresh(pessoa)
    return PessoaResponse.model_validate(pessoa)


@router.put("/{pessoa_id}", response_model=PessoaResponse)
def update_pessoa(
    pessoa_id: int,
    payload: PessoaUpdate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    ensure_admin(current_user)

    pessoa = db.query(Pessoa).filter(Pessoa.id == pessoa_id).first()
    if not pessoa:
        raise HTTPException(status_code=404, detail="Pessoa não encontrada")

    update_data = payload.model_dump(exclude_unset=True)
    if "cpf" in update_data and update_data["cpf"]:
        cpf_digits = update_data["cpf"].replace(".", "").replace("-", "")
        exists = (
            db.query(Pessoa)
            .filter(Pessoa.id != pessoa_id)
            .filter(func.replace(func.replace(Pessoa.cpf, ".", ""), "-", "") == cpf_digits)
            .first()
        )
        if exists:
            raise HTTPException(status_code=400, detail="Já existe uma pessoa com este CPF")

    for field, value in update_data.items():
        setattr(pessoa, field, value)

    db.commit()
    db.refresh(pessoa)
    return PessoaResponse.model_validate(pessoa)

