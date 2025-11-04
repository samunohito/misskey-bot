import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import type { StatusCode } from "hono/utils/http-status";

export class AppError extends Error {
  constructor(
    public readonly code: string,
    public readonly httpStatus: number,
    message: string,
    public readonly detail?: unknown
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const toProblemDetails = (error: AppError | HTTPException | Error) => {
  if (error instanceof AppError) {
    return {
      type: `https://example.com/problems/${error.code.toLowerCase()}`,
      title: error.message,
      status: error.httpStatus,
      detail: typeof error.detail === "string" ? error.detail : undefined,
      "error-code": error.code,
      "error-http-status": error.httpStatus
    } satisfies Record<string, unknown>;
  }

  if (error instanceof HTTPException) {
    return {
      type: "about:blank",
      title: error.message,
      status: error.status,
      detail: error.message,
      "error-code": "HTTP_EXCEPTION",
      "error-http-status": error.status
    } satisfies Record<string, unknown>;
  }

  return {
    type: "about:blank",
    title: "Internal Server Error",
    status: 500,
    detail: error.message,
    "error-code": "INTERNAL_ERROR",
    "error-http-status": 500
  } satisfies Record<string, unknown>;
};

export const handleError = (c: Context, error: unknown) => {
  const appError = error instanceof Error ? error : new Error("Unknown error");
  const problem = toProblemDetails(appError as Error);
  const status = (problem.status as number | undefined) ?? 500;
  return c.newResponse(JSON.stringify(problem), {
    status: status as StatusCode,
    headers: {
      "content-type": "application/problem+json"
    } as HeadersInit
  });
};
