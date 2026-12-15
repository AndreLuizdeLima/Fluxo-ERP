import {
  useFormulario,
  obrigatorio,
  type Erros,
} from "@/core/cadastros/view-model/useFormulario";
import type { FormularioProps } from "@/core/cadastros/model/cadastro";
import {
  cboValido,
  normalizarCbo,
  DESCRICAO_MAX,
  NOME_MAX,
  type AtualizarCargo,
  type Cargo,
  type CriarCargo,
} from "../model/cargos";

type Valores = { nome: string; descricao: string; cbo: string };
export type Props = FormularioProps<Cargo, CriarCargo, AtualizarCargo>;

export const useCargoFormularioViewModel = ({
  registro,
  modo,
  salvar,
}: Props) => {
  const form = useFormulario<Valores>(
    {
      nome: registro?.nome ?? "",
      descricao: registro?.descricao ?? "",
      cbo: registro?.cbo ?? "",
    },
    (valores) => {
      const erros: Erros<Valores> = {};
      const nome = obrigatorio(valores.nome, NOME_MAX);
      if (nome) erros.nome = nome;
      if (valores.descricao.trim().length > DESCRICAO_MAX)
        erros.descricao = `Use até ${DESCRICAO_MAX} caracteres.`;
      if (!cboValido(normalizarCbo(valores.cbo)))
        erros.cbo = "Informe os seis dígitos do CBO.";
      return erros;
    },
  );
  const enviar = async () => {
    if (modo === "consultar" || !form.validarFormulario()) return false;
    const payload = {
      nome: form.valores.nome.trim(),
      descricao: form.valores.descricao.trim() || null,
      cbo: normalizarCbo(form.valores.cbo),
    };
    return salvar(payload);
  };
  return { ...form, enviar, somenteLeitura: modo === "consultar" };
};
