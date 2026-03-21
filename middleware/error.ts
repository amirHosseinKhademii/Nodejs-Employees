import express, { NextFunction, type Request, type Response } from "express";
import { logEvents } from "./logger";

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error(err.stack);
  void logEvents("error", `${err.message}\n${err.stack}`);
  res.status(500).json({ error: "Internal server error" });
};
