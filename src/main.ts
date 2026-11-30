import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import helmet from "helmet";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { MikroORM } from "@mikro-orm/sqlite";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.use(helmet());
    app.enableShutdownHooks();

    const config = new DocumentBuilder().setTitle("VSRepoExample API").setVersion("1.0").build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("api-docs", app, document);

    await app.get(MikroORM).schema.update();

    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
