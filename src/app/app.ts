import { Hono } from "hono";

import type { Bindings } from "../bindings";
import type { AppContainer } from "./container";
import { createApiRouter } from "../routes/api";
import { createUiRouter } from "../routes/ui";
import { handleError } from "../errors";

export const createApp = (container: AppContainer) => {
  const app = new Hono<{ Bindings: Bindings }>();

  app.onError((err, c) => handleError(c, err));

  app.route("/api", createApiRouter(container));
  app.route("/", createUiRouter(container));

  return app;
};
