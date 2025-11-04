import { Hono } from "hono";

import type { AppContainer } from "../app/container";
import { handleError } from "../errors";
import { ManagementService } from "../services/management-service";
import { Dashboard } from "../ui/dashboard";

export const createUiRouter = (container: AppContainer) => {
  const app = new Hono();

  app.onError((err, c) => handleError(c, err));

  app.get("/", async (c) => {
    const service = container.resolve(ManagementService);
    const userId = c.req.query("userId") ?? null;
    const data = await service.getDashboardData(userId);
    return c.html(<Dashboard data={data} />);
  });

  app.post("/ui/users", async (c) => {
    const service = container.resolve(ManagementService);
    const body = await c.req.parseBody();
    const user = await service.createUser(body);
    return c.redirect(`/?userId=${user.id}`, 303);
  });

  app.post("/ui/accounts", async (c) => {
    const service = container.resolve(ManagementService);
    const body = await c.req.parseBody();
    const account = await service.createAccount(body);
    return c.redirect(`/?userId=${account.userId}`, 303);
  });

  app.post("/ui/messages", async (c) => {
    const service = container.resolve(ManagementService);
    const body = await c.req.parseBody();
    const message = await service.createMessage(body);
    return c.redirect(`/?userId=${message.userId}`, 303);
  });

  app.post("/ui/schedules", async (c) => {
    const service = container.resolve(ManagementService);
    const body = await c.req.parseBody();
    const userId = typeof body.userId === "string" ? body.userId : null;
    const payload = { ...body };
    delete (payload as Record<string, unknown>).userId;
    await service.createSchedule(payload);
    return c.redirect(userId ? `/?userId=${userId}` : "/", 303);
  });

  return app;
};
