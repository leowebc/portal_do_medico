"""
Schemas Pydantic para validação
"""

from .usuario import UsuarioCreate, UsuarioUpdate, UsuarioResponse, UsuarioLogin
from .cargo import CargoCreate, CargoUpdate, CargoResponse
from .departamento import DepartamentoCreate, DepartamentoUpdate, DepartamentoResponse
from .especialidade import (
    EspecialidadeCreate,
    EspecialidadeUpdate,
    EspecialidadeResponse,
)
from .papel import PapelCreate, PapelUpdate, PapelResponse
from .permissao import PermissaoCreate, PermissaoUpdate, PermissaoResponse
from .papel_permissao import (
    PapelPermissaoCreate,
    PapelPermissaoUpdate,
    PapelPermissaoResponse,
)
from .pessoa import PessoaCreate, PessoaUpdate, PessoaResponse
from .medico import MedicoCreate, MedicoUpdate, MedicoResponse
from .paciente import PacienteCreate, PacienteUpdate, PacienteResponse
from .funcionario import FuncionarioCreate, FuncionarioUpdate, FuncionarioResponse

__all__ = [
    "UsuarioCreate", "UsuarioUpdate", "UsuarioResponse", "UsuarioLogin",
    "CargoCreate", "CargoUpdate", "CargoResponse",
    "DepartamentoCreate", "DepartamentoUpdate", "DepartamentoResponse",
    "EspecialidadeCreate", "EspecialidadeUpdate", "EspecialidadeResponse",
    "PessoaCreate", "PessoaUpdate", "PessoaResponse",
    "MedicoCreate", "MedicoUpdate", "MedicoResponse",
    "PacienteCreate", "PacienteUpdate", "PacienteResponse",
    "FuncionarioCreate", "FuncionarioUpdate", "FuncionarioResponse",
    "PapelCreate", "PapelUpdate", "PapelResponse",
    "PermissaoCreate", "PermissaoUpdate", "PermissaoResponse",
    "PapelPermissaoCreate", "PapelPermissaoUpdate", "PapelPermissaoResponse",
]

