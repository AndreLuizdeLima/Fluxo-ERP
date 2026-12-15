import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { FindOptionsWhere, ILike, Not, Repository } from 'typeorm';
import { User } from '@/core/users/entities/user.entity';
import { ListarCadastroDpQueryDto } from './cadastro-dp.dto';

/** Contrato mínimo das entidades de cadastro simples do DP. */
export interface CadastroDpEntidade {
  id: number;
  nome: string;
  nomeNormalizado: string;
  descricao: string | null;
  isActive: boolean;
  criadoPorId: number;
  alteradoPorId: number | null;
  criadoEm: Date;
  alteradoEm: Date;
}

/** Chave usada no índice único: sem espaços nas extremidades e minúscula. */
export const normalizarNome = (nome: string) => nome.trim().toLowerCase();

const escaparLike = (texto: string) => texto.replace(/[\\%_]/g, '\\$&');

function codigoErro(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error))
    return undefined;
  const { code } = error;
  return typeof code === 'string' ? code : undefined;
}

type Alteracoes = Partial<{
  nome: string;
  descricao: string | null;
  isActive: boolean;
}>;

/**
 * Regras compartilhadas por cargos e departamentos: nome único normalizado,
 * pesquisa, filtro de situação, inativação lógica, reativação e autoria.
 */
export abstract class CadastroDpService<
  T extends CadastroDpEntidade,
  R extends object,
> {
  protected abstract readonly naoEncontrado: string;
  protected abstract readonly duplicado: string;
  protected abstract publico(entidade: T): R;

  constructor(
    protected readonly repository: Repository<T>,
    protected readonly userRepository: Repository<User>,
  ) {}

  protected async criarRegistro(
    dados: Alteracoes & Partial<T>,
    usuarioId: number,
  ) {
    await this.validarUsuario(usuarioId);
    const nome = dados.nome!.trim();
    await this.validarNomeUnico(nome);
    const entidade = this.repository.create({
      ...dados,
      nome,
      nomeNormalizado: normalizarNome(nome),
      descricao: dados.descricao ?? null,
      isActive: true,
      criadoPorId: usuarioId,
      alteradoPorId: null,
    } as unknown as T);
    return this.publico(await this.salvar(entidade));
  }

  async findAll({ page, limit, busca, isActive }: ListarCadastroDpQueryDto) {
    const where: FindOptionsWhere<CadastroDpEntidade> = {};
    if (busca) where.nome = ILike(`%${escaparLike(busca)}%`);
    if (isActive !== undefined) where.isActive = isActive;
    const [data, total] = await this.repository.findAndCount({
      where: where as FindOptionsWhere<T>,
      skip: (page - 1) * limit,
      take: limit,
      order: { nome: 'ASC', id: 'ASC' } as never,
    });
    return {
      data: data.map((item) => this.publico(item)),
      meta: { page, total, hasNextPage: page * limit < total },
    };
  }

  async findOne(id: number) {
    return this.publico(await this.buscar(id));
  }

  protected async atualizarRegistro(
    id: number,
    dados: Alteracoes & Partial<T>,
    usuarioId: number,
  ) {
    await this.validarUsuario(usuarioId);
    const entidade = await this.buscar(id);
    const alteracoes = Object.fromEntries(
      Object.entries(dados).filter(([, valor]) => valor !== undefined),
    ) as Partial<T>;
    if (dados.nome !== undefined) {
      const nome = dados.nome.trim();
      await this.validarNomeUnico(nome, id);
      Object.assign(alteracoes, {
        nome,
        nomeNormalizado: normalizarNome(nome),
      });
    }
    Object.assign(entidade, alteracoes, { alteradoPorId: usuarioId });
    return this.publico(await this.salvar(entidade));
  }

  /** Exclusão lógica: o registro é preservado e marcado como inativo. */
  async remove(id: number, usuarioId: number) {
    return this.atualizarRegistro(
      id,
      { isActive: false } as Alteracoes & Partial<T>,
      usuarioId,
    );
  }

  private async buscar(id: number) {
    const entidade = await this.repository.findOne({
      where: { id } as FindOptionsWhere<T>,
    });
    if (!entidade) throw new NotFoundException(this.naoEncontrado);
    return entidade;
  }

  private async validarUsuario(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      select: { id: true },
    });
    if (!user)
      throw new UnauthorizedException('Usuário autenticado não encontrado.');
  }

  private async validarNomeUnico(nome: string, id?: number) {
    const nomeNormalizado = normalizarNome(nome);
    const existente = await this.repository.findOne({
      where: (id === undefined
        ? { nomeNormalizado }
        : { nomeNormalizado, id: Not(id) }) as FindOptionsWhere<T>,
      select: { id: true } as never,
    });
    if (existente) throw new ConflictException(this.duplicado);
  }

  private async salvar(entidade: T) {
    try {
      return await this.repository.save(entidade);
    } catch (error) {
      // Gravações concorrentes com o mesmo nome: o índice único decide.
      if (codigoErro(error) === '23505')
        throw new ConflictException(this.duplicado);
      throw error;
    }
  }
}
