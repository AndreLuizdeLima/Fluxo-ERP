import { useCadastro } from "@/core/cadastros/view-model/useCadastro";
import {
  api,
  type AtualizarDepartamento,
  type CriarDepartamento,
  type Departamento,
} from "../model/departamentos";

export const useDepartamentoViewModel = () =>
  useCadastro<Departamento, CriarDepartamento, AtualizarDepartamento>(api, {
    nome: (item) => item.nome,
    podeEditar: () => true,
    reativacao: () => ({ isActive: true }),
  });
