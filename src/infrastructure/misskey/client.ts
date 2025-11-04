import { inject, injectable } from "tsyringe";

export interface MisskeyClient {
  createNote(instanceUrl: string, token: string, text: string): Promise<void>;
}

@injectable()
export class HttpMisskeyClient implements MisskeyClient {
  constructor(@inject("MisskeyTimeoutMs") private readonly timeoutMs: number = 10000) {}

  async createNote(instanceUrl: string, token: string, text: string): Promise<void> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    if (typeof (timeout as unknown as NodeJS.Timeout).unref === "function") {
      (timeout as unknown as NodeJS.Timeout).unref();
    }

    try {
      const endpoint = new URL("/api/notes/create", instanceUrl);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          i: token,
          text
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        const body = await response.text();
        throw new Error(`Misskey responded with ${response.status}: ${body}`);
      }
    } finally {
      if (typeof timeout === "object") {
        clearTimeout(timeout as unknown as NodeJS.Timeout);
      } else {
        clearTimeout(timeout as unknown as number);
      }
    }
  }
}
