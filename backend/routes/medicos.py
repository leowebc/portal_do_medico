"""
Rotas de Médicos
"""

import re
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models.medico import Medico
from models.pessoa import Pessoa
from models.paciente import Paciente
from models.especialidade import Especialidade
from schemas.medico import MedicoCreate, MedicoUpdate, MedicoResponse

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


def _resolve_especialidade(db: Session, payload: MedicoCreate | MedicoUpdate) -> Especialidade | None:
    if getattr(payload, "especialidade_id", None):
        especialidade = (
            db.query(Especialidade)
            .filter(Especialidade.id == payload.especialidade_id)
            .first()
        )
        if not especialidade:
            raise HTTPException(status_code=404, detail="Especialidade não encontrada")
        return especialidade

    nome = getattr(payload, "especialidade", None)
    if nome:
        especialidade = (
            db.query(Especialidade)
            .filter(func.lower(Especialidade.nome) == nome.lower())
            .first()
        )
        if not especialidade:
            raise HTTPException(
                status_code=404, detail="Especialidade não encontrada pelo nome informado"
            )
        return especialidade

    return None


def _serialize_medico(medico: Medico) -> MedicoResponse:
    pessoa = medico.pessoa
    return MedicoResponse(
        id=medico.id,
        pessoa_id=pessoa.id,
        nome=pessoa.nome,
        crm=medico.crm,
        cpf=_format_cpf(pessoa.cpf),
        data_nascimento=pessoa.data_nascimento,
        sexo=pessoa.sexo,
        telefone=pessoa.telefone,
        email=pessoa.email,
        endereco=pessoa.endereco,
        especialidade_id=medico.especialidade_id,
        especialidade=medico.especialidade.nome if medico.especialidade else None,
    )


def _cleanup_pessoa_if_orphan(db: Session, pessoa: Pessoa):
    has_medicos = (
        db.query(Medico).filter(Medico.pessoa_id == pessoa.id).count()
    )
    has_pacientes = (
        db.query(Paciente).filter(Paciente.pessoa_id == pessoa.id).count()
    )
    if has_medicos == 0 and has_pacientes == 0:
        db.delete(pessoa)


@router.get("/", response_model=List[MedicoResponse])
def list_medicos(db: Session = Depends(get_db)):
    medicos = (
        db.query(Medico)
        .join(Pessoa)
        .options(joinedload(Medico.pessoa), joinedload(Medico.especialidade))
        .order_by(Pessoa.nome)
        .all()
    )
    return [_serialize_medico(m) for m in medicos]


@router.get("/{medico_id}", response_model=MedicoResponse)
def get_medico(medico_id: int, db: Session = Depends(get_db)):
    medico = (
        db.query(Medico)
        .options(joinedload(Medico.pessoa), joinedload(Medico.especialidade))
        .filter(Medico.id == medico_id)
        .first()
    )
    if not medico:
        raise HTTPException(status_code=404, detail="Médico não encontrado")
    return _serialize_medico(medico)


@router.post("/", response_model=MedicoResponse, status_code=201)
def create_medico(payload: MedicoCreate, db: Session = Depends(get_db)):
    cpf_normalized = _normalize_cpf(payload.cpf)

    existing_crm = db.query(Medico).filter(func.lower(Medico.crm) == func.lower(payload.crm)).first()
    if existing_crm:
        raise HTTPException(status_code=400, detail="CRM já cadastrado")

    pessoa = None
    if cpf_normalized:
        pessoa = db.query(Pessoa).filter(Pessoa.cpf == cpf_normalized).first()
        if pessoa and pessoa.medicos:
            raise HTTPException(status_code=400, detail="Pessoa já cadastrada como médico")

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
        pessoa.cpf = cpf_normalized or pessoa.cpf

    especialidade = _resolve_especialidade(db, payload)

    medico = Medico(
        crm=payload.crm,
        pessoa_id=pessoa.id,
        especialidade_id=especialidade.id if especialidade else None,
    )
    db.add(medico)
    db.commit()
    db.refresh(medico)
    return get_medico(medico.id, db)


@router.put("/{medico_id}", response_model=MedicoResponse)
def update_medico(medico_id: int, payload: MedicoUpdate, db: Session = Depends(get_db)):
    medico = (
        db.query(Medico)
        .options(joinedload(Medico.pessoa))
        .filter(Medico.id == medico_id)
        .first()
    )
    if not medico:
        raise HTTPException(status_code=404, detail="Médico não encontrado")

    if payload.crm and payload.crm.lower() != medico.crm.lower():
        existing_crm = (
            db.query(Medico)
            .filter(func.lower(Medico.crm) == func.lower(payload.crm))
            .first()
        )
        if existing_crm and existing_crm.id != medico.id:
            raise HTTPException(status_code=400, detail="CRM já cadastrado")
        medico.crm = payload.crm

    pessoa = medico.pessoa
    cpf_normalized = _normalize_cpf(payload.cpf) if payload.cpf is not None else pessoa.cpf
    if payload.cpf is not None:
        other = (
            db.query(Pessoa)
            .filter(Pessoa.cpf == cpf_normalized, Pessoa.id != pessoa.id)
            .first()
        )
        if other:
            raise HTTPException(status_code=400, detail="CPF já utilizado por outra pessoa")
        pessoa.cpf = cpf_normalized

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

    especialidade = _resolve_especialidade(db, payload)
    if especialidade is not None:
        medico.especialidade_id = especialidade.id

    db.commit()
    return get_medico(medico.id, db)


@router.delete("/{medico_id}", status_code=204)
def delete_medico(medico_id: int, db: Session = Depends(get_db)):
    medico = (
        db.query(Medico)
        .options(joinedload(Medico.pessoa))
        .filter(Medico.id == medico_id)
        .first()
    )
    if not medico:
        raise HTTPException(status_code=404, detail="Médico não encontrado")

    pessoa = medico.pessoa
    db.delete(medico)
    db.flush()

    _cleanup_pessoa_if_orphan(db, pessoa)

    db.commit()
    return None

