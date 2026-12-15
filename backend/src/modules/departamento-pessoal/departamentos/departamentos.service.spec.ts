import { describe, expect, it, jest } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import type { Departamento } from './entities/departamento.entity';

// Evita o ciclo de importação das entidades de usuário no ESM do Jest.
jest.unstable_mockModule('../../../core/users/entities/user.entity', () => ({
  User: class {},
}));
const { DepartamentosService } =
  (await import('./departamentos.service')) as typeof import('./departamentos.service');

const agora = new Date('2026-12-14T12:00:00Z');
const departamento = (dados: Partial<Departamento> = {}) =>
  ({
    id: 1,
    nome: 'Financeiro',
    nomeNormalizado: 'financeiro',
    descricao: null,
    isActive: true,
    criadoPorId: 7,
    alteradoPorId: null,
    criadoEm: agora,
    alteradoEm: agora,
    ...dados,
  }) as Departamento;

const montar = () => {
  const repository = {
    findOne:
      jest.fn<(opcoes: unknown) => Promise<Partial<Departamento> | null>>(),
    findAndCount:
      jest.fn<(opcoes: unknown) => Promise<[Departamento[], number]>>(),
    create: jest.fn((dados: Partial<Departamento>) => ({ ...dados })),
    save: jest.fn((entidade: Partial<Departamento>) =>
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
  return {
    repository,
    service: new DepartamentosService(repository as never, users as never),
  };
};

describe('DepartamentosService', () => {
  it('cria departamento ativo com autoria e sem CBO', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue(null);
    const criado = await service.create(
      { nome: ' Tecnologia ', descricao: 'TI' },
      7,
    );
    expect(criado).toEqual({
      id: 1,
      nome: 'Tecnologia',
      descricao: 'TI',
      isActive: true,
      criadoPorId: 7,
      alteradoPorId: null,
      criadoEm: agora,
      alteradoEm: agora,
    });
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ nomeNormalizado: 'tecnologia' }),
    );
  });

  it('bloqueia duplicidade normalizada e concorrente', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValueOnce({ id: 2 });
    await expect(service.create({ nome: 'FINANCEIRO ' }, 7)).rejects.toThrow(
      'Já existe um departamento com este nome.',
    );
    repository.findOne.mockResolvedValueOnce(null);
    repository.save.mockRejectedValueOnce({ code: '23505' });
    await expect(service.create({ nome: 'Comercial' }, 7)).rejects.toThrow(
      ConflictException,
    );
  });

  it('filtra ativos e pagina', async () => {
    const { repository, service } = montar();
    repository.findAndCount.mockResolvedValue([[departamento()], 1]);
    const resposta = await service.findAll({
      page: 1,
      limit: 10,
      isActive: true,
    });
    expect(repository.findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isActive: true }, skip: 0, take: 10 }),
    );
    expect(resposta).toEqual({
      data: [expect.objectContaining({ nome: 'Financeiro' })],
      meta: { page: 1, total: 1, hasNextPage: false },
    });
  });

  it('atualiza, inativa e reativa registrando o editor', async () => {
    const { repository, service } = montar();
    repository.findOne
      .mockResolvedValueOnce(departamento())
      .mockResolvedValueOnce(null);
    await expect(
      service.update(1, { nome: 'Financeiro e Controladoria' }, 8),
    ).resolves.toMatchObject({
      nome: 'Financeiro e Controladoria',
      alteradoPorId: 8,
    });

    repository.findOne.mockResolvedValueOnce(departamento());
    await expect(service.remove(1, 9)).resolves.toMatchObject({
      isActive: false,
      alteradoPorId: 9,
    });

    repository.findOne.mockResolvedValueOnce(departamento({ isActive: false }));
    await expect(
      service.update(1, { isActive: true }, 7),
    ).resolves.toMatchObject({ isActive: true, alteradoPorId: 7 });
  });

  it('trata registros inexistentes', async () => {
    const { repository, service } = montar();
    repository.findOne.mockResolvedValue(null);
    await expect(service.findOne(3)).rejects.toThrow(NotFoundException);
    await expect(service.update(3, {}, 7)).rejects.toThrow(
      'Departamento não encontrado.',
    );
    await expect(service.remove(3, 7)).rejects.toThrow(NotFoundException);
  });
});
