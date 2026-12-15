import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '@/core/auth/auth.module';
import { User } from '@/core/users/entities/user.entity';
import { CargosController } from './cargos.controller';
import { CargosService } from './cargos.service';
import { Cargo } from './entities/cargo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cargo, User]), AuthModule],
  controllers: [CargosController],
  providers: [CargosService],
})
export class CargosModule {}
