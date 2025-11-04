import { container as globalContainer, type DependencyContainer } from "tsyringe";

import type { DatabaseClient } from "../infrastructure/repositories/base";
import { DrizzleAccountRepository } from "../infrastructure/repositories/account-repository";
import { DrizzleMessageRepository } from "../infrastructure/repositories/message-repository";
import { DrizzleScheduleRepository } from "../infrastructure/repositories/schedule-repository";
import { DrizzleUserRepository } from "../infrastructure/repositories/user-repository";
import { HttpMisskeyClient } from "../infrastructure/misskey/client";
import { ManagementService } from "../services/management-service";
import { PostingService } from "../services/posting-service";

export interface ContainerOptions {
  db: DatabaseClient;
  misskeyTimeoutMs?: number;
}

export const createAppContainer = ({ db, misskeyTimeoutMs }: ContainerOptions) => {
  const child = globalContainer.createChildContainer();

  child.registerInstance("Database", db);
  child.register("MisskeyTimeoutMs", { useValue: misskeyTimeoutMs ?? 10000 });

  child.register("UserRepository", { useClass: DrizzleUserRepository });
  child.register("AccountRepository", { useClass: DrizzleAccountRepository });
  child.register("MessageRepository", { useClass: DrizzleMessageRepository });
  child.register("ScheduleRepository", { useClass: DrizzleScheduleRepository });

  child.register("MisskeyClient", { useClass: HttpMisskeyClient });

  child.register(PostingService, { useClass: PostingService });
  child.register(ManagementService, { useClass: ManagementService });

  return child;
};

export type AppContainer = DependencyContainer;
