# VSRepoExample

🇧🇷 [Leia em português](README.pt-BR.md)

Example project for [**VSRepository**](https://github.com/VSRepository/VSRepository), a repository pattern library for TypeScript that is ORM-agnostic and inspired by Spring Data JPA.

The example is a books API (NestJS) implemented **four times, once per branch**. The functionality is exactly the same; only the way the persistence layer is organized changes. That makes it easy to compare the approaches side by side.

> ⚠️ **VSRepository is still under development.** Version 3 of the core is in the `dev` tag, as are the NestJS module and the MikroORM adapter. The API may change.

## The branches

| Branch                                                                                   | What it shows                                                                                                         |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [`raw-prisma`](https://github.com/VSRepository/VSRepoExample/tree/raw-prisma)           | Prisma used directly in the services, the way ORMs are usually used. No repository layer.                             |
| [`prisma-repo`](https://github.com/VSRepository/VSRepoExample/tree/prisma-repo)         | Repository architecture with hand-written repositories on top of Prisma, with its advantages and the boilerplate it brings. |
| [`main`](https://github.com/VSRepository/VSRepoExample/tree/main)                       | The same repositories, now using **VSRepository** (Prisma 7 adapter).                                                 |
| [`mikro-orm`](https://github.com/VSRepository/VSRepoExample/tree/mikro-orm)             | The same API using **MikroORM**, to show another adapter and the particularities of each ORM.                         |

Suggested reading order: `raw-prisma` → `prisma-repo` → `main` → `mikro-orm`.

### Comparing the branches

The e2e tests are the same in `raw-prisma`, `prisma-repo` and `main`, which shows that the behavior doesn't change, only the architecture.

Good places to look in each branch:

- **`raw-prisma`:** `BookService.create` (transaction, `tx` passed by hand, Prisma queries inside the service) and `AuthorService.findAll` with manually built SQL.
- **`prisma-repo`:** `book.repository.ts` and `author.repository.ts` (the `options?.tx ?? this.prisma` line repeated in every method).
- **`main`:** `AuthorRepository` (`@EnableSoftDelete`), `@DynamicMethod`, `@QueryMethod`, `@Transactional()` in `BookService` and the query builder in `Book.findAll`.
- **`mikro-orm`:** entities as classes with decorators (`Ref`, `Collection`), `getReference` in `BookService.create` and the `ToJsonInterceptor`.

## Domain

Three entities:

- **Author:** name, birth date and nationality. Has _soft-delete_ (`deletedAt`) and is unique by the combination of name + birth date + nationality.
- **Book:** title, subtitle, description, ISBN (unique), publication date and author.
- **Genre:** name (unique). N:N relation with Book.

### Endpoints

| Method   | Route                 | Description                                       |
| -------- | --------------------- | ------------------------------------------------- |
| `POST`   | `/author`             | Creates an author                                 |
| `GET`    | `/author`             | Lists authors (filters and pagination)            |
| `GET`    | `/author/:id`         | Gets an author                                    |
| `PATCH`  | `/author/:id`         | Updates an author                                 |
| `DELETE` | `/author/:id`         | Removes an author (soft-delete)                   |
| `POST`   | `/author/:id/recover` | Restores a removed author                         |
| `POST`   | `/book`               | Creates a book (creates the genres that don't exist yet) |
| `GET`    | `/book`               | Lists books (filters and pagination)              |
| `GET`    | `/book/:id`           | Gets a book                                       |
| `PATCH`  | `/book/:id`           | Updates a book                                    |
| `DELETE` | `/book/:id`           | Removes a book                                    |

`GET /author` filters: `name`, `nationality`, `minBirthDate`, `maxBirthDate`, `visibility`, `page` and `perPage`.
`GET /book` filters: `title`, `authorId`, `genre`, `isbn`, `publicationDate`, `page` and `perPage`.

The interactive documentation (Swagger) is available at `http://localhost:3000/api-docs` while the application is running.

## Stack

- [NestJS](https://nestjs.com/) + TypeScript
- SQLite (via `better-sqlite3`)
- [Prisma 7](https://www.prisma.io/) (`raw-prisma`, `prisma-repo` and `main` branches) and [MikroORM 7](https://mikro-orm.io/) (`mikro-orm` branch)
- VSRepository: [`vsrepo`](https://github.com/VSRepository/VSRepository), [`@vsrepo/nestjs`](https://github.com/VSRepository/VSRepositoryNestJS), [`@vsrepo/prisma7-adapter`](https://github.com/VSRepository/VSRepoPrisma7Adapter) and [`@vsrepo/mikro-orm-adapter`](https://github.com/VSRepository/VSRepoMikroOrmAdapter)
- [Vitest](https://vitest.dev/) for the e2e tests
- [Bun](https://bun.sh/) as the package manager

## Running the project

```bash
# 1. Pick the branch you want to look at
git clone https://github.com/VSRepository/VSRepoExample.git
cd VSRepoExample
git checkout main   # or raw-prisma, prisma-repo, mikro-orm

# 2. Install the dependencies
bun install

# 3. Set up the environment variables
cp .env.example .env

# 4. Generate the Prisma client (raw-prisma, prisma-repo and main branches)
bunx prisma generate

# 5. Create the database (raw-prisma, prisma-repo and main branches)
bunx prisma migrate deploy

# 6. Start the application
bun run start:dev
```

> On the `mikro-orm` branch, steps 4 and 5 are not needed: it doesn't use Prisma, and the schema is created and updated by MikroORM when the application starts.

### Environment variables

| Variable            | Description                                                                          | `.env.example` default |
| ------------------- | ------------------------------------------------------------------------------------ | ---------------------- |
| `DATABASE_URL`      | SQLite database used by the application                                              | `file:./dev.db`        |
| `TEST_DATABASE_URL` | SQLite database used by the e2e tests (**must be different** from `DATABASE_URL`)    | `file:./test.db`       |
| `VS_LOG_LEVEL`      | VSRepository log level (`DEBUG`, `INFO`, `WARN`, `ERROR` or `NONE`)                  | `INFO`                 |

## Tests

```bash
bun run test:e2e
```

The e2e tests **wipe the data** of the database they run on. That's why they use `TEST_DATABASE_URL` and refuse to run if it is equal to `DATABASE_URL`.

On the Prisma branches, apply the migrations to the test database before the first run:

```bash
DATABASE_URL="file:./test.db" bunx prisma migrate deploy
```

On the `mikro-orm` branch this isn't necessary: the tests recreate the schema by themselves.

## Learn more

- [VSRepository documentation](https://github.com/VSRepository/VSRepository/tree/main/docs)
- [VSRepository repository](https://github.com/VSRepository/VSRepository)

Found a bug, have a question or a suggestion? Open an issue in the [VSRepository repository](https://github.com/VSRepository/VSRepository/issues). Feedback is very welcome, especially since the project is still under development.
