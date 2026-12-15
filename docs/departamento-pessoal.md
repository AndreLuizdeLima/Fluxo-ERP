# Departamento Pessoal — cadastros iniciais

Data: 14/12/2026.

## Escopo

Primeiro ciclo do módulo: estrutura modular (backend e frontend), cadastro de **cargos** e cadastro de **departamentos**. Os dois cadastros são independentes; não há vínculo com centros de custo, pessoas ou entre si. Funcionários, contratos, remuneração e folha ficam para ciclos seguintes.

## Backend

```text
backend/src/modules/departamento-pessoal/
  departamento-pessoal.module.ts   # agregador, registrado no AppModule
  shared/
    cadastro-dp.dto.ts             # DTO base (nome, descricao), situação e query de listagem
    cadastro-dp.service.ts         # regras comuns: unicidade, busca, filtros, inativação, autoria
    cadastro-dp.publico.ts         # projeção pública (sem objetos de usuário)
  cargos/{dto,entities}/ cargos.{controller,service,module}.ts
  departamentos/{dto,entities}/ departamentos.{controller,service,module}.ts
```

Decisões:

- **Unicidade de nome** por coluna interna `nomeNormalizado` (`trim` + minúsculas) com índice único. Evita índice por expressão, que o TypeORM não representa nos metadados (risco de ser removido com `synchronize`). A coluna não é exposta pela API. A violação concorrente (`23505`) vira `409`.
- **CBO**: opcional, `varchar(6)`; a API aceita máscara (`2524-05`, `252.405`) e grava só dígitos. Validação estrutural (seis dígitos) no DTO e `CHECK` no banco. Sem tabela de ocupações.
- **Autoria**: `criadoPorId` na criação; `alteradoPorId` em toda atualização, inativação ou reativação. Relações `ManyToOne` unidirecionais (como `Empresa`), sem novas relações inversas em `User`.
- **Exclusão** = inativação lógica (`DELETE` define `isActive=false`). Reativação via `PATCH { "isActive": true }`.
- Ordenação da listagem por nome (asc).

## API

Todas exigem `Authorization: Bearer <access token>`. Prefixos: `/departamento-pessoal/cargos` e `/departamento-pessoal/departamentos`.

| Método | URL | Descrição |
| --- | --- | --- |
| POST | `/` | cria (201) |
| GET | `/?page&limit&busca&isActive` | lista paginada (`limit` ≤ 100) |
| GET | `/:id` | consulta |
| PATCH | `/:id` | atualização parcial / reativação |
| DELETE | `/:id` | inativação lógica |

Erros: 400 (validação, id não numérico), 401 (sem token/token inválido ou usuário inexistente), 404 (inexistente), 409 (nome duplicado).

## Banco

Migration `1797000000000-DepartamentoPessoalCadastros` cria `cargo` e `departamento` (não altera tabelas existentes). `down` recusa reverter se houver registros. Entidades registradas no `DataSource` de implantação.

## Frontend

- Módulo `departamento-pessoal` disponível no registry, prefixo `/departamento-pessoal`, rota inicial `/departamento-pessoal/cargos`.
- Sidebar com grupo “Cadastros” (Cargos, Departamentos) e “Geral” (Configurações). `NavigationItem.group` é opcional; o Financeiro não usa grupos e não muda visualmente.
- Telas reutilizam `core/cadastros` (`CadastroView`, `useCadastro`, `useFormulario`, `Campo`). O core ganhou filtros opcionais (`filtravel`): pesquisa por nome e situação, enviados como `busca`/`isActive`. Cadastros que não ativam o recurso continuam idênticos.

## Validação

```sh
cd backend && npm test -- --runInBand --testPathPatterns=departamento-pessoal
node scripts/check-modular-navigation.mjs
```

Pendente: aplicar a migration em PostgreSQL descartável e exercitar a API e as telas autenticadas no navegador.
