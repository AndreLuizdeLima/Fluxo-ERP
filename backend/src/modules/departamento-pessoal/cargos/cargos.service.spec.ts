import { describe, expect, it, jest } from '@jest/globals';
import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ILike } from 'typeorm';
import type { Cargo } from './entities/cargo.entity';

// Evita o ciclo de importação das entidades de usuário no ESM do Jest.
jest.unstable_mockModule('../../../core/users/entities/user.entity', () => ({
  User: class {},
}));
const { CargosService } =
  (await import('./cargos.service')) as typeof import('./cargos.service');

const agora = new Date('2026-12-14T12:00:00Z');
const cargo = (dados: Partial<Cargo> = {}): Cargo =>
  ({
    id: 1,
    nome: 'Analista',
    nomeNormalizado: 'analista',
    descricao: null,
    cbo: null,
    isActive: true,
    criadoPorId: 7,
    alteradoPorId: null,
    criadoEm: agora,
    alteradoEm: agora,
    criadoPor: { id: 7, senha: 'hash', email: 'x@y.z' },
    ...dados,
  }) as unknown as Cargo;

const montar = () => {
  const repository = {
    findOne: jest.fn<(opcoes: unknown) => Promise<Partial<Cargo> | null>>(),
    findAndCount: jest.fn<(opcoes: unknown) => Promise<[Cargo[], number]>>(),
    create: jest.fn((dados: Partial<Cargo>) => ({ ...dados })),
    save: jest.fn((entidade: Partial<Cargo>) =>
      Promise.resolve({
        criadoEm: agora,
        alteradoEm: agora,
        ...entidade,
        id: 1,
      }),
    ),
  };
  const users = {
    findOne: jest
      .fn<(opcoes: unknown) => Promise<{ id: number } | null>>()
      .mockResolvedValue({ id: 7 }),
  };
  const service = new CargosService(repository as never, users as never);
  return { repository, users, service };
};

describe('CargosService', () => {
  it('cria cargo ativo, com nome aparado, CBO e autoria', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue(null);

    const criado = await service.create(
      { nome: '  Analista de RH ', descricao: 'Recrutamento', cbo: '252405' },
      7,
    );

    expect(repository.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { nomeNormalizado: 'analista de rh' } }),
    );
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        nome: 'Analista de RH',
        nomeNormalizado: 'analista de rh',
        isActive: true,
        criadoPorId: 7,
        alteradoPorId: null,
      }),
    );
    expect(criado).toEqual({
      id: 1,
      nome: 'Analista de RH',
      descricao: 'Recrutamento',
      cbo: '252405',
      isActive: true,
      criadoPorId: 7,
      alteradoPorId: null,
      criadoEm: agora,
      alteradoEm: agora,
    });
  });

  it('grava CBO e descrição ausentes como null', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue(null);
    const criado = await service.create({ nome: 'Auxiliar' }, 7);
    expect(criado).toMatchObject({ cbo: null, descricao: null });
  });

  it('bloqueia nome duplicado ignorando maiúsculas e espaços', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue({ id: 3 });
    await expect(service.create({ nome: ' ANALISTA ' }, 7)).rejects.toThrow(
      ConflictException,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('converte violação do índice único concorrente em conflito', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue(null);
    repository.save.mockRejectedValue({ code: '23505' });
    await expect(service.create({ nome: 'Analista' }, 7)).rejects.toThrow(
      'Já existe um cargo com este nome.',
    );
  });

  it('propaga outros erros de gravação', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue(null);
    repository.save.mockRejectedValue(new Error('falha'));
    await expect(service.create({ nome: 'Analista' }, 7)).rejects.toThrow(
      'falha',
    );
  });

  it('rejeita usuário autenticado inexistente', async () => {
    const { users, service } = montar();
    users.findOne.mockResolvedValue(null);
    await expect(service.create({ nome: 'Analista' }, 99)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('pagina, pesquisa por nome e filtra situação', async () => {
    const { repository, service } = montar();
    repository.findAndCount.mockResolvedValue([[cargo()], 41]);

    const resposta = await service.findAll({
      page: 2,
      limit: 20,
      busca: '50%_',
      isActive: false,
    });

    expect(repository.findAndCount).toHaveBeenCalledWith({
      where: { nome: ILike('%50\\%\\_%'), isActive: false },
      skip: 20,
      take: 20,
      order: { nome: 'ASC', id: 'ASC' },
    });
    expect(resposta.meta).toEqual({ page: 2, total: 41, hasNextPage: true });
    expect(resposta.data[0]).not.toHaveProperty('criadoPor');
    expect(resposta.data[0]).not.toHaveProperty('nomeNormalizado');
  });

  it('lista todos quando não há filtros', async () => {
    const { repository, service } = montar();
    repository.findAndCount.mockResolvedValue([[], 0]);
    const resposta = await service.findAll({ page: 1, limit: 20 });
    expect(repository.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({ where: {}, skip: 0 }),
    );
    expect(resposta.meta.hasNextPage).toBe(false);
  });

  it('consulta registro e trata inexistente', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValueOnce(cargo({ cbo: '252405' }));
    await expect(service.findOne(1)).resolves.toMatchObject({
      id: 1,
      cbo: '252405',
    });
    repository.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne(5)).rejects.toThrow(NotFoundException);
  });

  it('atualiza nome, limpa CBO e registra editor', async () => {
    const { repository, service } = montar();
    repository.findOne
      .mockResolvedValueOnce(cargo({ cbo: '252405' }))
      .mockResolvedValueOnce(null);

    const atualizado = await service.update(
      1,
      { nome: ' Analista Sênior ', cbo: null },
      8,
    );

    expect(repository.findOne).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ nomeNormalizado: 'analista sênior' }),
      }),
    );
    expect(atualizado).toMatchObject({
      nome: 'Analista Sênior',
      cbo: null,
      criadoPorId: 7,
      alteradoPorId: 8,
    });
  });

  it('permite manter o próprio nome com outra capitalização', async () => {
    const { repository, service } = montar();
    repository.findOne
      .mockResolvedValueOnce(cargo())
      .mockResolvedValueOnce(null);
    await expect(
      service.update(1, { nome: 'ANALISTA' }, 8),
    ).resolves.toMatchObject({
      nome: 'ANALISTA',
    });
  });

  it('bloqueia atualização para nome de outro cargo', async () => {
    const { repository, service } = montar();
    repository.findOne
      .mockResolvedValueOnce(cargo())
      .mockResolvedValueOnce({ id: 2 });
    await expect(service.update(1, { nome: 'Gerente' }, 8)).rejects.toThrow(
      ConflictException,
    );
  });

  it('não altera campos omitidos', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValueOnce(
      cargo({ descricao: 'Mantida', cbo: '252405' }),
    );
    const atualizado = await service.update(1, { descricao: undefined }, 8);
    expect(atualizado).toMatchObject({ descricao: 'Mantida', cbo: '252405' });
  });

  it('trata atualização de registro inexistente', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue(null);
    await expect(service.update(9, { nome: 'X' }, 8)).rejects.toThrow(
      'Cargo não encontrado.',
    );
  });

  it('inativa logicamente com autoria', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValueOnce(cargo());
    const inativado = await service.remove(1, 8);
    expect(inativado).toMatchObject({ isActive: false, alteradoPorId: 8 });
  });

  it('reativa por atualização de isActive', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValueOnce(cargo({ isActive: false }));
    const reativado = await service.update(1, { isActive: true }, 8);
    expect(reativado).toMatchObject({ isActive: true, alteradoPorId: 8 });
  });

  it('trata inativação de registro inexistente', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue(null);
    await expect(service.remove(9, 8)).rejects.toThrow(NotFoundException);
  });
});
