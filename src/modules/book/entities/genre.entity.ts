import { Entity, ManyToMany, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import { Book } from "./book.entity.js";
import { Collection } from "@mikro-orm/core";

@Entity()
export class Genre {
    @PrimaryKey()
    id: string = crypto.randomUUID();

    @Property()
    name: string;

    @Property()
    createdAt: Date = new Date();

    @Property({ onUpdate: () => new Date() })
    updatedAt: Date = new Date();

    @ManyToMany(() => Book, "genres")
    books = new Collection<Book>(this);

    constructor(name: string) {
        this.name = name;
    }
}
