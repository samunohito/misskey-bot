import { inject, injectable } from "tsyringe";
import { eq } from "drizzle-orm";

import { accounts } from "../../db/schema";
import type { Account, NewAccount } from "../../interfaces/models";
import type { AccountRepository } from "../../interfaces/repositories";
import { generateId } from "../../utils/id";
import { BaseRepository, type DatabaseClient } from "./base";

@injectable()
export class DrizzleAccountRepository extends BaseRepository implements AccountRepository {
  constructor(@inject("Database") db: DatabaseClient) {
    super(db);
  }

  async listByUser(userId: string): Promise<Account[]> {
    return await this.db.select().from(accounts).where(eq(accounts.userId, userId));
  }

  async findById(id: string): Promise<Account | null> {
    const result = await this.db.select().from(accounts).where(eq(accounts.id, id)).limit(1);
    return result[0] ?? null;
  }

  async create(data: Omit<NewAccount, "id"> & { id?: string }): Promise<Account> {
    const id = data.id ?? generateId();
    const toInsert: NewAccount = { ...data, id };
    const [created] = await this.db.insert(accounts).values(toInsert).returning();
    if (created) {
      return created;
    }

    const fallback = await this.findById(id);
    if (!fallback) {
      throw new Error("Failed to persist account");
    }

    return fallback;
  }
}
