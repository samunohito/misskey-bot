import { Hono } from "hono";
import { z } from "zod";

import type { AppContainer } from "../app/container";
import { handleError } from "../errors";
import { ManagementService } from "../services/management-service";
import { PostingService } from "../services/posting-service";

const triggerSchema = z.object({
  now: z.coerce.date().optional()
});

export const createApiRouter = (container: AppContainer) => {
  const app = new Hono();

  app.onError((err, c) => handleError(c, err));

  app.get("/users", async (c) => {
    const service = container.resolve(ManagementService);
    const users = await service.listUsers();
    return c.json({ users });
  });

  app.post("/users", async (c) => {
    const service = container.resolve(ManagementService);
    const body = await c.req.json();
    const user = await service.createUser(body);
    return c.json(user, 201);
  });

  app.get("/users/:id/accounts", async (c) => {
    const service = container.resolve(ManagementService);
    const accounts = await service.listAccounts(c.req.param("id"));
    return c.json({ accounts });
  });

  app.get("/users/:id/messages", async (c) => {
    const service = container.resolve(ManagementService);
    const messages = await service.listMessages(c.req.param("id"));
    return c.json({ messages });
  });

  app.post("/accounts", async (c) => {
    const service = container.resolve(ManagementService);
    const body = await c.req.json();
    const account = await service.createAccount(body);
    return c.json(account, 201);
  });

  app.post("/messages", async (c) => {
    const service = container.resolve(ManagementService);
    const body = await c.req.json();
    const message = await service.createMessage(body);
    return c.json(message, 201);
  });

  app.post("/schedules", async (c) => {
    const service = container.resolve(ManagementService);
    const body = await c.req.json();
    const schedule = await service.createSchedule(body);
    return c.json(schedule, 201);
  });

  app.post("/schedules/trigger", async (c) => {
    const service = container.resolve(PostingService);
    const body = await c.req.json().catch(() => ({}));
    const parsed = triggerSchema.parse(body ?? {});
    const now = parsed.now ?? new Date();
    const result = await service.processDue(now);
    return c.json({ result });
  });

  return app;
};
