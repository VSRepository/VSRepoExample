import { Module, ValidationPipe } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";
import { AuthorModule } from "./modules/author/author.module.js";
import { ConfigModule, ConfigType } from "@nestjs/config";
import { VSRepositoryModule } from "@vsrepo/nestjs";
import { BookModule } from "./modules/book/book.module.js";
import { VSRepoExceptionFilter } from "./common/filters/vsrepo-exception.filter.js";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter.js";
import { UnknownExceptionFilter } from "./common/filters/unknown-exception.filter.js";
import appConfig from "./configs/app.config.js";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { ReflectMetadataProvider } from "@mikro-orm/decorators/legacy";
import { EntityManager, SqliteDriver } from "@mikro-orm/sqlite";
import { MikroOrmAdapter } from "@vsrepo/mikro-orm-adapter";
import { Author } from "./modules/author/entities/author.entity.js";
import { Book } from "./modules/book/entities/book.entity.js";
import { Genre } from "./modules/book/entities/genre.entity.js";
import { ToJsonInterceptor } from "./common/interceptors/to-json.interceptor.js";
import { VSLogLevel } from "vsrepo";

@Module({
    imports: [
        AuthorModule,
        ConfigModule.forRoot({ isGlobal: true, load: [appConfig] }),
        MikroOrmModule.forRootAsync({
            driver: SqliteDriver,
            imports: [ConfigModule.forFeature(appConfig)],
            inject: [appConfig.KEY],
            useFactory: (config: ConfigType<typeof appConfig>) => ({
                entities: [Author, Book, Genre],
                clientUrl: config.databaseUrl,
                metadataProvider: ReflectMetadataProvider,
                ignoreUndefinedInQuery: true,
            }),
        }),
        VSRepositoryModule.forRootAsync({
            inject: [EntityManager, appConfig.KEY],
            useFactory: (em: EntityManager, config: ConfigType<typeof appConfig>) => ({
                adapter: MikroOrmAdapter,
                dbClient: em,
                softDeleteField: "deletedAt",
                logLevel: config.vsLogLevel,
                adapterConfig: { escapeLikeWildcards: true, logLevel: VSLogLevel.INFO },
            }),
        }),
        BookModule,
    ],
    controllers: [AppController],
    providers: [
        {
            provide: APP_PIPE,
            useValue: new ValidationPipe({
                transform: true,
                whitelist: true,
                forbidNonWhitelisted: true,
            }),
        },
        { provide: APP_FILTER, useClass: UnknownExceptionFilter },
        { provide: APP_FILTER, useClass: VSRepoExceptionFilter },
        { provide: APP_FILTER, useClass: HttpExceptionFilter },
        { provide: APP_INTERCEPTOR, useClass: ToJsonInterceptor },
        AppService,
    ],
})
export class AppModule {}
