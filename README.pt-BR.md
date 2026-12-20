# VSRepoExample

🇺🇸 [Read in English](README.md)

Projeto de exemplo do [**VSRepository**](https://github.com/VSRepository/VSRepository), uma biblioteca de _repository pattern_ para TypeScript, agnóstica de ORM e inspirada no Spring Data JPA.

O exemplo é uma API de livros (NestJS) implementada **quatro vezes, uma por branch**. A funcionalidade é exatamente a mesma, só muda como a camada de persistência é organizada. Assim dá para comparar as abordagens lado a lado.

> ⚠️ **O VSRepository ainda está em desenvolvimento.** A versão 3 do core está na tag `dev`, e o módulo do NestJS e o adapter do MikroORM também. A API pode mudar.

## As branches

| Branch                                                                                   | O que mostra                                                                                                              |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [`raw-prisma`](https://github.com/VSRepository/VSRepoExample/tree/raw-prisma)           | Prisma usado direto nos services, como o ORM costuma ser usado. Sem camada de repositório.                                |
| [`prisma-repo`](https://github.com/VSRepository/VSRepoExample/tree/prisma-repo)         | Arquitetura com repositories escritos à mão sobre o Prisma, com suas vantagens e o boilerplate que ela traz.             |
| [`main`](https://github.com/VSRepository/VSRepoExample/tree/main)                       | Os mesmos repositories, agora com o **VSRepository** (adapter do Prisma 7).                                               |
| [`mikro-orm`](https://github.com/VSRepository/VSRepoExample/tree/mikro-orm)             | A mesma API usando o **MikroORM** como ORM, para mostrar outro adapter e as particularidades de cada ORM.                |

Sugestão de leitura: `raw-prisma` → `prisma-repo` → `main` → `mikro-orm`.

### Comparando as branches

Os testes e2e são os mesmos em `raw-prisma`, `prisma-repo` e `main`, o que mostra que o comportamento não muda, só a arquitetura.

Pontos bons para olhar em cada branch:

- **`raw-prisma`:** `BookService.create` (transação, `tx` passado à mão, queries do Prisma no service) e o `AuthorService.findAll` com SQL montado manualmente.
- **`prisma-repo`:** `book.repository.ts` e `author.repository.ts` (o `options?.tx ?? this.prisma` repetido em todo método).
- **`main`:** `AuthorRepository` (`@EnableSoftDelete`), `@DynamicMethod`, `@QueryMethod`, `@Transactional()` no `BookService` e o query builder no `Book.findAll`.
- **`mikro-orm`:** as entities como classes com decorators (`Ref`, `Collection`), o `getReference` no `BookService.create` e o `ToJsonInterceptor`.

## Domínio

Três entidades:

- **Author:** nome, data de nascimento e nacionalidade. Tem _soft-delete_ (`deletedAt`) e é único pela combinação nome + data de nascimento + nacionalidade.
- **Book:** título, subtítulo, descrição, ISBN (único), data de publicação e autor.
- **Genre:** nome (único). Relação N:N com Book.

### Endpoints

| Método   | Rota                  | Descrição                                      |
| -------- | --------------------- | ---------------------------------------------- |
| `POST`   | `/author`             | Cria um autor                                  |
| `GET`    | `/author`             | Lista autores (filtros e paginação)            |
| `GET`    | `/author/:id`         | Busca um autor                                 |
| `PATCH`  | `/author/:id`         | Atualiza um autor                              |
| `DELETE` | `/author/:id`         | Remove um autor (soft-delete)                  |
| `POST`   | `/author/:id/recover` | Restaura um autor removido                     |
| `POST`   | `/book`               | Cria um livro (cria os gêneros que não existem) |
| `GET`    | `/book`               | Lista livros (filtros e paginação)             |
| `GET`    | `/book/:id`           | Busca um livro                                 |
| `PATCH`  | `/book/:id`           | Atualiza um livro                              |
| `DELETE` | `/book/:id`           | Remove um livro                                |

Filtros do `GET /author`: `name`, `nationality`, `minBirthDate`, `maxBirthDate`, `visibility`, `page` e `perPage`.
Filtros do `GET /book`: `title`, `authorId`, `genre`, `isbn`, `publicationDate`, `page` e `perPage`.

A documentação interativa (Swagger) fica em `http://localhost:3000/api-docs` com a aplicação rodando.

## Stack

- [NestJS](https://nestjs.com/) + TypeScript
- SQLite (via `better-sqlite3`)
- [Prisma 7](https://www.prisma.io/) (branches `raw-prisma`, `prisma-repo` e `main`) e [MikroORM 7](https://mikro-orm.io/) (branch `mikro-orm`)
- VSRepository: [`vsrepo`](https://github.com/VSRepository/VSRepository), [`@vsrepo/nestjs`](https://github.com/VSRepository/VSRepositoryNestJS), [`@vsrepo/prisma7-adapter`](https://github.com/VSRepository/VSRepoPrisma7Adapter) e [`@vsrepo/mikro-orm-adapter`](https://github.com/VSRepository/VSRepoMikroOrmAdapter)
- [Vitest](https://vitest.dev/) para os testes e2e
- [Bun](https://bun.sh/) como gerenciador de pacotes

## Como rodar

```bash
# 1. Escolha a branch que quer ver
git clone https://github.com/VSRepository/VSRepoExample.git
cd VSRepoExample
git checkout main   # ou raw-prisma, prisma-repo, mikro-orm

# 2. Instale as dependências
bun install

# 3. Configure as variáveis de ambiente
cp .env.example .env

# 4. Gere o client do Prisma (branches raw-prisma, prisma-repo e main)
bunx prisma generate

# 5. Crie o banco (branches raw-prisma, prisma-repo e main)
bunx prisma migrate deploy

# 6. Suba a aplicação
bun run start:dev
```

> Na branch `mikro-orm` os passos 4 e 5 não são necessários: ela não usa o Prisma, e o schema é criado e atualizado pelo MikroORM na inicialização da aplicação.

### Variáveis de ambiente

| Variável            | Descrição                                                                        | Padrão do `.env.example` |
| ------------------- | -------------------------------------------------------------------------------- | ------------------------ |
| `DATABASE_URL`      | Banco SQLite usado pela aplicação                                                | `file:./dev.db`          |
| `TEST_DATABASE_URL` | Banco SQLite usado pelos testes e2e (**precisa ser diferente** do `DATABASE_URL`) | `file:./test.db`         |
| `VS_LOG_LEVEL`      | Nível de log do VSRepository (`DEBUG`, `INFO`, `WARN`, `ERROR` ou `NONE`)        | `INFO`                   |

## Testes

```bash
bun run test:e2e
```

Os testes e2e **apagam os dados** do banco em que rodam. Por isso eles usam `TEST_DATABASE_URL` e se recusam a rodar se ele for igual a `DATABASE_URL`.

Nas branches com Prisma, aplique as migrations no banco de teste antes da primeira execução:

```bash
DATABASE_URL="file:./test.db" bunx prisma migrate deploy
```

Na branch `mikro-orm` isso não é necessário: os testes recriam o schema sozinhos.

## Aprenda mais

- [Documentação do VSRepository](https://github.com/VSRepository/VSRepository/tree/main/docs)
- [Repositório do VSRepository](https://github.com/VSRepository/VSRepository)

Achou um bug, tem uma dúvida ou uma sugestão? Abra uma issue no [repositório do VSRepository](https://github.com/VSRepository/VSRepository/issues). Feedback é muito bem-vindo, principalmente porque o projeto ainda está em desenvolvimento.
