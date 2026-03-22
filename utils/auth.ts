import { type CookieOptions } from "express";
import { getJwtMetadata, parseJwtExpiresInSeconds } from "./jwt";

export type JwtAuthConfig = {
  accessSecret: string;
  refreshSecret: string;
  accessExpiresIn: string;
  refreshExpiresIn: string;
  parsedAccessExpiresIn: number;
  parsedRefreshExpiresIn: number;
  issuer: string;
  audience: string;
};

export const isValidEmail = (email: string): boolean => /\S+@\S+\.\S+/.test(email);

export const sanitizeUserResponse = (
  user: { toObject: () => Record<string, unknown> },
): Record<string, unknown> => {
  const userObject = user.toObject();
  const { password: _password, refreshToken: _refreshToken, ...safeUser } =
    userObject;
  return safeUser;
};

export const getJwtAuthConfig = (): JwtAuthConfig | null => {
  const accessSecret = process.env.ACCESS_JWT_SECRET;
  const refreshSecret = process.env.REFRESH_JWT_SECRET;
  const accessExpiresIn = process.env.ACCESS_JWT_EXPIRES_IN;
  const refreshExpiresIn = process.env.REFRESH_JWT_EXPIRES_IN;
  const { issuer, audience } = getJwtMetadata();

  if (!accessSecret || !refreshSecret || !accessExpiresIn || !refreshExpiresIn) {
    return null;
  }

  const parsedAccessExpiresIn = parseJwtExpiresInSeconds(accessExpiresIn);
  const parsedRefreshExpiresIn = parseJwtExpiresInSeconds(refreshExpiresIn);

  if (!parsedAccessExpiresIn || !parsedRefreshExpiresIn) {
    return null;
  }

  return {
    accessSecret,
    refreshSecret,
    accessExpiresIn,
    refreshExpiresIn,
    parsedAccessExpiresIn,
    parsedRefreshExpiresIn,
    issuer,
    audience,
  };
};

export const getRefreshCookieOptions = (maxAgeMs?: number): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  ...(typeof maxAgeMs === "number" ? { maxAge: maxAgeMs } : {}),
});
