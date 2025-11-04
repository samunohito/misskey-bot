import type { D1Database } from "@cloudflare/workers-types";

export interface Bindings {
  DB: D1Database;
  MISSKEY_TIMEOUT_MS?: number;
}

export interface WorkerContext {
  env: Bindings;
}
