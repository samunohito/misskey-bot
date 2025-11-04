import { inject, injectable } from "tsyringe";
import { eq, lte } from "drizzle-orm";

import { schedules } from "../../db/schema";
import type { NewSchedule, Schedule } from "../../interfaces/models";
import type { ScheduleRepository } from "../../interfaces/repositories";
import { generateId } from "../../utils/id";
import { BaseRepository, type DatabaseClient } from "./base";

@injectable()
export class DrizzleScheduleRepository extends BaseRepository implements ScheduleRepository {
  constructor(@inject("Database") db: DatabaseClient) {
    super(db);
  }

  async listDue(now: Date): Promise<Schedule[]> {
    return await this.db.select().from(schedules).where(lte(schedules.nextRunAt, now));
  }

  async listByAccount(accountId: string): Promise<Schedule[]> {
    return await this.db.select().from(schedules).where(eq(schedules.accountId, accountId));
  }

  async create(data: Omit<NewSchedule, "id"> & { id?: string }): Promise<Schedule> {
    const id = data.id ?? generateId();
    const toInsert: NewSchedule = { ...data, id };
    const [created] = await this.db.insert(schedules).values(toInsert).returning();
    if (created) {
      return created;
    }

    const fallback = await this.findById(id);
    if (!fallback) {
      throw new Error("Failed to persist schedule");
    }

    return fallback;
  }

  async update(schedule: Schedule): Promise<void> {
    await this.db
      .update(schedules)
      .set({
        nextRunAt: schedule.nextRunAt,
        lastRunAt: schedule.lastRunAt
      })
      .where(eq(schedules.id, schedule.id));
  }

  private async findById(id: string): Promise<Schedule | null> {
    const result = await this.db.select().from(schedules).where(eq(schedules.id, id)).limit(1);
    return result[0] ?? null;
  }
}
