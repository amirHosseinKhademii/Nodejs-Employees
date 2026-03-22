import jwt from "jsonwebtoken";

export const JWT_DEFAULT_ISSUER = "node-tut-api";
export const JWT_DEFAULT_AUDIENCE = "node-tut-client";

export type AccessTokenClaims = jwt.JwtPayload & {
  sub: string;
  email: string;
  tokenType: "access";
};

export type RefreshTokenClaims = jwt.JwtPayload & {
  sub: string;
  tokenType: "refresh";
};

export type AccessTokenPayload = {
  sub: string;
  email: string;
  tokenType: "access";
};

export type RefreshTokenPayload = {
  sub: string;
  tokenType: "refresh";
};

export const getJwtMetadata = (): { issuer: string; audience: string } => ({
  issuer: process.env.JWT_ISSUER ?? JWT_DEFAULT_ISSUER,
  audience: process.env.JWT_AUDIENCE ?? JWT_DEFAULT_AUDIENCE,
});

export const parseJwtExpiresInSeconds = (value: string): number | null => {
  const trimmedValue = value.trim();
  if (!trimmedValue) {
    return null;
  }

  if (/^\d+$/.test(trimmedValue)) {
    const seconds = Number(trimmedValue);
    return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : null;
  }

  const durationMatch = trimmedValue.match(/^(\d+)([smhd])$/i);
  if (!durationMatch) {
    return null;
  }

  const amount = Number(durationMatch[1]);
  const unit = durationMatch[2].toLowerCase();
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return null;
  }

  const unitToSecondsMap: Record<string, number> = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 60 * 60 * 24,
  };

  return amount * unitToSecondsMap[unit];
};

export const isAccessTokenClaims = (
  payload: string | jwt.JwtPayload,
): payload is AccessTokenClaims => {
  if (typeof payload === "string") {
    return false;
  }

  return (
    typeof payload.sub === "string" &&
    typeof payload.email === "string" &&
    payload.tokenType === "access"
  );
};

export const isRefreshTokenClaims = (
  payload: string | jwt.JwtPayload,
): payload is RefreshTokenClaims => {
  if (typeof payload === "string") {
    return false;
  }

  return typeof payload.sub === "string" && payload.tokenType === "refresh";
};
