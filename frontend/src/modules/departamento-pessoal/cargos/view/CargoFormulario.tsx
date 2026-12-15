import { Campo } from "@/core/cadastros/view/Campo";
import { DESCRICAO_MAX, NOME_MAX } from "../model/cargos";
import {
  useCargoFormularioViewModel,
  type Props,
} from "../view-model/useCargoFormularioViewModel";

export const CargoFormulario = (props: Props) => {
  const vm = useCargoFormularioViewModel(props);
  const comum = { readOnly: vm.somenteLeitura, disabled: props.ocupado };
  return (
    <form
      id={props.formularioId}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!props.ocupado) void vm.enviar();
      }}
    >
      <Campo
        label="Nome"
        type="text"
        required
        maxLength={NOME_MAX}
        value={vm.valores.nome}
        onChange={(event) => vm.alterar("nome", event.target.value)}
        erro={vm.erros.nome}
        {...comum}
      />
      <Campo
        label="Descrição (opcional)"
        type="text"
        maxLength={DESCRICAO_MAX}
        value={vm.valores.descricao}
        onChange={(event) => vm.alterar("descricao", event.target.value)}
        erro={vm.erros.descricao}
        {...comum}
      />
      <Campo
        label="CBO (opcional)"
        type="text"
        inputMode="numeric"
        placeholder="0000-00"
        maxLength={7}
        value={vm.valores.cbo}
        onChange={(event) => vm.alterar("cbo", event.target.value)}
        erro={vm.erros.cbo}
        {...comum}
      />
    </form>
  );
};
