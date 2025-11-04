import { inject, injectable } from "tsyringe";
import { eq } from "drizzle-orm";

import { messages } from "../../db/schema";
import type { Message, NewMessage } from "../../interfaces/models";
import type { MessageRepository } from "../../interfaces/repositories";
import { generateId } from "../../utils/id";
import { BaseRepository, type DatabaseClient } from "./base";

@injectable()
export class DrizzleMessageRepository extends BaseRepository implements MessageRepository {
  constructor(@inject("Database") db: DatabaseClient) {
    super(db);
  }

  async listByUser(userId: string): Promise<Message[]> {
    return await this.db.select().from(messages).where(eq(messages.userId, userId));
  }

  async findById(id: string): Promise<Message | null> {
    const result = await this.db.select().from(messages).where(eq(messages.id, id)).limit(1);
    return result[0] ?? null;
  }

  async create(data: Omit<NewMessage, "id"> & { id?: string }): Promise<Message> {
    const id = data.id ?? generateId();
    const toInsert: NewMessage = { ...data, id };
    const [created] = await this.db.insert(messages).values(toInsert).returning();
    if (created) {
      return created;
    }

    const fallback = await this.findById(id);
    if (!fallback) {
      throw new Error("Failed to persist message");
    }

    return fallback;
  }
}
