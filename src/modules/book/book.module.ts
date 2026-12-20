import { Module } from "@nestjs/common";
import { BookService } from "./book.service.js";
import { BookController } from "./book.controller.js";
import { BookRepository } from "./repositories/book.repository.js";
import { VSRepositoryModule } from "@vsrepo/nestjs";
import { Book } from "./entities/book.entity.js";
import { AuthorModule } from "../author/author.module.js";
import { Genre } from "./entities/genre.entity.js";
import { GenreRepository } from "./repositories/genre.repository.js";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";

@Module({
    imports: [
<<<<<<< HEAD
        VSRepositoryModule.forFeature<MikroOrmAdapter<Book>>({ config: { entity: Book }, entityName: "Book" }),
        VSRepositoryModule.forFeature<MikroOrmAdapter<Genre>>({ config: { entity: Genre }, entityName: "Genre" }),
=======
        VSRepositoryModule.forFeature<MikroOrmAdapter<Book>>("Book", { entity: Book }),
        VSRepositoryModule.forFeature<MikroOrmAdapter<Genre>>("Genre", { entity: Genre }),
>>>>>>> 0043f85d7022de7ce9f0067dba6bd9478af5cc08
        AuthorModule,
    ],
    controllers: [BookController],
    providers: [BookService, BookRepository, GenreRepository],
    exports: [BookService],
})
export class BookModule {}
