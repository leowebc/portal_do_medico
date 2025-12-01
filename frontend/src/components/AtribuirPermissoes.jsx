import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { listPermissoes } from "../services/permissoes";
import { listPapeis } from "../services/papeis";
import {
  listPapeisPermissoes,
  createPapelPermissao,
  deletePapelPermissao,
} from "../services/papeisPermissoes";

const arraysEqual = (a = [], b = []) => {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((value, index) => value === sortedB[index]);
};

export default function AtribuirPermissoes() {
  const [permissoes, setPermissoes] = useState([]);
  const [papeis, setPapeis] = useState([]);
  const [vinculos, setVinculos] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [localAssigned, setLocalAssigned] = useState([]);
  const [dragging, setDragging] = useState(null);
  const [search, setSearch] = useState("");
  const [filtroPapelTabela, setFiltroPapelTabela] = useState("all");
  const [filtroPermissaoTabela, setFiltroPermissaoTabela] = useState("all");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!feedback) return;
    const timeout = setTimeout(() => setFeedback(""), 2400);
    return () => clearTimeout(timeout);
  }, [feedback]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [perms, roles, links] = await Promise.all([
          listPermissoes(),
          listPapeis(),
          listPapeisPermissoes(),
        ]);
        if (!active) return;
        setPermissoes(perms);
        setPapeis(roles);
        setVinculos(links);
      } catch (e) {
        if (active) setError(e.message || "Falha ao carregar dados");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const refreshVinculos = async () => {
    const data = await listPapeisPermissoes();
    setVinculos(data);
  };

  const selectedRole = papeis.find((p) => p.id === Number(selectedRoleId));

  const currentAssigned = useMemo(() => {
    if (!selectedRoleId) return [];
    return vinculos
      .filter((v) => v.id_papel === Number(selectedRoleId))
      .map((v) => v.id_permissao);
  }, [selectedRoleId, vinculos]);

  useEffect(() => {
    if (!selectedRoleId) {
      setLocalAssigned([]);
      return;
    }
    setLocalAssigned(currentAssigned);
  }, [selectedRoleId, currentAssigned]);

  const availablePermissoes = useMemo(
    () => permissoes.filter((p) => !localAssigned.includes(p.id)),
    [permissoes, localAssigned]
  );
  const assignedPermissoes = useMemo(
    () => permissoes.filter((p) => localAssigned.includes(p.id)),
    [permissoes, localAssigned]
  );

  const hasChanges =
    Boolean(selectedRoleId) && !arraysEqual(localAssigned, currentAssigned);

  const findPapel = (id) => papeis.find((p) => p.id === id);
  const findPermissao = (id) => permissoes.find((p) => p.id === id);

  const registrosFiltrados = useMemo(() => {
    const texto = search.trim().toLowerCase();
    return vinculos.filter((registro) => {
      const papel = findPapel(registro.id_papel);
      const permissao = findPermissao(registro.id_permissao);
      const correspondeBusca =
        !texto ||
        [papel?.nome, permissao?.nome].join(" ").toLowerCase().includes(texto);
      const correspondePapel =
        filtroPapelTabela === "all" ||
        registro.id_papel === Number(filtroPapelTabela);
      const correspondePermissao =
        filtroPermissaoTabela === "all" ||
        registro.id_permissao === Number(filtroPermissaoTabela);
      return correspondeBusca && correspondePapel && correspondePermissao;
    });
  }, [
    vinculos,
    search,
    filtroPapelTabela,
    filtroPermissaoTabela,
    papeis,
    permissoes,
  ]);

  const handleSelectRole = async (value) => {
    if (value === selectedRoleId) return;
    if (hasChanges) {
      const result = await Swal.fire({
        title: "Descartar alterações?",
        text: "Existem permissões não salvas para o papel atual.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sim, descartar",
        cancelButtonText: "Cancelar",
      });
      if (!result.isConfirmed) {
        return;
      }
    }
    setSelectedRoleId(value);
  };

  const moveToAssigned = (permId) => {
    if (!selectedRoleId) {
      setFeedback("Selecione um papel para atribuir permissões.");
      return;
    }
    if (localAssigned.includes(permId)) return;
    setLocalAssigned((prev) => [...prev, permId]);
  };

  const moveToAvailable = (permId) => {
    setLocalAssigned((prev) => prev.filter((id) => id !== permId));
  };

  const handleDragStart = (permId, source) => {
    setDragging({ permId, source });
  };

  const handleDrop = (target) => {
    if (!dragging || dragging.source === target) return;
    if (target === "assigned") {
      moveToAssigned(dragging.permId);
    } else if (target === "available") {
      moveToAvailable(dragging.permId);
    }
    setDragging(null);
  };

  const handlePersistAssignments = async () => {
    if (!selectedRoleId) {
      setFeedback("Selecione um papel para salvar as permissões.");
      return;
    }
    if (!hasChanges) {
      setFeedback("Nenhuma alteração pendente para salvar.");
      return;
    }

    const papelId = Number(selectedRoleId);
    const toAdd = localAssigned.filter(
      (idPerm) => !currentAssigned.includes(idPerm)
    );
    const toRemoveRecords = vinculos.filter(
      (v) => v.id_papel === papelId && !localAssigned.includes(v.id_permissao)
    );

    setSaving(true);
    setError("");
    try {
      if (toAdd.length) {
        await Promise.all(
          toAdd.map((permId) =>
            createPapelPermissao({ id_papel: papelId, id_permissao: permId })
          )
        );
      }
      if (toRemoveRecords.length) {
        await Promise.all(
          toRemoveRecords.map((registro) => deletePapelPermissao(registro.id))
        );
      }
      await refreshVinculos();
      setFeedback("Permissões do papel atualizadas com sucesso.");
    } catch (e) {
      setError(e.message || "Erro ao salvar vínculos");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (registro) => {
    const papel = findPapel(registro.id_papel);
    const permissao = findPermissao(registro.id_permissao);
    const result = await Swal.fire({
      title: "Remover vínculo?",
      text: `Deseja remover "${permissao?.nome}" do papel "${papel?.nome}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sim, remover",
      cancelButtonText: "Cancelar",
    });
    if (!result.isConfirmed) return;

    try {
      await deletePapelPermissao(registro.id);
      await refreshVinculos();
      if (
        selectedRoleId &&
        registro.id_papel === Number(selectedRoleId) &&
        localAssigned.includes(registro.id_permissao)
      ) {
        setLocalAssigned((prev) =>
          prev.filter((id) => id !== registro.id_permissao)
        );
      }
      setFeedback("Vínculo removido com sucesso.");
    } catch (e) {
      setError(e.message || "Erro ao excluir vínculo");
    }
  };

  const totalPapeis = papeis.length;
  const totalPermissoes = permissoes.length;
  const totalVinculos = vinculos.length;

  return (
    <div
      className="bg-white p-8 rounded-xl shadow max-w-6xl mx-auto mt-8 border border-blue-200"
      style={{ borderLeftWidth: 4, borderLeftColor: "#3b82f6" }}
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-blue-100 bg-blue-50/40 p-4">
          <p className="text-xs uppercase tracking-wide text-blue-500">
            Papéis cadastrados
          </p>
          <p className="text-3xl font-bold text-blue-800">{totalPapeis}</p>
        </div>
        <div className="rounded-lg border border-blue-100 bg-blue-50/40 p-4">
          <p className="text-xs uppercase tracking-wide text-blue-500">
            Permissões cadastradas
          </p>
          <p className="text-3xl font-bold text-blue-800">{totalPermissoes}</p>
        </div>
        <div className="rounded-lg border border-blue-100 bg-blue-50/40 p-4">
          <p className="text-xs uppercase tracking-wide text-blue-500">
            Vínculos (papeis_permissoes)
          </p>
          <p className="text-3xl font-bold text-blue-800">{totalVinculos}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5 mb-6">
        <div className="flex flex-col md:flex-row gap-4 md:items-center">
          <div className="flex-1">
            <label className="text-xs text-blue-600 font-semibold uppercase tracking-wide">
              Papel selecionado
            </label>
            <select
              className="select select-bordered w-full mt-1"
              value={selectedRoleId}
              onChange={(e) => handleSelectRole(e.target.value)}
            >
              <option value="">Escolha um papel para gerenciar permissões</option>
              {papeis.map((papel) => (
                <option key={papel.id} value={papel.id}>
                  #{papel.id} • {papel.nome}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handlePersistAssignments}
            disabled={!hasChanges || saving}
          >
            {saving ? "Salvando..." : "Salvar alterações"}
          </button>
        </div>
        <p className="text-xs text-blue-700 mt-2">
          Arraste permissões entre as colunas ou clique duas vezes sobre elas para mover.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div
            className={`rounded-xl border-2 ${
              dragging?.source !== "available" && dragging
                ? "border-blue-400 bg-white"
                : "border-blue-100 bg-white/80"
            } p-4 min-h-[220px]`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop("available")}
          >
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-semibold text-blue-700 uppercase tracking-wide">
                Permissões disponíveis
              </h4>
              <span className="text-xs text-blue-500">
                {availablePermissoes.length} itens
              </span>
            </div>
            <div className="space-y-2 max-h-60 overflow-auto pr-1">
              {availablePermissoes.length === 0 && (
                <p className="text-xs text-gray-500">
                  Todas as permissões foram atribuídas ao papel selecionado.
                </p>
              )}
              {availablePermissoes.map((permissao) => (
                <div
                  key={permissao.id}
                  draggable
                  onDragStart={() => handleDragStart(permissao.id, "available")}
                  onDragEnd={() => setDragging(null)}
                  onDoubleClick={() => moveToAssigned(permissao.id)}
                  className="rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm text-blue-900 cursor-grab hover:border-blue-300 flex justify-between items-center"
                >
                  <span>{permissao.descricao || permissao.nome}</span>
                  <button
                    type="button"
                    className="text-xs text-blue-600 hover:underline"
                    onClick={() => moveToAssigned(permissao.id)}
                  >
                    Adicionar
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div
            className={`rounded-xl border-2 ${
              dragging?.source !== "assigned" && dragging
                ? "border-green-400 bg-white"
                : "border-green-100 bg-green-50/70"
            } p-4 min-h-[220px]`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop("assigned")}
          >
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-semibold text-green-700 uppercase tracking-wide">
                Permissões atribuídas
              </h4>
              <span className="text-xs text-green-600">
                {assignedPermissoes.length} itens
              </span>
            </div>
            <div className="space-y-2 max-h-60 overflow-auto pr-1">
              {!selectedRole && (
                <p className="text-xs text-gray-500">
                  Escolha um papel para visualizar as permissões atribuídas.
                </p>
              )}
              {selectedRole && assignedPermissoes.length === 0 && (
                <p className="text-xs text-gray-500">
                  Este papel ainda não possui permissões vinculadas.
                </p>
              )}
              {assignedPermissoes.map((permissao) => (
                <div
                  key={permissao.id}
                  draggable
                  onDragStart={() => handleDragStart(permissao.id, "assigned")}
                  onDragEnd={() => setDragging(null)}
                  onDoubleClick={() => moveToAvailable(permissao.id)}
                  className="rounded-lg border border-green-100 bg-white px-3 py-2 text-sm text-green-900 cursor-grab hover:border-green-300 flex justify-between items-center"
                >
                  <span>{permissao.descricao || permissao.nome}</span>
                  <button
                    type="button"
                    className="text-xs text-green-700 hover:underline"
                    onClick={() => moveToAvailable(permissao.id)}
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <input
          className="input input-bordered w-full sm:max-w-sm"
          placeholder="Buscar por papel ou permissão..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <select
            className="select select-bordered w-full sm:w-48"
            value={filtroPapelTabela}
            onChange={(e) => setFiltroPapelTabela(e.target.value)}
          >
            <option value="all">Todos os papéis</option>
            {papeis.map((papel) => (
              <option key={papel.id} value={papel.id}>
                #{papel.id} • {papel.nome}
              </option>
            ))}
          </select>
          <select
            className="select select-bordered w-full sm:w-48"
            value={filtroPermissaoTabela}
            onChange={(e) => setFiltroPermissaoTabela(e.target.value)}
          >
            <option value="all">Todas as permissões</option>
            {permissoes.map((permissao) => (
              <option key={permissao.id} value={permissao.id}>
                #{permissao.id} • {permissao.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
          {error}
        </div>
      )}

      {feedback && (
        <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 text-sm text-blue-800">
          {feedback}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                ID
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Papel / id_papel
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Permissão / id_permissao
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                  Carregando vínculos...
                </td>
              </tr>
            ) : (
              registrosFiltrados.map((registro) => {
                const papel = findPapel(registro.id_papel);
                const permissao = findPermissao(registro.id_permissao);
                return (
                  <tr key={registro.id} className="hover:bg-blue-50/70">
                    <td className="px-4 py-3 font-semibold text-gray-700">#{registro.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{papel?.nome || "-"}</div>
                      <p className="text-xs text-gray-500">id_papel: {registro.id_papel}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{permissao?.nome || "-"}</div>
                      <p className="text-xs text-gray-500">
                        id_permissao: {registro.id_permissao}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center gap-2">
                        <button
                          className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100"
                          title="Gerenciar este papel"
                          onClick={() => handleSelectRole(String(registro.id_papel))}
                        >
                          <svg
                            className="w-3 h-3 text-blue-700 m-auto"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M15.232 5.232l3.536 3.536M4 20h4l10.586-10.586a2 2 0 10-2.828-2.828L5.172 17.172A4 4 0 004 20z"
                            />
                          </svg>
                        </button>
                        <button
                          className="w-8 h-8 rounded-md bg-red-50 border border-red-200 hover:bg-red-100"
                          title="Excluir vínculo"
                          onClick={() => handleDelete(registro)}
                        >
                          <svg
                            className="w-3 h-3 text-red-700 m-auto"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
            {!loading && !registrosFiltrados.length && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-sm text-gray-500">
                  Nenhum registro encontrado com os filtros atuais.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-lg border border-blue-100 bg-blue-50/60 p-4 text-sm text-blue-900">
        Este módulo reflete diretamente a tabela <code>papeis_permissoes</code>, permitindo
        criar, atualizar e excluir vínculos entre papéis e permissões usando o backend.
      </div>
    </div>
  );
}

