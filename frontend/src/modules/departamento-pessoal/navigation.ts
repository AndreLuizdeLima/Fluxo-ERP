import { Briefcase, Network } from "lucide-react";
import type { NavigationItem } from "../financeiro/navigation";

export const DEPARTAMENTO_PESSOAL_PREFIXO = "/departamento-pessoal";

export const departamentoPessoalNavigationItems: NavigationItem[] = [
  {
    id: "dp-cargos",
    label: "Cargos",
    to: `${DEPARTAMENTO_PESSOAL_PREFIXO}/cargos`,
    icon: Briefcase,
    group: "Cadastros",
  },
  {
    id: "dp-departamentos",
    label: "Departamentos",
    to: `${DEPARTAMENTO_PESSOAL_PREFIXO}/departamentos`,
    icon: Network,
    group: "Cadastros",
  },
];
