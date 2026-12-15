import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  JwtAuthGuard,
  type AuthenticatedRequest,
} from '@/core/auth/guards/jwt-auth.guard';
import { ListarCadastroDpQueryDto } from '../shared/cadastro-dp.dto';
import { DepartamentosService } from './departamentos.service';
import {
  AtualizarDepartamentoDto,
  CriarDepartamentoDto,
} from './dto/departamento.dto';

@UseGuards(JwtAuthGuard)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
@Controller('departamento-pessoal/departamentos')
export class DepartamentosController {
  constructor(private readonly service: DepartamentosService) {}

  @Post()
  create(
    @Body() dto: CriarDepartamentoDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.service.create(dto, request.user!.sub);
  }

  @Get()
  findAll(@Query() query: ListarCadastroDpQueryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AtualizarDepartamentoDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.service.update(id, dto, request.user!.sub);
  }

  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.service.remove(id, request.user!.sub);
  }
}
