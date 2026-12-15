import {
  criarCadastroApi,
  type Registro,
} from "@/core/cadastros/model/cadastro";

export interface CriarCargo {
  nome: string;
  descricao?: string | null;
  /** Seis dígitos, sem máscara. */
  cbo?: string | null;
}
export type AtualizarCargo = Partial<CriarCargo> & { isActive?: boolean };
export type Cargo = Registro & {
  nome: string;
  descricao: string | null;
  cbo: string | null;
};

export const NOME_MAX = 100;
export const DESCRICAO_MAX = 255;

/** Remove máscara ("2524-05" → "252405"); vazio vira null. */
export const normalizarCbo = (valor: string) => {
  const cbo = valor.replace(/[\s.-]/g, "");
  return cbo === "" ? null : cbo;
};
export const cboValido = (cbo: string | null) =>
  cbo === null || /^\d{6}$/.test(cbo);
export const formatarCbo = (cbo: string | null) =>
  cbo ? `${cbo.slice(0, 4)}-${cbo.slice(4)}` : "—";

export const api = criarCadastroApi<Cargo, CriarCargo, AtualizarCargo>(
  "/departamento-pessoal/cargos",
);
