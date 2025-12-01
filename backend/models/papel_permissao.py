"""
Modelo da Tabela de Associação entre Papéis e Permissões
"""

from sqlalchemy import Column, Integer, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship

from database import Base


class PapelPermissao(Base):
    __tablename__ = "papeis_permissoes"
    __table_args__ = (
        UniqueConstraint(
            "id_papel", "id_permissao", name="uq_papel_permissao_id_papel_id_permissao"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    id_papel = Column(Integer, ForeignKey("papeis.id", ondelete="CASCADE"), nullable=False)
    id_permissao = Column(Integer, ForeignKey("permissoes.id", ondelete="CASCADE"), nullable=False)

    papel = relationship("Papel", back_populates="permissoes")
    permissao = relationship("Permissao", back_populates="papeis")


