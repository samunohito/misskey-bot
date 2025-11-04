import { inject, injectable } from "tsyringe";
import { eq } from "drizzle-orm";

import { users } from "../../db/schema";
import type { NewUser, User } from "../../interfaces/models";
import type { UserRepository } from "../../interfaces/repositories";
import { generateId } from "../../utils/id";
import { BaseRepository, type DatabaseClient } from "./base";

@injectable()
export class DrizzleUserRepository extends BaseRepository implements UserRepository {
  constructor(@inject("Database") db: DatabaseClient) {
    super(db);
  }

  async list(): Promise<User[]> {
    return await this.db.select().from(users);
  }

  async findById(id: string): Promise<User | null> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0] ?? null;
  }

  async create(data: Omit<NewUser, "id"> & { id?: string }): Promise<User> {
    const id = data.id ?? generateId();
    const toInsert: NewUser = {
      ...data,
      id
    };

    const [created] = await this.db.insert(users).values(toInsert).returning();
    if (created) {
      return created;
    }

    const fallback = await this.findById(id);
    if (!fallback) {
      throw new Error("Failed to persist user");
    }

    return fallback;
  }
}
