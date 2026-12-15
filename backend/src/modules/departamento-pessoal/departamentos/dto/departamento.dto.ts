import { IntersectionType, PartialType } from '@nestjs/mapped-types';
import { CadastroDpDto, SituacaoDto } from '../../shared/cadastro-dp.dto';

export class CriarDepartamentoDto extends CadastroDpDto {}

export class AtualizarDepartamentoDto extends IntersectionType(
  PartialType(CriarDepartamentoDto),
  SituacaoDto,
) {}
