"""
Rotas de Departamentos
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.departamento import Departamento
from schemas.departamento import DepartamentoCreate, DepartamentoUpdate, DepartamentoResponse

router = APIRouter()

@router.get("/", response_model=List[DepartamentoResponse])
def list_departamentos(db: Session = Depends(get_db)):
    """Lista todos os departamentos"""
    departamentos = db.query(Departamento).order_by(Departamento.nome).all()
    return departamentos

@router.get("/{departamento_id}", response_model=DepartamentoResponse)
def get_departamento(departamento_id: int, db: Session = Depends(get_db)):
    """Obtém um departamento por ID"""
    departamento = db.query(Departamento).filter(Departamento.id == departamento_id).first()
    if not departamento:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    return departamento

@router.post("/", response_model=DepartamentoResponse, status_code=201)
def create_departamento(departamento: DepartamentoCreate, db: Session = Depends(get_db)):
    """Cria um novo departamento"""
    existing = db.query(Departamento).filter(Departamento.nome == departamento.nome).first()
    if existing:
        raise HTTPException(status_code=400, detail="Departamento com este nome já existe")
    
    db_departamento = Departamento(**departamento.dict())
    db.add(db_departamento)
    db.commit()
    db.refresh(db_departamento)
    return db_departamento

@router.put("/{departamento_id}", response_model=DepartamentoResponse)
def update_departamento(departamento_id: int, departamento_update: DepartamentoUpdate, db: Session = Depends(get_db)):
    """Atualiza um departamento"""
    db_departamento = db.query(Departamento).filter(Departamento.id == departamento_id).first()
    if not db_departamento:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    
    if departamento_update.nome and departamento_update.nome != db_departamento.nome:
        existing = db.query(Departamento).filter(Departamento.nome == departamento_update.nome).first()
        if existing:
            raise HTTPException(status_code=400, detail="Departamento com este nome já existe")
    
    update_data = departamento_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_departamento, field, value)
    
    db.commit()
    db.refresh(db_departamento)
    return db_departamento

@router.delete("/{departamento_id}", status_code=204)
def delete_departamento(departamento_id: int, db: Session = Depends(get_db)):
    """Deleta um departamento"""
    db_departamento = db.query(Departamento).filter(Departamento.id == departamento_id).first()
    if not db_departamento:
        raise HTTPException(status_code=404, detail="Departamento não encontrado")
    
    db.delete(db_departamento)
    db.commit()
    return None

