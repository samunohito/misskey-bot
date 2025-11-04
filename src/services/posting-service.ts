import { inject, injectable } from "tsyringe";

import { AppError } from "../errors";
import type {
  AccountRepository,
  MessageRepository,
  ScheduleRepository
} from "../interfaces/repositories";
import type { MisskeyClient } from "../infrastructure/misskey/client";

export interface PostingResult {
  scheduleId: string;
  status: "posted" | "skipped" | "failed";
  reason?: string;
}

@injectable()
export class PostingService {
  constructor(
    @inject("ScheduleRepository") private readonly schedules: ScheduleRepository,
    @inject("AccountRepository") private readonly accounts: AccountRepository,
    @inject("MessageRepository") private readonly messages: MessageRepository,
    @inject("MisskeyClient") private readonly misskey: MisskeyClient
  ) {}

  async processDue(now: Date = new Date()): Promise<PostingResult[]> {
    const dueSchedules = await this.schedules.listDue(now);
    const results: PostingResult[] = [];

    for (const schedule of dueSchedules) {
      try {
        const account = await this.accounts.findById(schedule.accountId);
        if (!account) {
          throw new AppError("DATA_NOT_FOUND", 404, `Account ${schedule.accountId} not found`);
        }

        const message = await this.messages.findById(schedule.messageId);
        if (!message) {
          throw new AppError("DATA_NOT_FOUND", 404, `Message ${schedule.messageId} not found`);
        }

        await this.misskey.createNote(account.instanceUrl, account.accessToken, message.content);

        const nextRun = new Date(now.getTime() + schedule.intervalSeconds * 1000);
        await this.schedules.update({
          ...schedule,
          lastRunAt: now,
          nextRunAt: nextRun
        });

        results.push({ scheduleId: schedule.id, status: "posted" });
      } catch (error) {
        const reason = error instanceof Error ? error.message : "Unknown error";
        results.push({ scheduleId: schedule.id, status: "failed", reason });
      }
    }

    return results;
  }
}
