import {
  useFormulario,
  obrigatorio,
  type Erros,
} from "@/core/cadastros/view-model/useFormulario";
import type { FormularioProps } from "@/core/cadastros/model/cadastro";
import { DESCRICAO_MAX, NOME_MAX } from "../../cargos/model/cargos";
import type {
  AtualizarDepartamento,
  CriarDepartamento,
  Departamento,
} from "../model/departamentos";

type Valores = { nome: string; descricao: string };
export type Props = FormularioProps<
  Departamento,
  CriarDepartamento,
  AtualizarDepartamento
>;

export const useDepartamentoFormularioViewModel = ({
  registro,
  modo,
  salvar,
}: Props) => {
  const form = useFormulario<Valores>(
    { nome: registro?.nome ?? "", descricao: registro?.descricao ?? "" },
    (valores) => {
      const erros: Erros<Valores> = {};
      const nome = obrigatorio(valores.nome, NOME_MAX);
      if (nome) erros.nome = nome;
      if (valores.descricao.trim().length > DESCRICAO_MAX)
        erros.descricao = `Use até ${DESCRICAO_MAX} caracteres.`;
      return erros;
    },
  );
  const enviar = async () => {
    if (modo === "consultar" || !form.validarFormulario()) return false;
    return salvar({
      nome: form.valores.nome.trim(),
      descricao: form.valores.descricao.trim() || null,
    });
  };
  return { ...form, enviar, somenteLeitura: modo === "consultar" };
};
