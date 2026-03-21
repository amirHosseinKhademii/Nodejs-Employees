import { format } from "date-fns";
import { v4 as uuid } from "uuid";
import fsPromises from "fs/promises";
import path from "path";
import express, { NextFunction, type Request, type Response } from "express";

const logDir = path.join(process.cwd(), "logs");

export type LogType = "req" | "error" | "info";

const logFileName = (type: LogType): string => {
  switch (type) {
    case "req":
      return "req.log";
    case "error":
      return "error.log";
    case "info":
      return "info.log";
    default:
      // Bad/missing `type` at runtime would otherwise yield `undefined` and break path.join
      return "event.log";
  }
};

export const logEvents = async (
  type: LogType,
  message: string,
): Promise<void> => {
  const dateTime = format(new Date(), "yyyy-MM-dd\tHH:mm:ss");
  const logItem = `${dateTime}\t${uuid()}\t${message}\n`;
  try {
    await fsPromises.mkdir(logDir, { recursive: true });
    await fsPromises.appendFile(path.join(logDir, logFileName(type)), logItem);
  } catch (err) {
    console.log(err);
  }
};

export const loggerMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  void logEvents("req", `${req.headers.origin} ${req.url}`);
  next();
};
