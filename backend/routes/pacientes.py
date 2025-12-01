"""
Rotas de Pacientes
"""

import re
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.exc import ProgrammingError

from database import get_db
from models.paciente import Paciente
from models.pessoa import Pessoa
from schemas.paciente import PacienteCreate, PacienteUpdate, PacienteResponse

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


def _serialize_paciente(paciente: Paciente) -> PacienteResponse:
    pessoa = paciente.pessoa
    return PacienteResponse(
        id=paciente.id,
        pessoa_id=pessoa.id,
        nome=pessoa.nome,
        cpf=_format_cpf(pessoa.cpf),
        data_nascimento=pessoa.data_nascimento,
        sexo=pessoa.sexo,
        telefone=pessoa.telefone,
        email=pessoa.email,
        endereco=pessoa.endereco,
    )


@router.get("/", response_model=List[PacienteResponse])
def list_pacientes(
    q: Optional[str] = Query(
        default=None,
        min_length=1,
        description="Trecho do nome, CPF, email ou telefone",
    ),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    try:
        query = (
            db.query(Paciente)
            .join(Pessoa)
            .options(joinedload(Paciente.pessoa))
            .order_by(Pessoa.nome)
        )

        if q:
            term = q.strip()
            if term:
                like = f"%{term.lower()}%"
                filters = [
                    func.lower(Pessoa.nome).like(like),
                    func.lower(Pessoa.email).like(like),
                    func.lower(Pessoa.endereco).like(like),
                    func.lower(Pessoa.telefone).like(like),
                ]

                digits = re.sub(r"\D", "", term)
                if digits:
                    normalized_cpf = func.replace(
                        func.replace(func.coalesce(Pessoa.cpf, ""), ".", ""),
                        "-",
                        "",
                    )
                    normalized_tel = func.replace(
                        func.replace(
                            func.replace(
                                func.replace(func.coalesce(Pessoa.telefone, ""), "(", ""),
                                ")",
                                "",
                            ),
                            "-",
                            "",
                        ),
                        " ",
                        "",
                    )
                    filters.extend(
                        [
                            normalized_cpf.like(f"%{digits}%"),
                            normalized_tel.like(f"%{digits}%"),
                        ]
                    )

                query = query.filter(or_(*filters))

        pacientes = query.limit(limit).all()
    except ProgrammingError as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Erro ao consultar pacientes: {exc.orig}"
        ) from exc
    return [_serialize_paciente(p) for p in pacientes]


@router.get("/{paciente_id}", response_model=PacienteResponse)
def get_paciente(paciente_id: int, db: Session = Depends(get_db)):
    paciente = (
        db.query(Paciente)
        .options(joinedload(Paciente.pessoa))
        .filter(Paciente.id == paciente_id)
        .first()
    )
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado")
    return _serialize_paciente(paciente)


@router.post("/", response_model=PacienteResponse, status_code=201)
def create_paciente(payload: PacienteCreate, db: Session = Depends(get_db)):
    cpf_normalized = _normalize_cpf(payload.cpf)

    pessoa = None
    if cpf_normalized:
        pessoa = db.query(Pessoa).filter(Pessoa.cpf == cpf_normalized).first()
        if pessoa and pessoa.pacientes:
            raise HTTPException(status_code=400, detail="Paciente com este CPF já existe")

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

    paciente = Paciente(pessoa_id=pessoa.id)
    db.add(paciente)
    db.commit()
    db.refresh(paciente)
    return get_paciente(paciente.id, db)


@router.put("/{paciente_id}", response_model=PacienteResponse)
def update_paciente(paciente_id: int, payload: PacienteUpdate, db: Session = Depends(get_db)):
    paciente = (
        db.query(Paciente)
        .options(joinedload(Paciente.pessoa))
        .filter(Paciente.id == paciente_id)
        .first()
    )
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado")

    pessoa = paciente.pessoa
    if payload.cpf is not None:
        cpf_normalized = _normalize_cpf(payload.cpf)
        if cpf_normalized:
            existing = (
                db.query(Pessoa)
                .filter(Pessoa.cpf == cpf_normalized, Pessoa.id != pessoa.id)
                .first()
            )
            if existing and existing.pacientes:
                raise HTTPException(status_code=400, detail="CPF já utilizado por outro paciente")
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

    db.commit()
    return get_paciente(paciente.id, db)


@router.delete("/{paciente_id}", status_code=204)
def delete_paciente(paciente_id: int, db: Session = Depends(get_db)):
    paciente = (
        db.query(Paciente)
        .options(joinedload(Paciente.pessoa))
        .filter(Paciente.id == paciente_id)
        .first()
    )
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado")

    pessoa = paciente.pessoa
    db.delete(paciente)
    db.flush()

    if not pessoa.medicos and not pessoa.pacientes:
        db.delete(pessoa)

    db.commit()
    return None

