import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearCatalogos1796953001523 implements MigrationInterface {
  name = 'CrearCatalogos1796953001523';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "categorias" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "slug" character varying(40) NOT NULL, "nombre" character varying(60) NOT NULL, "orden" smallint NOT NULL, CONSTRAINT "UQ_d7c32fbaefae4a73773e52c3165" UNIQUE ("slug"), CONSTRAINT "PK_3886a26251605c571c6b4f861fe" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "zonas" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "slug" character varying(40) NOT NULL, "nombre" character varying(60) NOT NULL, "orden" smallint NOT NULL, CONSTRAINT "UQ_07a54d3e0ecbca04716fdeed135" UNIQUE ("slug"), CONSTRAINT "PK_a2af808b9c6ed91c353fd980ab0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "ideal_para" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "slug" character varying(40) NOT NULL, "nombre" character varying(60) NOT NULL, "orden" smallint NOT NULL, CONSTRAINT "UQ_96fc558365c544a7c3bda963698" UNIQUE ("slug"), CONSTRAINT "PK_3c8137607414bf844eba1bb2296" PRIMARY KEY ("id"))`,
    );

    // Datos fijos de los catálogos (reglas de negocio, sección 2). Van en la migración
    // porque sin ellos la app no funciona: no son datos de prueba (esos van en la semilla).
    await queryRunner.query(`INSERT INTO "categorias" ("slug", "nombre", "orden") VALUES
            ('comida', 'Comida y bebida', 1),
            ('cultura', 'Cultura y arte', 2),
            ('naturaleza', 'Naturaleza y aire libre', 3),
            ('playa', 'Playa y río', 4),
            ('rumba', 'Rumba y música', 5),
            ('deporte', 'Deporte', 6),
            ('familiar', 'En familia', 7),
            ('compras', 'Compras y mercados', 8)`);
    await queryRunner.query(`INSERT INTO "zonas" ("slug", "nombre", "orden") VALUES
            ('riomar', 'Riomar', 1),
            ('norte-centro-historico', 'Norte-Centro Histórico', 2),
            ('suroccidente', 'Suroccidente', 3),
            ('suroriente', 'Suroriente', 4),
            ('metropolitana', 'Metropolitana', 5),
            ('puerto-colombia', 'Puerto Colombia', 6),
            ('soledad', 'Soledad', 7),
            ('malambo', 'Malambo', 8)`);
    await queryRunner.query(`INSERT INTO "ideal_para" ("slug", "nombre", "orden") VALUES
            ('pareja', 'Pareja', 1),
            ('amigos', 'Amigos', 2),
            ('familia', 'Familia', 3),
            ('solo', 'Solo', 4)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "ideal_para"`);
    await queryRunner.query(`DROP TABLE "zonas"`);
    await queryRunner.query(`DROP TABLE "categorias"`);
  }
}
