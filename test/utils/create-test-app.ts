import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { SqlEntityManager, MikroORM } from "@mikro-orm/sqlite";
import { AppModule } from "../../src/app.module.js";
import { Author } from "../../src/modules/author/entities/author.entity.js";
import { Book } from "../../src/modules/book/entities/book.entity.js";
import { Genre } from "../../src/modules/book/entities/genre.entity.js";

export interface TestApp {
    app: INestApplication;
    em: SqlEntityManager;
}

export async function createTestApp(): Promise<TestApp> {
    // Last line of defense: these tests delete data, so they must only ever run against the test database.
    if (!process.env.TEST_DATABASE_URL || process.env.DATABASE_URL !== process.env.TEST_DATABASE_URL) {
        throw new Error("E2E tests must run through `bun run test:e2e` (DATABASE_URL must equal TEST_DATABASE_URL).");
    }

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

    const app = moduleRef.createNestApplication();
    await app.init();

    const orm = app.get(MikroORM);
    await orm.schema.refresh();

    return { app, em: orm.em.fork() };
}

/** Empties every data table while preserving the schema. */
export async function clearDatabase(em: SqlEntityManager): Promise<void> {
    em.clear();
    await em.nativeDelete(Book, {});
    await em.nativeDelete(Genre, {});
    await em.nativeDelete(Author, {});
    em.clear();
}
