import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearModeloMvp1797029134909 implements MigrationInterface {
  name = 'CrearModeloMvp1797029134909';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "usuarios" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "nombre" character varying(60) NOT NULL, "email" character varying(254) NOT NULL, "password_hash" character varying(100) NOT NULL, "rol" character varying(10) NOT NULL DEFAULT 'usuario', "nivel" character varying(20) NOT NULL DEFAULT 'nuevo-explorador', "bio" character varying(300), "foto_url" character varying(500), "refresh_token_hash" character varying(255), "creado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"), CONSTRAINT "CHK_usuarios_email_minusculas" CHECK ("email" = lower("email")), CONSTRAINT "CHK_usuarios_nivel" CHECK ("nivel" IN ('nuevo-explorador', 'explorador-activo', 'guia-local', 'referente')), CONSTRAINT "CHK_usuarios_rol" CHECK ("rol" IN ('usuario', 'admin')), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "fotos" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "plan_id" uuid NOT NULL, "url" character varying(500) NOT NULL, "public_id" character varying(255) NOT NULL, "orden" smallint NOT NULL, "credito" character varying(120), "licencia" character varying(60), CONSTRAINT "UQ_fotos_plan_orden" UNIQUE ("plan_id", "orden"), CONSTRAINT "CHK_fotos_orden" CHECK ("orden" BETWEEN 1 AND 5), CONSTRAINT "PK_929dc0abc9924e9f2797dbca023" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "paradas" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "plan_id" uuid NOT NULL, "orden" smallint NOT NULL, "nombre" character varying(80) NOT NULL, "direccion" character varying(150) NOT NULL, "nota" character varying(200), "latitud" numeric(9,6), "longitud" numeric(9,6), CONSTRAINT "UQ_paradas_plan_orden" UNIQUE ("plan_id", "orden"), CONSTRAINT "CHK_paradas_orden" CHECK ("orden" BETWEEN 1 AND 8), CONSTRAINT "PK_6c26d107e6fa40baa39e6d9b12f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "plan_ideal_para" ("plan_id" uuid NOT NULL, "ideal_para_id" uuid NOT NULL, CONSTRAINT "PK_0727ea8c390d285c18977dd82d5" PRIMARY KEY ("plan_id", "ideal_para_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_cc24f1712d767072d8aba77b61" ON "plan_ideal_para" ("ideal_para_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "planes" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "titulo" character varying(80) NOT NULL, "descripcion" character varying(1000) NOT NULL, "categoria_id" uuid NOT NULL, "zona_id" uuid NOT NULL, "costo_por_persona" integer NOT NULL, "duracion_minutos" smallint NOT NULL, "estado" character varying(10) NOT NULL DEFAULT 'publicado', "es_muestra" boolean NOT NULL DEFAULT false, "puntaje" numeric(6,4), "puntaje_calculado_en" TIMESTAMP WITH TIME ZONE, "publicado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "autor_id" uuid NOT NULL, "creado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_planes_duracion" CHECK ("duracion_minutos" BETWEEN 30 AND 720), CONSTRAINT "CHK_planes_costo" CHECK ("costo_por_persona" BETWEEN 0 AND 2000000), CONSTRAINT "CHK_planes_estado" CHECK ("estado" IN ('publicado', 'oculto')), CONSTRAINT "PK_91be19f449ba03767fe51acdebc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_93fac58b3f6e381e4084a1eb26" ON "planes" ("categoria_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_17b37b981edf2ff23ab227e1eb" ON "planes" ("zona_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e889c5f95acf0ee123577facfc" ON "planes" ("autor_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "comentarios" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "plan_id" uuid NOT NULL, "autor_id" uuid NOT NULL, "texto" character varying(500) NOT NULL, "editado" boolean NOT NULL DEFAULT false, "oculto" boolean NOT NULL DEFAULT false, "es_muestra" boolean NOT NULL DEFAULT false, "creado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_b60b1468bb275db8d5e875c4a78" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9875e13840e3c93dd3f58a5ee7" ON "comentarios" ("plan_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c30e8d64c125cf3a1ece50126a" ON "comentarios" ("autor_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "reportes" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "reportante_id" uuid NOT NULL, "plan_id" uuid, "comentario_id" uuid, "motivo" character varying(20) NOT NULL, "detalle" character varying(300), "estado" character varying(12) NOT NULL DEFAULT 'pendiente', "resuelto_por_id" uuid, "resuelto_en" TIMESTAMP WITH TIME ZONE, "creado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_reportes_reportante_comentario" UNIQUE ("reportante_id", "comentario_id"), CONSTRAINT "UQ_reportes_reportante_plan" UNIQUE ("reportante_id", "plan_id"), CONSTRAINT "CHK_reportes_detalle_otro" CHECK ("motivo" <> 'otro' OR "detalle" IS NOT NULL), CONSTRAINT "CHK_reportes_estado" CHECK ("estado" IN ('pendiente', 'confirmado', 'descartado')), CONSTRAINT "CHK_reportes_motivo" CHECK ("motivo" IN ('spam', 'ofensivo', 'informacion_falsa', 'otro')), CONSTRAINT "CHK_reportes_un_objetivo" CHECK (("plan_id" IS NULL) <> ("comentario_id" IS NULL)), CONSTRAINT "PK_4204634633cb4099bc06b27a17e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_23ef28b4e7ea9fd7e876fdf5df" ON "reportes" ("plan_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_74c14664bd1be79028ca7eae2f" ON "reportes" ("comentario_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_a153a21218cfdaa6223837a691" ON "reportes" ("estado") `,
    );
    await queryRunner.query(
      `CREATE TABLE "calificaciones" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "plan_id" uuid NOT NULL, "usuario_id" uuid NOT NULL, "valor" smallint NOT NULL, "es_muestra" boolean NOT NULL DEFAULT false, "creado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "actualizado_en" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_calificaciones_plan_usuario" UNIQUE ("plan_id", "usuario_id"), CONSTRAINT "CHK_calificaciones_valor" CHECK ("valor" BETWEEN 1 AND 5), CONSTRAINT "PK_45fac93d6e61f7cd3b4f28020b0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2c659b1ff27e23cf97d70fb25c" ON "calificaciones" ("usuario_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "fotos" ADD CONSTRAINT "FK_81d3ed85159c5a1302ba00b7f38" FOREIGN KEY ("plan_id") REFERENCES "planes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "paradas" ADD CONSTRAINT "FK_f5b6a62f73098f126f4bb7c13b5" FOREIGN KEY ("plan_id") REFERENCES "planes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "plan_ideal_para" ADD CONSTRAINT "FK_4daf926c8ef7ed1bdd4a69a1aad" FOREIGN KEY ("plan_id") REFERENCES "planes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "plan_ideal_para" ADD CONSTRAINT "FK_cc24f1712d767072d8aba77b61d" FOREIGN KEY ("ideal_para_id") REFERENCES "ideal_para"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "planes" ADD CONSTRAINT "FK_93fac58b3f6e381e4084a1eb262" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "planes" ADD CONSTRAINT "FK_17b37b981edf2ff23ab227e1eb2" FOREIGN KEY ("zona_id") REFERENCES "zonas"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "planes" ADD CONSTRAINT "FK_e889c5f95acf0ee123577facfc6" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comentarios" ADD CONSTRAINT "FK_9875e13840e3c93dd3f58a5ee7b" FOREIGN KEY ("plan_id") REFERENCES "planes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comentarios" ADD CONSTRAINT "FK_c30e8d64c125cf3a1ece50126a2" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" ADD CONSTRAINT "FK_ccee39673b1d0b22970579017e4" FOREIGN KEY ("reportante_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" ADD CONSTRAINT "FK_23ef28b4e7ea9fd7e876fdf5df0" FOREIGN KEY ("plan_id") REFERENCES "planes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" ADD CONSTRAINT "FK_74c14664bd1be79028ca7eae2f6" FOREIGN KEY ("comentario_id") REFERENCES "comentarios"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" ADD CONSTRAINT "FK_7b4561300dbefdfdd45d7c5a43d" FOREIGN KEY ("resuelto_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "calificaciones" ADD CONSTRAINT "FK_bcf3f6b4bb34104f51d474eb485" FOREIGN KEY ("plan_id") REFERENCES "planes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "calificaciones" ADD CONSTRAINT "FK_2c659b1ff27e23cf97d70fb25c8" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );

    // Escrito a mano (TypeORM no sabe declarar DESC): es el índice del feed, que filtra
    // los planes publicados y los ordena por puntaje (mayor primero, los sin calcular al final)
    // y luego por fecha de publicación. En la entidad está con `synchronize: false`.
    await queryRunner.query(
      `CREATE INDEX "IDX_planes_feed" ON "planes" ("estado", "puntaje" DESC NULLS LAST, "publicado_en" DESC)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_planes_feed"`);
    await queryRunner.query(
      `ALTER TABLE "calificaciones" DROP CONSTRAINT "FK_2c659b1ff27e23cf97d70fb25c8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "calificaciones" DROP CONSTRAINT "FK_bcf3f6b4bb34104f51d474eb485"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" DROP CONSTRAINT "FK_7b4561300dbefdfdd45d7c5a43d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" DROP CONSTRAINT "FK_74c14664bd1be79028ca7eae2f6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" DROP CONSTRAINT "FK_23ef28b4e7ea9fd7e876fdf5df0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reportes" DROP CONSTRAINT "FK_ccee39673b1d0b22970579017e4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comentarios" DROP CONSTRAINT "FK_c30e8d64c125cf3a1ece50126a2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comentarios" DROP CONSTRAINT "FK_9875e13840e3c93dd3f58a5ee7b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "planes" DROP CONSTRAINT "FK_e889c5f95acf0ee123577facfc6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "planes" DROP CONSTRAINT "FK_17b37b981edf2ff23ab227e1eb2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "planes" DROP CONSTRAINT "FK_93fac58b3f6e381e4084a1eb262"`,
    );
    await queryRunner.query(
      `ALTER TABLE "plan_ideal_para" DROP CONSTRAINT "FK_cc24f1712d767072d8aba77b61d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "plan_ideal_para" DROP CONSTRAINT "FK_4daf926c8ef7ed1bdd4a69a1aad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "paradas" DROP CONSTRAINT "FK_f5b6a62f73098f126f4bb7c13b5"`,
    );
    await queryRunner.query(`ALTER TABLE "fotos" DROP CONSTRAINT "FK_81d3ed85159c5a1302ba00b7f38"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_2c659b1ff27e23cf97d70fb25c"`);
    await queryRunner.query(`DROP TABLE "calificaciones"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_a153a21218cfdaa6223837a691"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_74c14664bd1be79028ca7eae2f"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_23ef28b4e7ea9fd7e876fdf5df"`);
    await queryRunner.query(`DROP TABLE "reportes"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_c30e8d64c125cf3a1ece50126a"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_9875e13840e3c93dd3f58a5ee7"`);
    await queryRunner.query(`DROP TABLE "comentarios"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_e889c5f95acf0ee123577facfc"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_17b37b981edf2ff23ab227e1eb"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_93fac58b3f6e381e4084a1eb26"`);
    await queryRunner.query(`DROP TABLE "planes"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_cc24f1712d767072d8aba77b61"`);
    await queryRunner.query(`DROP TABLE "plan_ideal_para"`);
    await queryRunner.query(`DROP TABLE "paradas"`);
    await queryRunner.query(`DROP TABLE "fotos"`);
    await queryRunner.query(`DROP TABLE "usuarios"`);
  }
}
