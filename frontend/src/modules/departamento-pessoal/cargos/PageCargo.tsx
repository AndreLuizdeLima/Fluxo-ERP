import { CadastroView, type Coluna } from "@/core/cadastros/view/CadastroView";
import { formatarCbo, type Cargo } from "./model/cargos";
import { useCargoViewModel } from "./view-model/useCargoViewModel";
import { CargoFormulario } from "./view/CargoFormulario";

const colunas: Coluna<Cargo>[] = [
  { titulo: "Nome", valor: (item) => item.nome },
  { titulo: "CBO", valor: (item) => formatarCbo(item.cbo) },
  { titulo: "Descrição", valor: (item) => item.descricao ?? "—" },
];

const PageCargo = () => {
  const vm = useCargoViewModel();
  return (
    <CadastroView
      titulo="Cargos"
      singular="Cargo"
      colunas={colunas}
      vm={vm}
      filtravel
      formulario={(props) => <CargoFormulario {...props} />}
    />
  );
};
export default PageCargo;
