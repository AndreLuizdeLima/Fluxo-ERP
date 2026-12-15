import { MigrationInterface, QueryRunner } from 'typeorm';

/** Cria os cadastros de cargos e departamentos. Não altera tabelas existentes. */
export class DepartamentoPessoalCadastros1797000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    for (const tabela of ['cargo', 'departamento']) {
      const cbo = tabela === 'cargo' ? '"cbo" varchar(6),' : '';
      const checkCbo =
        tabela === 'cargo'
          ? `CONSTRAINT "cargo_cbo_formato" CHECK ("cbo" ~ '^[0-9]{6}$'),`
          : '';
      await queryRunner.query(`
        CREATE TABLE "${tabela}" (
          "id" SERIAL PRIMARY KEY,
          "nome" varchar(100) NOT NULL,
          "nomeNormalizado" varchar(100) NOT NULL,
          "descricao" varchar(255),
          ${cbo}
          "isActive" boolean NOT NULL DEFAULT true,
          "criadoPorId" integer NOT NULL,
          "alteradoPorId" integer,
          "criadoEm" timestamp NOT NULL DEFAULT now(),
          "alteradoEm" timestamp NOT NULL DEFAULT now(),
          ${checkCbo}
          CONSTRAINT "${tabela}_criador_fk" FOREIGN KEY ("criadoPorId") REFERENCES "user"("id"),
          CONSTRAINT "${tabela}_editor_fk" FOREIGN KEY ("alteradoPorId") REFERENCES "user"("id")
        );
        CREATE UNIQUE INDEX "${tabela}_nome_unico" ON "${tabela}" ("nomeNormalizado");
      `);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT 1 FROM "cargo") OR EXISTS (SELECT 1 FROM "departamento") THEN
          RAISE EXCEPTION 'Exporte cargos e departamentos antes de reverter.';
        END IF;
      END $$;
      DROP TABLE "departamento";
      DROP TABLE "cargo";
    `);
  }
}
