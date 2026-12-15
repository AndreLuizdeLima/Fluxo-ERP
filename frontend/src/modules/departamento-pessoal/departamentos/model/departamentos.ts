import {
  criarCadastroApi,
  type Registro,
} from "@/core/cadastros/model/cadastro";

export interface CriarDepartamento {
  nome: string;
  descricao?: string | null;
}
export type AtualizarDepartamento = Partial<CriarDepartamento> & {
  isActive?: boolean;
};
export type Departamento = Registro & {
  nome: string;
  descricao: string | null;
};

export const api = criarCadastroApi<
  Departamento,
  CriarDepartamento,
  AtualizarDepartamento
>("/departamento-pessoal/departamentos");
