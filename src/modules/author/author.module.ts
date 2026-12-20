import { Module } from "@nestjs/common";
import { AuthorService } from "./author.service.js";
import { AuthorController } from "./author.controller.js";
import { VSRepositoryModule } from "@vsrepo/nestjs";
import { Author } from "./entities/author.entity.js";
import { AuthorRepository } from "./author.repository.js";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";

@Module({
    imports: [VSRepositoryModule.forFeature<MikroOrmAdapter<Author>>({ config: { entity: Author } })],
    controllers: [AuthorController],
    providers: [AuthorService, AuthorRepository],
    exports: [AuthorService],
})
export class AuthorModule {}
