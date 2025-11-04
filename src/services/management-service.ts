import { inject, injectable } from "tsyringe";
import { z } from "zod";

import { AppError } from "../errors";
import type {
  AccountRepository,
  MessageRepository,
  ScheduleRepository,
  UserRepository
} from "../interfaces/repositories";

const userInputSchema = z.object({
  name: z.string().min(1)
});

const accountInputSchema = z.object({
  userId: z.string().min(1),
  label: z.string().min(1),
  instanceUrl: z.string().url(),
  accessToken: z.string().min(1)
});

const messageInputSchema = z.object({
  userId: z.string().min(1),
  content: z.string().min(1)
});

const scheduleInputSchema = z.object({
  accountId: z.string().min(1),
  messageId: z.string().min(1),
  intervalSeconds: z.coerce.number().int().positive(),
  nextRunAt: z.coerce.date()
});

@injectable()
export class ManagementService {
  constructor(
    @inject("UserRepository") private readonly users: UserRepository,
    @inject("AccountRepository") private readonly accounts: AccountRepository,
    @inject("MessageRepository") private readonly messages: MessageRepository,
    @inject("ScheduleRepository") private readonly schedules: ScheduleRepository
  ) {}

  async createUser(input: unknown) {
    const parsed = userInputSchema.parse(input);
    return await this.users.create({ name: parsed.name });
  }

  async listUsers() {
    return await this.users.list();
  }

  async getDashboardData(userId?: string | null) {
    const users = await this.users.list();
    const selectedUserId = userId ?? users[0]?.id ?? null;

    if (!selectedUserId) {
      return { users, selectedUserId: null, accounts: [], messages: [], schedules: [] };
    }

    const user = await this.users.findById(selectedUserId);
    if (!user) {
      throw new AppError("DATA_NOT_FOUND", 404, `User ${selectedUserId} not found`);
    }

    const [accounts, messages] = await Promise.all([
      this.accounts.listByUser(selectedUserId),
      this.messages.listByUser(selectedUserId)
    ]);

    const scheduleItems = [] as Array<{
      id: string;
      accountLabel: string;
      messageContent: string;
      intervalSeconds: number;
      nextRunAt: Date;
      lastRunAt: Date | null;
    }>;

    const messageCache = new Map<string, string>();

    for (const account of accounts) {
      const accountSchedules = await this.schedules.listByAccount(account.id);
      for (const schedule of accountSchedules) {
        let messageContent = messageCache.get(schedule.messageId);
        if (!messageContent) {
          const message = await this.messages.findById(schedule.messageId);
          messageContent = message?.content ?? "(削除済み)";
          messageCache.set(schedule.messageId, messageContent);
        }
        const ensuredContent = messageContent ?? "(削除済み)";

        scheduleItems.push({
          id: schedule.id,
          accountLabel: account.label,
          messageContent: ensuredContent,
          intervalSeconds: schedule.intervalSeconds,
          nextRunAt: schedule.nextRunAt,
          lastRunAt: schedule.lastRunAt ?? null
        });
      }
    }

    return {
      users,
      selectedUserId,
      accounts,
      messages,
      schedules: scheduleItems
    };
  }

  async listAccounts(userId: string) {
    await this.ensureUser(userId);
    return await this.accounts.listByUser(userId);
  }

  async listMessages(userId: string) {
    await this.ensureUser(userId);
    return await this.messages.listByUser(userId);
  }

  async createAccount(input: unknown) {
    const parsed = accountInputSchema.parse(input);
    await this.ensureUser(parsed.userId);
    return await this.accounts.create(parsed);
  }

  async createMessage(input: unknown) {
    const parsed = messageInputSchema.parse(input);
    await this.ensureUser(parsed.userId);
    return await this.messages.create(parsed);
  }

  async createSchedule(input: unknown) {
    const parsed = scheduleInputSchema.parse(input);
    const account = await this.accounts.findById(parsed.accountId);
    if (!account) {
      throw new AppError("DATA_NOT_FOUND", 404, `Account ${parsed.accountId} not found`);
    }

    const message = await this.messages.findById(parsed.messageId);
    if (!message) {
      throw new AppError("DATA_NOT_FOUND", 404, `Message ${parsed.messageId} not found`);
    }

    if (account.userId !== message.userId) {
      throw new AppError(
        "FORBIDDEN",
        403,
        "Account and message do not belong to the same user"
      );
    }

    return await this.schedules.create({
      accountId: parsed.accountId,
      messageId: parsed.messageId,
      intervalSeconds: parsed.intervalSeconds,
      nextRunAt: parsed.nextRunAt
    });
  }

  private async ensureUser(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError("DATA_NOT_FOUND", 404, `User ${userId} not found`);
    }
    return user;
  }
}
