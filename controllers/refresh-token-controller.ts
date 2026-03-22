import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { users } from "../model/users";
import { type Role } from "../config/roles";
import {
  type AccessTokenPayload,
  getJwtMetadata,
  isRefreshTokenClaims,
  parseJwtExpiresInSeconds,
} from "../utils/jwt";

export const refreshToken = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const cookieRefreshToken =
    typeof req.cookies?.refreshToken === "string"
      ? req.cookies.refreshToken
      : "";

  if (!cookieRefreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const accessJwtSecret = process.env.ACCESS_JWT_SECRET;
  const refreshJwtSecret = process.env.REFRESH_JWT_SECRET;
  const accessJwtExpiresIn = process.env.ACCESS_JWT_EXPIRES_IN;
  const { issuer: jwtIssuer, audience: jwtAudience } = getJwtMetadata();

  if (!accessJwtSecret || !refreshJwtSecret || !accessJwtExpiresIn) {
    console.error("JWT refresh/access configuration is not set");
    res.status(500).json({ message: "Internal server error" });
    return;
  }

  const parsedAccessExpiresIn = parseJwtExpiresInSeconds(accessJwtExpiresIn);
  if (!parsedAccessExpiresIn) {
    console.error("ACCESS_JWT_EXPIRES_IN is invalid");
    res.status(500).json({ message: "Internal server error" });
    return;
  }

  try {
    const decoded = jwt.verify(cookieRefreshToken, refreshJwtSecret, {
      algorithms: ["HS256"],
      issuer: jwtIssuer,
      audience: jwtAudience,
    });

    if (!isRefreshTokenClaims(decoded)) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    const user = users.find(
      (storedUser) =>
        storedUser.id === decoded.sub &&
        storedUser.refreshToken === cookieRefreshToken,
    );

    if (!user) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    const userRoles: Role[] = user.roles?.length ? user.roles : ["USER"];
    user.roles = userRoles;

    const accessTokenPayload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
      roles: userRoles,
      tokenType: "access",
    };

    const accessToken = jwt.sign(accessTokenPayload, accessJwtSecret, {
      algorithm: "HS256",
      issuer: jwtIssuer,
      audience: jwtAudience,
      expiresIn: parsedAccessExpiresIn,
      jwtid: randomUUID(),
    });

    res.status(200).json({
      tokenType: "Bearer",
      accessToken,
      accessTokenExpiresIn: accessJwtExpiresIn,
      roles: userRoles,
    });
  } catch {
    res.status(401).json({ message: "Unauthorized" });
  }
};
