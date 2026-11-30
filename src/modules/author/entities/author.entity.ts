import { Entity, OneToMany, PrimaryKey, Property, Unique } from "@mikro-orm/decorators/legacy";
import { Book } from "../../book/entities/book.entity.js";
import { Collection } from "@mikro-orm/core";

@Entity()
@Unique({ properties: ["name", "birthDate", "nationality"] })
export class Author {
    @PrimaryKey()
    id: string = crypto.randomUUID();

    @Property()
    name: string;

    @Property({ type: "date", nullable: true })
    birthDate?: Date | null;

    @Property({ type: "text", nullable: true })
    nationality?: string | null;

    @Property()
    createdAt: Date = new Date();

    @Property({ onUpdate: () => new Date() })
    updatedAt: Date = new Date();

    @Property({ type: "date", nullable: true, runtimeType: "Date" })
    deletedAt?: Date | null;

    @OneToMany(() => Book, "author")
    books = new Collection<Book>(this);
}
