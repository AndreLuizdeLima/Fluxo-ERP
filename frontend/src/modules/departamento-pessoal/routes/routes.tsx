import { Navigate, type RouteObject } from "react-router";
import PageCargo from "../cargos/PageCargo";
import PageDepartamento from "../departamentos/PageDepartamento";

/** Montadas dentro do SessionGate e do layout PageHome (rotas protegidas). */
export const departamentoPessoalRoutes: RouteObject[] = [
  {
    path: "departamento-pessoal",
    children: [
      // Sem dashboard nesta etapa: a rota inicial abre o cadastro de cargos.
      { index: true, element: <Navigate to="cargos" replace /> },
      { path: "cargos", element: <PageCargo /> },
      { path: "departamentos", element: <PageDepartamento /> },
    ],
  },
];
