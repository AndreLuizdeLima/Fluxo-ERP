import { Module } from '@nestjs/common';
import { CargosModule } from './cargos/cargos.module';
import { DepartamentosModule } from './departamentos/departamentos.module';

/** Agregador do Departamento Pessoal. Sem dependências de outros domínios. */
@Module({
  imports: [CargosModule, DepartamentosModule],
})
export class DepartamentoPessoalModule {}
