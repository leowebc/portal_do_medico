"""
Rotas de Usuários
"""

from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload

from config import settings
from database import get_db
from models.papel import Papel
from models.pessoa import Pessoa
from models.permissao import Permissao
from models.papel_permissao import PapelPermissao
from models.usuario import Usuario
from schemas.usuario import (
    TokenResponse,
    UsuarioCreate,
    UsuarioLogin,
    UsuarioResponse,
    UsuarioUpdate,
)

router = APIRouter()
security = HTTPBearer()
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_minutes: int | None = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(
        minutes=expires_minutes or settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def _load_usuario(db: Session, usuario_id: int) -> Usuario | None:
    return (
        db.query(Usuario)
        .options(joinedload(Usuario.pessoa), joinedload(Usuario.papel))
        .filter(Usuario.id == usuario_id)
        .first()
    )


def _get_permissions_for_papel(db: Session, papel_id: int | None) -> list[str]:
    if not papel_id:
        return []
    rows = (
        db.query(Permissao.nome)
        .join(PapelPermissao, PapelPermissao.id_permissao == Permissao.id)
        .filter(PapelPermissao.id_papel == papel_id)
        .all()
    )
    return [row[0] for row in rows]


def _usuario_response(db: Session, usuario: Usuario) -> UsuarioResponse:
    permissoes = _get_permissions_for_papel(db, usuario.papel_id)
    return UsuarioResponse.model_validate(
        {
            "id": usuario.id,
            "pessoa_id": usuario.pessoa_id,
            "papel_id": usuario.papel_id,
            "criado_em": usuario.criado_em,
            "pessoa": usuario.pessoa,
            "papel": usuario.papel,
            "permissoes": permissoes,
        }
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> Usuario:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Token inválido")
    except JWTError as exc:
        raise HTTPException(status_code=401, detail=f"Token inválido: {exc}") from exc

    user = _load_usuario(db, int(user_id))
    if not user:
        raise HTTPException(status_code=401, detail="Usuário não encontrado")
    return user


def ensure_admin(user: Usuario):
    papel_nome = (user.papel.nome if user.papel else "").lower()
    if papel_nome != "admin":
        raise HTTPException(
            status_code=403, detail="Apenas administradores podem acessar este recurso"
        )


@router.post("/login", response_model=TokenResponse)
def login(credentials: UsuarioLogin, db: Session = Depends(get_db)):
    user = (
        db.query(Usuario)
        .join(Pessoa)
        .options(joinedload(Usuario.pessoa), joinedload(Usuario.papel))
        .filter(func.lower(Pessoa.email) == credentials.email.lower())
        .first()
    )

    if not user or not verify_password(credentials.senha, user.senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Email ou senha incorretos"
        )

    token = create_access_token(
        data={
            "sub": str(user.id),
            "papel": user.papel.nome if user.papel else None,
            "papel_id": user.papel_id,
        }
    )
    return {"token": token, "usuario": _usuario_response(db, user)}


@router.get("/me", response_model=UsuarioResponse)
def get_me(
    db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)
):
    refreshed = _load_usuario(db, current_user.id)
    if not refreshed:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return _usuario_response(db, refreshed)


@router.get("/", response_model=List[UsuarioResponse])
def list_usuarios(
    page: int = 1,
    limit: int = 10,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    ensure_admin(current_user)

    query = (
        db.query(Usuario)
        .options(joinedload(Usuario.pessoa), joinedload(Usuario.papel))
        .join(Pessoa)
    )

    if search:
        like = f"%{search.lower()}%"
        query = query.filter(
            or_(
                func.lower(Pessoa.nome).like(like),
                func.lower(Pessoa.email).like(like),
            )
        )

    usuarios = (
        query.order_by(Pessoa.nome)
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return [_usuario_response(db, u) for u in usuarios]


@router.get("/{usuario_id}", response_model=UsuarioResponse)
def get_usuario(
    usuario_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    ensure_admin(current_user)
    usuario = _load_usuario(db, usuario_id)
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return _usuario_response(db, usuario)


def _ensure_relations(db: Session, pessoa_id: int, papel_id: int):
    pessoa = db.query(Pessoa).filter(Pessoa.id == pessoa_id).first()
    if not pessoa:
        raise HTTPException(status_code=404, detail="Pessoa não encontrada")

    papel = db.query(Papel).filter(Papel.id == papel_id).first()
    if not papel:
        raise HTTPException(status_code=404, detail="Papel não encontrado")

    return pessoa, papel


@router.post("/", response_model=UsuarioResponse, status_code=status.HTTP_201_CREATED)
def create_usuario(
    usuario: UsuarioCreate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    ensure_admin(current_user)

    pessoa, papel = _ensure_relations(db, usuario.pessoa_id, usuario.papel_id)

    existing = db.query(Usuario).filter(Usuario.pessoa_id == pessoa.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Pessoa já possui um usuário")

    db_usuario = Usuario(
        pessoa_id=pessoa.id,
        papel_id=papel.id,
        senha_hash=get_password_hash(usuario.senha),
    )
    db.add(db_usuario)
    db.commit()

    return _usuario_response(db, _load_usuario(db, db_usuario.id))


@router.put("/{usuario_id}", response_model=UsuarioResponse)
def update_usuario(
    usuario_id: int,
    usuario_update: UsuarioUpdate,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    ensure_admin(current_user)

    db_usuario = _load_usuario(db, usuario_id)
    if not db_usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    if usuario_update.pessoa_id:
        pessoa, _ = _ensure_relations(db, usuario_update.pessoa_id, db_usuario.papel_id)
        existing = (
            db.query(Usuario)
            .filter(
                Usuario.pessoa_id == pessoa.id,
                Usuario.id != db_usuario.id,
            )
            .first()
        )
        if existing:
            raise HTTPException(status_code=400, detail="Pessoa já possui um usuário")
        db_usuario.pessoa_id = pessoa.id

    if usuario_update.papel_id:
        _, papel = _ensure_relations(db, db_usuario.pessoa_id, usuario_update.papel_id)
        db_usuario.papel_id = papel.id

    if usuario_update.senha:
        db_usuario.senha_hash = get_password_hash(usuario_update.senha)

    db.commit()
    return _usuario_response(db, _load_usuario(db, db_usuario.id))


@router.delete("/{usuario_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_usuario(
    usuario_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    _ensure_admin(current_user)

    db_usuario = db.query(Usuario).filter(Usuario.id == usuario_id).first()
    if not db_usuario:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")

    db.delete(db_usuario)
    db.commit()
    return None


