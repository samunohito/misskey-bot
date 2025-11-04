import "reflect-metadata";

import { serve } from "@hono/node-server";

import { createApp } from "./app/app";
import { createAppContainer } from "./app/container";
import { createNodeDatabase } from "./db/client";
import { PostingService } from "./services/posting-service";

const databasePath = process.env.DATABASE_PATH ?? ":memory:";
const misskeyTimeout = process.env.MISSKEY_TIMEOUT_MS
  ? Number(process.env.MISSKEY_TIMEOUT_MS)
  : undefined;
const processIntervalSeconds = process.env.PROCESS_INTERVAL_SECONDS
  ? Number(process.env.PROCESS_INTERVAL_SECONDS)
  : 60;

const db = createNodeDatabase(databasePath);
const container = createAppContainer({ db, misskeyTimeoutMs: misskeyTimeout });

const app = createApp(container);

const port = Number(process.env.PORT ?? 8787);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Server listening on http://localhost:${info.port}`);
});

setInterval(async () => {
  const service = container.resolve(PostingService);
  await service.processDue();
}, Math.max(5, processIntervalSeconds) * 1000).unref();
