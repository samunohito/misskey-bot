import "reflect-metadata";

import type { ScheduledController } from "@cloudflare/workers-types";

import type { Bindings } from "./bindings";
import { createApp } from "./app/app";
import { createAppContainer } from "./app/container";
import { createD1Database } from "./db/client";
import { PostingService } from "./services/posting-service";

const buildContainer = (env: Bindings) =>
  createAppContainer({
    db: createD1Database(env.DB),
    misskeyTimeoutMs: env.MISSKEY_TIMEOUT_MS ? Number(env.MISSKEY_TIMEOUT_MS) : undefined
  });

export default {
  async fetch(request: Request, env: Bindings, ctx: ExecutionContext) {
    const container = buildContainer(env);
    const app = createApp(container);
    return app.fetch(request, env, ctx);
  },
  async scheduled(controller: ScheduledController, env: Bindings) {
    const container = buildContainer(env);
    const service = container.resolve(PostingService);
    await service.processDue(new Date(controller.scheduledTime));
  }
};
