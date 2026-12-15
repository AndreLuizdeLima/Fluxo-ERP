import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '@/core/users/entities/user.entity';

@Entity('departamento')
export class Departamento {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  nome!: string;

  /** Nome aparado e em minúsculas; garante unicidade sem expor ao cliente. */
  @Index('departamento_nome_unico', { unique: true })
  @Column({ length: 100 })
  nomeNormalizado!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descricao!: string | null;

  @Column({ default: true })
  isActive!: boolean;

  @Column()
  criadoPorId!: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({
    name: 'criadoPorId',
    foreignKeyConstraintName: 'departamento_criador_fk',
  })
  criadoPor!: User;

  @Column({ type: 'integer', nullable: true })
  alteradoPorId!: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({
    name: 'alteradoPorId',
    foreignKeyConstraintName: 'departamento_editor_fk',
  })
  alteradoPor!: User | null;

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  alteradoEm!: Date;
}
