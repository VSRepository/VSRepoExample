import { Entity, ManyToMany, ManyToOne, PrimaryKey, Property } from "@mikro-orm/decorators/legacy";
import { Author } from "../../author/entities/author.entity.js";
import { Genre } from "./genre.entity.js";
import { Collection, type Ref } from "@mikro-orm/core";

@Entity()
export class Book {
    @PrimaryKey()
    id: string = crypto.randomUUID();

    @Property()
    title: string;

    @Property({ type: "text", nullable: true })
    subtitle?: string | null;

    @Property({ type: "text", nullable: true })
    description?: string | null;

    @Property({ unique: true, nullable: true })
    isbn?: string | null;

    @Property({ type: "date", nullable: true })
    publicationDate?: Date | null;

    @Property()
    createdAt: Date = new Date();

    @Property({ onUpdate: () => new Date() })
    updatedAt: Date = new Date();

    @ManyToOne(() => Author, { ref: true })
    author: Ref<Author>;

    @ManyToMany(() => Genre)
    genres = new Collection<Genre>(this);
}
