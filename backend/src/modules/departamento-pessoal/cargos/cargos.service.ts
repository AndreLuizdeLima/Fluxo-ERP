import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/core/users/entities/user.entity';
import { CadastroDpService } from '../shared/cadastro-dp.service';
import { camposPublicos } from '../shared/cadastro-dp.publico';
import { AtualizarCargoDto, CriarCargoDto } from './dto/cargo.dto';
import { Cargo } from './entities/cargo.entity';

const publico = (cargo: Cargo) => ({
  ...camposPublicos(cargo),
  cbo: cargo.cbo ?? null,
});

@Injectable()
export class CargosService extends CadastroDpService<
  Cargo,
  ReturnType<typeof publico>
> {
  protected readonly naoEncontrado = 'Cargo não encontrado.';
  protected readonly duplicado = 'Já existe um cargo com este nome.';
  protected publico = publico;

  constructor(
    @InjectRepository(Cargo) repository: Repository<Cargo>,
    @InjectRepository(User) userRepository: Repository<User>,
  ) {
    super(repository, userRepository);
  }

  create(dto: CriarCargoDto, usuarioId: number) {
    return this.criarRegistro({ ...dto, cbo: dto.cbo ?? null }, usuarioId);
  }

  update(id: number, dto: AtualizarCargoDto, usuarioId: number) {
    return this.atualizarRegistro(id, dto, usuarioId);
  }
}
