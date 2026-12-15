import { useCadastro } from "@/core/cadastros/view-model/useCadastro";
import {
  api,
  type AtualizarCargo,
  type Cargo,
  type CriarCargo,
} from "../model/cargos";

export const useCargoViewModel = () =>
  useCadastro<Cargo, CriarCargo, AtualizarCargo>(api, {
    nome: (item) => item.nome,
    podeEditar: () => true,
    reativacao: () => ({ isActive: true }),
  });
