import type { Account, Message, NewAccount, NewMessage, NewSchedule, NewUser, Schedule, User } from "./models";

export interface UserRepository {
  list(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  create(data: Omit<NewUser, "id"> & { id?: string }): Promise<User>;
}

export interface AccountRepository {
  listByUser(userId: string): Promise<Account[]>;
  findById(id: string): Promise<Account | null>;
  create(data: Omit<NewAccount, "id"> & { id?: string }): Promise<Account>;
}

export interface MessageRepository {
  listByUser(userId: string): Promise<Message[]>;
  findById(id: string): Promise<Message | null>;
  create(data: Omit<NewMessage, "id"> & { id?: string }): Promise<Message>;
}

export interface ScheduleRepository {
  listDue(now: Date): Promise<Schedule[]>;
  listByAccount(accountId: string): Promise<Schedule[]>;
  create(data: Omit<NewSchedule, "id"> & { id?: string }): Promise<Schedule>;
  update(schedule: Schedule): Promise<void>;
}
