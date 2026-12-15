import {
  Check,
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

@Entity('cargo')
@Check('cargo_cbo_formato', `"cbo" ~ '^[0-9]{6}$'`)
export class Cargo {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  nome!: string;

  /** Nome aparado e em minúsculas; garante unicidade sem expor ao cliente. */
  @Index('cargo_nome_unico', { unique: true })
  @Column({ length: 100 })
  nomeNormalizado!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  descricao!: string | null;

  /** Código CBO com seis dígitos, sem máscara. Pode repetir entre cargos. */
  @Column({ type: 'varchar', length: 6, nullable: true })
  cbo!: string | null;

  @Column({ default: true })
  isActive!: boolean;

  @Column()
  criadoPorId!: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({
    name: 'criadoPorId',
    foreignKeyConstraintName: 'cargo_criador_fk',
  })
  criadoPor!: User;

  @Column({ type: 'integer', nullable: true })
  alteradoPorId!: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({
    name: 'alteradoPorId',
    foreignKeyConstraintName: 'cargo_editor_fk',
  })
  alteradoPor!: User | null;

  @CreateDateColumn()
  criadoEm!: Date;

  @UpdateDateColumn()
  alteradoEm!: Date;
}
