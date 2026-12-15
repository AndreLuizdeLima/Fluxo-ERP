import { IntersectionType, PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches } from 'class-validator';
import { CadastroDpDto, SituacaoDto } from '../../shared/cadastro-dp.dto';

/** Aceita "2124-05", "212.405" ou "212405"; vazio vira null. */
export const normalizarCbo = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const cbo = value.trim().replace(/[\s.-]/g, '');
  return cbo === '' ? null : cbo;
};

export class CriarCargoDto extends CadastroDpDto {
  @IsOptional()
  @Transform(normalizarCbo)
  @IsString()
  @Matches(/^\d{6}$/, { message: 'O CBO deve conter seis dígitos.' })
  cbo?: string | null;
}

export class AtualizarCargoDto extends IntersectionType(
  PartialType(CriarCargoDto),
  SituacaoDto,
) {}
