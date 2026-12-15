import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AtualizarCargoDto, CriarCargoDto } from '../cargos/dto/cargo.dto';
import {
  AtualizarDepartamentoDto,
  CriarDepartamentoDto,
} from '../departamentos/dto/departamento.dto';
import { ListarCadastroDpQueryDto } from './cadastro-dp.dto';

const validar = async <T extends object>(tipo: new () => T, dados: object) => {
  const dto = plainToInstance(tipo, dados);
  const erros = await validate(dto, { whitelist: true });
  return { dto, campos: erros.map((erro) => erro.property) };
};

describe('DTOs do Departamento Pessoal', () => {
  it.each([{}, { nome: '' }, { nome: '   ' }, { nome: 10 }])(
    'exige nome em cargos e departamentos: %p',
    async (dados) => {
      expect((await validar(CriarCargoDto, dados)).campos).toContain('nome');
      expect((await validar(CriarDepartamentoDto, dados)).campos).toContain(
        'nome',
      );
    },
  );

  it('apara o nome e converte descrição vazia em null', async () => {
    const { dto, campos } = await validar(CriarDepartamentoDto, {
      nome: '  Comercial  ',
      descricao: '   ',
    });
    expect(campos).toEqual([]);
    expect(dto).toMatchObject({ nome: 'Comercial', descricao: null });
  });

  it('limita tamanho de nome e descrição', async () => {
    const { campos } = await validar(CriarCargoDto, {
      nome: 'a'.repeat(101),
      descricao: 'b'.repeat(256),
    });
    expect(campos).toEqual(['nome', 'descricao']);
  });

  it.each([
    ['252405', '252405'],
    ['2524-05', '252405'],
    [' 252.405 ', '252405'],
    ['', null],
  ])('normaliza CBO válido %p', async (cbo, esperado) => {
    const { dto, campos } = await validar(CriarCargoDto, { nome: 'X', cbo });
    expect(campos).toEqual([]);
    expect(dto.cbo).toBe(esperado);
  });

  it.each(['12345', '1234567', '25240A', 252405])(
    'rejeita CBO estruturalmente inválido %p',
    async (cbo) => {
      expect((await validar(CriarCargoDto, { nome: 'X', cbo })).campos).toEqual(
        ['cbo'],
      );
    },
  );

  it('aceita atualização parcial, reativação e rejeita isActive inválido', async () => {
    expect((await validar(AtualizarCargoDto, {})).campos).toEqual([]);
    expect(
      (await validar(AtualizarDepartamentoDto, { isActive: true })).campos,
    ).toEqual([]);
    expect(
      (await validar(AtualizarCargoDto, { isActive: 'sim' })).campos,
    ).toEqual(['isActive']);
    expect((await validar(AtualizarCargoDto, { nome: ' ' })).campos).toEqual([
      'nome',
    ]);
  });

  it('converte filtros de consulta', async () => {
    const { dto, campos } = await validar(ListarCadastroDpQueryDto, {
      page: '2',
      limit: '5',
      busca: ' ana ',
      isActive: 'false',
    });
    expect(campos).toEqual([]);
    expect(dto).toMatchObject({
      page: 2,
      limit: 5,
      busca: 'ana',
      isActive: false,
    });
    expect(
      (await validar(ListarCadastroDpQueryDto, { isActive: 'talvez' })).campos,
    ).toEqual(['isActive']);
    expect(
      (await validar(ListarCadastroDpQueryDto, { limit: '500' })).campos,
    ).toEqual(['limit']);
  });
});
