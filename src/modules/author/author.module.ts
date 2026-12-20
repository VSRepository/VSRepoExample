import { Module } from "@nestjs/common";
import { AuthorService } from "./author.service.js";
import { AuthorController } from "./author.controller.js";
import { VSRepositoryModule } from "@vsrepo/nestjs";
import { Author } from "./entities/author.entity.js";
import { AuthorRepository } from "./author.repository.js";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";

@Module({
<<<<<<< HEAD
    imports: [VSRepositoryModule.forFeature<MikroOrmAdapter<Author>>({ config: { entity: Author } })],
=======
    imports: [VSRepositoryModule.forFeature<MikroOrmAdapter<Author>>({ entity: Author })],
>>>>>>> 0043f85d7022de7ce9f0067dba6bd9478af5cc08
    controllers: [AuthorController],
    providers: [AuthorService, AuthorRepository],
    exports: [AuthorService],
})
export class AuthorModule {}
