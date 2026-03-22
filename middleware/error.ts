import { NextFunction, type Request, type Response } from "express";
import { logEvents } from "./logger";

type BodyParserJsonError = SyntaxError & {
  status: number;
  type: string;
};

const isBodyParserJsonError = (error: Error): error is BodyParserJsonError => {
  if (!(error instanceof SyntaxError)) {
    return false;
  }

  const candidate = error as Partial<BodyParserJsonError>;
  return candidate.status === 400 && candidate.type === "entity.parse.failed";
};

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (res.headersSent) {
    return;
  }

  if (isBodyParserJsonError(err)) {
    res.status(400).json({ error: "Invalid JSON payload" });
    return;
  }

  console.error(err.stack);
  void logEvents("error", `${err.message}\n${err.stack}`);
  res.status(500).json({ error: "Internal server error" });
};
