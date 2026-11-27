import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError, sendError } from "../utils/response";

export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, "API endpoint not found", 404);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    sendError(res, err.message, err.statusCode);
    return;
  }

  if (err instanceof ZodError) {
    const message = err.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    sendError(res, message || "Validation failed", 400);
    return;
  }

  if (err && typeof err === "object") {
    const pgCode = "code" in err ? String((err as { code?: unknown }).code ?? "") : "";
    const msg = err instanceof Error ? err.message : "";
    if (pgCode === "57014" || msg.toLowerCase().includes("statement timeout")) {
      sendError(res, "Database query timed out. Please try again.", 504);
      return;
    }
    if (
      ["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "57P01", "08006", "08001", "08003"].includes(pgCode) ||
      msg.includes("Connection terminated") ||
      msg.includes("database connection")
    ) {
      sendError(res, "Database service temporarily unavailable. Please retry.", 503);
      return;
    }
  }

  if (err instanceof Error) {
    console.error("Unhandled API error:", err.message);
  } else {
    console.error("Unhandled unknown error");
  }

  sendError(res, "Internal server error", 500);
}
