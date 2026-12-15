import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/core/users/entities/user.entity';
import { CadastroDpService } from '../shared/cadastro-dp.service';
import { camposPublicos } from '../shared/cadastro-dp.publico';
import {
  AtualizarDepartamentoDto,
  CriarDepartamentoDto,
} from './dto/departamento.dto';
import { Departamento } from './entities/departamento.entity';

@Injectable()
export class DepartamentosService extends CadastroDpService<
  Departamento,
  ReturnType<typeof camposPublicos>
> {
  protected readonly naoEncontrado = 'Departamento não encontrado.';
  protected readonly duplicado = 'Já existe um departamento com este nome.';
  protected publico = camposPublicos;

  constructor(
    @InjectRepository(Departamento) repository: Repository<Departamento>,
    @InjectRepository(User) userRepository: Repository<User>,
  ) {
    super(repository, userRepository);
  }

  create(dto: CriarDepartamentoDto, usuarioId: number) {
    return this.criarRegistro(dto, usuarioId);
  }

  update(id: number, dto: AtualizarDepartamentoDto, usuarioId: number) {
    return this.atualizarRegistro(id, dto, usuarioId);
  }
}
