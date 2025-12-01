"""
Rotas de Funcionários
"""

import re
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models.funcionario import Funcionario
from models.pessoa import Pessoa
from models.medico import Medico
from models.paciente import Paciente
from models.cargo import Cargo
from models.departamento import Departamento
from schemas.funcionario import (
    FuncionarioCreate,
    FuncionarioUpdate,
    FuncionarioResponse,
)

router = APIRouter()


def _normalize_cpf(value: str | None) -> str | None:
    if not value:
        return None
    digits = re.sub(r"\D", "", value)
    return digits or None


def _format_cpf(value: str | None) -> str | None:
    if not value:
        return None
    digits = value.zfill(11)[:11]
    return f"{digits[:3]}.{digits[3:6]}.{digits[6:9]}-{digits[9:]}"


def _serialize_funcionario(funcionario: Funcionario) -> FuncionarioResponse:
    pessoa = funcionario.pessoa
    return FuncionarioResponse(
        id=funcionario.id,
        pessoa_id=pessoa.id,
        nome=pessoa.nome,
        cpf=_format_cpf(pessoa.cpf),
        data_nascimento=pessoa.data_nascimento,
        sexo=pessoa.sexo,
        telefone=pessoa.telefone,
        email=pessoa.email,
        endereco=pessoa.endereco,
        cargo_id=funcionario.cargo_id,
        departamento_id=funcionario.departamento_id,
        cargo_nome=funcionario.cargo.nome if funcionario.cargo else None,
        departamento_nome=funcionario.departamento.nome if funcionario.departamento else None,
        ativo=funcionario.ativo,
        criado_em=funcionario.criado_em,
    )


def _load_relations(query):
    return query.options(
        joinedload(Funcionario.pessoa),
        joinedload(Funcionario.cargo),
        joinedload(Funcionario.departamento),
    )


def _assert_cargo_departamento(db: Session, cargo_id: int | None, departamento_id: int | None):
    if cargo_id:
        cargo = db.query(Cargo).filter(Cargo.id == cargo_id).first()
        if not cargo:
            raise HTTPException(status_code=404, detail="Cargo não encontrado")
    if departamento_id:
        departamento = db.query(Departamento).filter(Departamento.id == departamento_id).first()
        if not departamento:
            raise HTTPException(status_code=404, detail="Departamento não encontrado")


def _cleanup_pessoa_if_orphan(db: Session, pessoa: Pessoa):
    has_medico = db.query(Medico).filter(Medico.pessoa_id == pessoa.id).count()
    has_paciente = db.query(Paciente).filter(Paciente.pessoa_id == pessoa.id).count()
    has_funcionario = db.query(Funcionario).filter(Funcionario.pessoa_id == pessoa.id).count()
    if has_medico == 0 and has_paciente == 0 and has_funcionario == 0:
        db.delete(pessoa)


@router.get("/", response_model=List[FuncionarioResponse])
def list_funcionarios(db: Session = Depends(get_db)):
    funcionarios = (
        _load_relations(db.query(Funcionario))
        .join(Pessoa)
        .order_by(Pessoa.nome)
        .all()
    )
    return [_serialize_funcionario(f) for f in funcionarios]


@router.get("/{funcionario_id}", response_model=FuncionarioResponse)
def get_funcionario(funcionario_id: int, db: Session = Depends(get_db)):
    funcionario = (
        _load_relations(db.query(Funcionario))
        .filter(Funcionario.id == funcionario_id)
        .first()
    )
    if not funcionario:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")
    return _serialize_funcionario(funcionario)


@router.post("/", response_model=FuncionarioResponse, status_code=201)
def create_funcionario(payload: FuncionarioCreate, db: Session = Depends(get_db)):
    cpf_normalized = _normalize_cpf(payload.cpf)

    pessoa = None
    if cpf_normalized:
        pessoa = db.query(Pessoa).filter(Pessoa.cpf == cpf_normalized).first()
        if pessoa and pessoa.pacientes:
            raise HTTPException(status_code=400, detail="CPF já cadastrado como paciente")
        if pessoa and pessoa.medicos:
            raise HTTPException(status_code=400, detail="CPF já cadastrado como médico")
        if pessoa and pessoa.funcionarios:
            raise HTTPException(status_code=400, detail="Funcionário com este CPF já existe")

    if not pessoa:
        pessoa = Pessoa(
            nome=payload.nome,
            cpf=cpf_normalized,
            data_nascimento=payload.data_nascimento,
            sexo=payload.sexo,
            telefone=payload.telefone,
            email=payload.email,
            endereco=payload.endereco,
        )
        db.add(pessoa)
        db.flush()
    else:
        pessoa.nome = payload.nome
        pessoa.data_nascimento = payload.data_nascimento
        pessoa.sexo = payload.sexo
        pessoa.telefone = payload.telefone
        pessoa.email = payload.email
        pessoa.endereco = payload.endereco

    _assert_cargo_departamento(db, payload.cargo_id, payload.departamento_id)

    funcionario = Funcionario(
        pessoa_id=pessoa.id,
        cargo_id=payload.cargo_id,
        departamento_id=payload.departamento_id,
        ativo=payload.ativo,
    )
    db.add(funcionario)
    db.commit()
    db.refresh(funcionario)
    return get_funcionario(funcionario.id, db)


@router.put("/{funcionario_id}", response_model=FuncionarioResponse)
def update_funcionario(funcionario_id: int, payload: FuncionarioUpdate, db: Session = Depends(get_db)):
    funcionario = (
        _load_relations(db.query(Funcionario))
        .filter(Funcionario.id == funcionario_id)
        .first()
    )
    if not funcionario:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")

    pessoa = funcionario.pessoa
    if payload.cpf is not None:
        cpf_normalized = _normalize_cpf(payload.cpf)
        if cpf_normalized:
            other = (
                db.query(Pessoa)
                .filter(Pessoa.cpf == cpf_normalized, Pessoa.id != pessoa.id)
                .first()
            )
            if other:
                raise HTTPException(status_code=400, detail="CPF já utilizado por outra pessoa")
            pessoa.cpf = cpf_normalized
        else:
            pessoa.cpf = None

    if payload.nome is not None:
        pessoa.nome = payload.nome
    if payload.data_nascimento is not None:
        pessoa.data_nascimento = payload.data_nascimento
    if payload.sexo is not None:
        pessoa.sexo = payload.sexo
    if payload.telefone is not None:
        pessoa.telefone = payload.telefone
    if payload.email is not None:
        pessoa.email = payload.email
    if payload.endereco is not None:
        pessoa.endereco = payload.endereco

    if payload.cargo_id is not None or payload.departamento_id is not None:
        _assert_cargo_departamento(db, payload.cargo_id, payload.departamento_id)
        if payload.cargo_id is not None:
            funcionario.cargo_id = payload.cargo_id
        if payload.departamento_id is not None:
            funcionario.departamento_id = payload.departamento_id

    if payload.ativo is not None:
        funcionario.ativo = payload.ativo

    db.commit()
    return get_funcionario(funcionario.id, db)


@router.delete("/{funcionario_id}", status_code=204)
def delete_funcionario(funcionario_id: int, db: Session = Depends(get_db)):
    funcionario = (
        _load_relations(db.query(Funcionario))
        .filter(Funcionario.id == funcionario_id)
        .first()
    )
    if not funcionario:
        raise HTTPException(status_code=404, detail="Funcionário não encontrado")

    pessoa = funcionario.pessoa
    db.delete(funcionario)
    db.flush()

    _cleanup_pessoa_if_orphan(db, pessoa)

    db.commit()
    return None

