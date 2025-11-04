import type { NodeDatabase, WorkerDatabase } from "../../db/client";

export type DatabaseClient = WorkerDatabase | NodeDatabase;

export abstract class BaseRepository {
  protected constructor(protected readonly db: DatabaseClient) {}
}
