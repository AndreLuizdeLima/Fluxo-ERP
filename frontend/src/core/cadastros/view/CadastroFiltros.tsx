import { useId, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Filtros } from "../model/cadastro";

const situacoes = { TODOS: "Todos", ATIVOS: "Ativos", INATIVOS: "Inativos" };
type Situacao = keyof typeof situacoes;
const paraSituacao = (isActive?: boolean): Situacao =>
  isActive === undefined ? "TODOS" : isActive ? "ATIVOS" : "INATIVOS";

/** Pesquisa por nome (aplicada ao enviar) e filtro de situação (imediato). */
export const CadastroFiltros = ({
  filtros,
  filtrar,
  desabilitado,
}: {
  filtros: Filtros;
  filtrar: (filtros: Filtros) => void;
  desabilitado: boolean;
}) => {
  const id = useId();
  const [busca, setBusca] = useState(filtros.busca ?? "");
  return (
    <form
      role="search"
      className="grid grid-cols-1 items-end gap-3 rounded-xl border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        filtrar({ ...filtros, busca: busca.trim() || undefined });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-busca`}>Pesquisar por nome</Label>
        <Input
          id={`${id}-busca`}
          type="search"
          maxLength={100}
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-situacao`}>Situação</Label>
        <Select
          items={situacoes}
          value={paraSituacao(filtros.isActive)}
          disabled={desabilitado}
          onValueChange={(valor) =>
            filtrar({
              ...filtros,
              isActive:
                valor === "ATIVOS"
                  ? true
                  : valor === "INATIVOS"
                    ? false
                    : undefined,
            })
          }
        >
          <SelectTrigger id={`${id}-situacao`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(situacoes).map(([valor, label]) => (
              <SelectItem key={valor} value={valor}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" variant="outline" disabled={desabilitado}>
        <Search aria-hidden="true" />
        Pesquisar
      </Button>
    </form>
  );
};
