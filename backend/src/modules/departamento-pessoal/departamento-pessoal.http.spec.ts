import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';

// Evita o ciclo de importação das entidades de usuário no ESM do Jest.
jest.unstable_mockModule('../../core/users/entities/user.entity', () => ({
  User: class {},
}));
const { CargosController } =
  (await import('./cargos/cargos.controller')) as typeof import('./cargos/cargos.controller');
const { CargosService } =
  (await import('./cargos/cargos.service')) as typeof import('./cargos/cargos.service');
const { DepartamentosController } =
  (await import('./departamentos/departamentos.controller')) as typeof import('./departamentos/departamentos.controller');
const { DepartamentosService } =
  (await import('./departamentos/departamentos.service')) as typeof import('./departamentos/departamentos.service');

type Assinatura = (...args: unknown[]) => Promise<unknown>;
const servico = () => ({
  create: jest.fn<Assinatura>(),
  findAll: jest.fn<Assinatura>(),
  findOne: jest.fn<Assinatura>(),
  update: jest.fn<Assinatura>(),
  remove: jest.fn<Assinatura>(),
});

/** Rotas, guard JWT e ValidationPipe reais; serviços substituídos. */
describe('Rotas do Departamento Pessoal', () => {
  let app: INestApplication<App>;
  const cargos = servico();
  const departamentos = servico();
  const auth = { Authorization: 'Bearer valido' };

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      controllers: [CargosController, DepartamentosController],
      providers: [
        { provide: CargosService, useValue: cargos },
        { provide: DepartamentosService, useValue: departamentos },
        {
          provide: JwtService,
          useValue: {
            verifyAsync: (token: string) =>
              token === 'valido'
                ? Promise.resolve({ sub: 7, tokenType: 'access' })
                : Promise.reject(new Error('inválido')),
          },
        },
      ],
    }).compile();
    app = modulo.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['get', '/departamento-pessoal/cargos'],
    ['post', '/departamento-pessoal/cargos'],
    ['delete', '/departamento-pessoal/departamentos/1'],
  ] as const)('exige autenticação em %s %s', async (metodo, url) => {
    await request(app.getHttpServer())[metodo](url).expect(401);
  });

  it('cria cargo com autoria do token e payload normalizado', async () => {
    cargos.create.mockResolvedValue({ id: 1 });
    await request(app.getHttpServer())
      .post('/departamento-pessoal/cargos')
      .set(auth)
      .send({ nome: ' Analista ', cbo: '2524-05', extra: 'ignorado' })
      .expect(201, { id: 1 });
    expect(cargos.create).toHaveBeenCalledWith(
      { nome: 'Analista', cbo: '252405' },
      7,
    );
  });

  it('rejeita payload inválido com 400', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/departamento-pessoal/cargos')
      .set(auth)
      .send({ nome: '  ', cbo: '123' })
      .expect(400);
    expect(JSON.stringify(resposta.body)).toContain(
      'O CBO deve conter seis dígitos.',
    );
    await request(app.getHttpServer())
      .post('/departamento-pessoal/departamentos')
      .set(auth)
      .send({})
      .expect(400);
  });

  it('converte paginação, pesquisa e situação da query', async () => {
    departamentos.findAll.mockResolvedValue({ data: [], meta: {} });
    await request(app.getHttpServer())
      .get('/departamento-pessoal/departamentos')
      .query({ page: '3', limit: '10', busca: 'fin', isActive: 'true' })
      .set(auth)
      .expect(200);
    expect(departamentos.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 3,
        limit: 10,
        busca: 'fin',
        isActive: true,
      }),
    );
    await request(app.getHttpServer())
      .get('/departamento-pessoal/departamentos?isActive=x')
      .set(auth)
      .expect(400);
  });

  it('valida id numérico e repassa autor em atualização e inativação', async () => {
    await request(app.getHttpServer())
      .get('/departamento-pessoal/cargos/abc')
      .set(auth)
      .expect(400);
    cargos.update.mockResolvedValue({ id: 2, isActive: true });
    await request(app.getHttpServer())
      .patch('/departamento-pessoal/cargos/2')
      .set(auth)
      .send({ isActive: true })
      .expect(200);
    expect(cargos.update).toHaveBeenCalledWith(2, { isActive: true }, 7);
    departamentos.remove.mockResolvedValue({ id: 4, isActive: false });
    await request(app.getHttpServer())
      .delete('/departamento-pessoal/departamentos/4')
      .set(auth)
      .expect(200);
    expect(departamentos.remove).toHaveBeenCalledWith(4, 7);
  });
});
