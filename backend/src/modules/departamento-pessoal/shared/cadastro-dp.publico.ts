import type { CadastroDpEntidade } from './cadastro-dp.service';

/** Campos públicos comuns; nunca expõe dados do usuário além do id. */
export const camposPublicos = (e: CadastroDpEntidade) => ({
  id: e.id,
  nome: e.nome,
  descricao: e.descricao ?? null,
  isActive: e.isActive,
  criadoPorId: e.criadoPorId,
  alteradoPorId: e.alteradoPorId ?? null,
  criadoEm: e.criadoEm,
  alteradoEm: e.alteradoEm,
});
