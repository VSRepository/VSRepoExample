import { EntityManager } from "@mikro-orm/sqlite";
import { MikroOrmTypes } from "@vsrepo/mikro-orm-adapter";

export type OrmTypes = MikroOrmTypes<EntityManager>;
