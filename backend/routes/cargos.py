"""
Rotas de Cargos
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List

from database import get_db
from models.cargo import Cargo
from models.departamento import Departamento
from schemas.cargo import CargoCreate, CargoUpdate, CargoResponse

router = APIRouter()

@router.get("/", response_model=List[CargoResponse])
def list_cargos(db: Session = Depends(get_db)):
    """Lista todos os cargos"""
    try:
        cargos = (
            db.query(Cargo)
            .options(joinedload(Cargo.departamento))
            .order_by(Cargo.nome)
            .all()
        )
        return cargos
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao buscar cargos: {str(e)}")

@router.get("/{cargo_id}", response_model=CargoResponse)
def get_cargo(cargo_id: int, db: Session = Depends(get_db)):
    """Obtém um cargo por ID"""
    cargo = (
        db.query(Cargo)
        .options(joinedload(Cargo.departamento))
        .filter(Cargo.id == cargo_id)
        .first()
    )
    if not cargo:
        raise HTTPException(status_code=404, detail="Cargo não encontrado")
    return cargo

@router.post("/", response_model=CargoResponse, status_code=201)
def create_cargo(cargo: CargoCreate, db: Session = Depends(get_db)):
    """Cria um novo cargo"""
    existing = db.query(Cargo).filter(Cargo.nome == cargo.nome).first()
    if existing:
        raise HTTPException(status_code=400, detail="Cargo com este nome já existe")
    
    departamento = (
        db.query(Departamento)
        .filter(Departamento.id == cargo.departamento_id)
        .first()
    )
    if not departamento:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")

    db_cargo = Cargo(**cargo.dict())
    db.add(db_cargo)
    db.commit()
    db.refresh(db_cargo)
    return (
        db.query(Cargo)
        .options(joinedload(Cargo.departamento))
        .filter(Cargo.id == db_cargo.id)
        .first()
    )

@router.put("/{cargo_id}", response_model=CargoResponse)
def update_cargo(cargo_id: int, cargo_update: CargoUpdate, db: Session = Depends(get_db)):
    """Atualiza um cargo"""
    db_cargo = db.query(Cargo).filter(Cargo.id == cargo_id).first()
    if not db_cargo:
        raise HTTPException(status_code=404, detail="Cargo não encontrado")
    
    if cargo_update.nome and cargo_update.nome != db_cargo.nome:
        existing = db.query(Cargo).filter(Cargo.nome == cargo_update.nome).first()
        if existing:
            raise HTTPException(status_code=400, detail="Cargo com este nome já existe")
    
    update_data = cargo_update.dict(exclude_unset=True)
    if "departamento_id" in update_data:
        departamento = (
            db.query(Departamento)
            .filter(Departamento.id == update_data["departamento_id"])
            .first()
        )
        if not departamento:
            raise HTTPException(status_code=404, detail="Departamento não encontrado")

    for field, value in update_data.items():
        setattr(db_cargo, field, value)
    
    db.commit()
    db.refresh(db_cargo)
    return (
        db.query(Cargo)
        .options(joinedload(Cargo.departamento))
        .filter(Cargo.id == db_cargo.id)
        .first()
    )

@router.delete("/{cargo_id}", status_code=204)
def delete_cargo(cargo_id: int, db: Session = Depends(get_db)):
    """Deleta um cargo"""
    db_cargo = db.query(Cargo).filter(Cargo.id == cargo_id).first()
    if not db_cargo:
        raise HTTPException(status_code=404, detail="Cargo não encontrado")
    
    db.delete(db_cargo)
    db.commit()
    return None

