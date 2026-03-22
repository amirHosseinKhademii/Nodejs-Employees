import { NextFunction, Request, Response } from "express";

const whitelist = process.env.ALLOWED_ORIGINS?.split(",");

export const credentials = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const origin = req.headers.origin;
  if (whitelist?.includes(origin ?? "")) {
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  next();
};
