import { CadastroView, type Coluna } from "@/core/cadastros/view/CadastroView";
import type { Departamento } from "./model/departamentos";
import { useDepartamentoViewModel } from "./view-model/useDepartamentoViewModel";
import { DepartamentoFormulario } from "./view/DepartamentoFormulario";

const colunas: Coluna<Departamento>[] = [
  { titulo: "Nome", valor: (item) => item.nome },
  { titulo: "Descrição", valor: (item) => item.descricao ?? "—" },
];

const PageDepartamento = () => {
  const vm = useDepartamentoViewModel();
  return (
    <CadastroView
      titulo="Departamentos"
      singular="Departamento"
      colunas={colunas}
      vm={vm}
      filtravel
      formulario={(props) => <DepartamentoFormulario {...props} />}
    />
  );
};
export default PageDepartamento;
