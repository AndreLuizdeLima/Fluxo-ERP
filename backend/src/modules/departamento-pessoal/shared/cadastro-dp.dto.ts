import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { PaginationQueryDto } from '@/shared/dto/pagination-query.dto';

/** Remove espaços das extremidades; demais tipos seguem para a validação. */
export const aparar = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/** Texto opcional: vazio vira null para permitir limpar o campo. */
export const textoOpcional = ({ value }: { value: unknown }) => {
  if (typeof value !== 'string') return value;
  const texto = value.trim();
  return texto === '' ? null : texto;
};

export const NOME_MAX = 100;
export const DESCRICAO_MAX = 255;

/** Campos comuns aos cadastros simples do Departamento Pessoal. */
export class CadastroDpDto {
  @Transform(aparar)
  @IsString({ message: 'Informe o nome.' })
  @IsNotEmpty({ message: 'Informe o nome.' })
  @MaxLength(NOME_MAX)
  nome!: string;

  @IsOptional()
  @Transform(textoOpcional)
  @IsString()
  @MaxLength(DESCRICAO_MAX)
  descricao?: string | null;
}

export class SituacaoDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;
}

const booleano = ({ value }: { value: unknown }) =>
  value === 'true' ? true : value === 'false' ? false : value;

export class ListarCadastroDpQueryDto extends PaginationQueryDto {
  /** Pesquisa parcial por nome, sem diferenciar maiúsculas. */
  @IsOptional()
  @Transform(aparar)
  @IsString()
  @MaxLength(NOME_MAX)
  busca?: string;

  /** Filtro de situação: true (ativos) ou false (inativos). Omitido: todos. */
  @IsOptional()
  @Transform(booleano)
  @IsBoolean()
  isActive?: boolean;
}
