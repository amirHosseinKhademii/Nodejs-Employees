import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { UserModel } from "../model/User";
import { type Role } from "../config/roles";
import {
  type AccessTokenPayload,
  isRefreshTokenClaims,
} from "../utils/jwt";
import { getJwtAuthConfig, getRefreshCookieOptions } from "../utils/auth";

export const refreshToken = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const cookieRefreshToken =
    typeof req.cookies?.refreshToken === "string"
      ? req.cookies.refreshToken.trim()
      : "";

  if (!cookieRefreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const jwtConfig = getJwtAuthConfig();
  if (!jwtConfig) {
    console.error("JWT refresh/access configuration is not set");
    res.status(500).json({ message: "Internal server error" });
    return;
  }
  const {
    accessSecret: accessJwtSecret,
    refreshSecret: refreshJwtSecret,
    accessExpiresIn: accessJwtExpiresIn,
    parsedAccessExpiresIn,
    parsedRefreshExpiresIn,
    issuer: jwtIssuer,
    audience: jwtAudience,
  } = jwtConfig;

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

    const user = await UserModel.findOne({
      _id: decoded.sub,
      refreshToken: cookieRefreshToken,
    });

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

    const nextRefreshToken = jwt.sign(
      { sub: user.id, tokenType: "refresh" },
      refreshJwtSecret,
      {
        algorithm: "HS256",
        issuer: jwtIssuer,
        audience: jwtAudience,
        expiresIn: parsedRefreshExpiresIn,
        jwtid: randomUUID(),
      },
    );

    user.refreshToken = nextRefreshToken;
    user.roles = userRoles;
    await user.save();

    const accessToken = jwt.sign(accessTokenPayload, accessJwtSecret, {
      algorithm: "HS256",
      issuer: jwtIssuer,
      audience: jwtAudience,
      expiresIn: parsedAccessExpiresIn,
      jwtid: randomUUID(),
    });

    res.cookie(
      "refreshToken",
      nextRefreshToken,
      getRefreshCookieOptions(parsedRefreshExpiresIn * 1000),
    );

    res.status(200).json({
      tokenType: "Bearer",
      accessToken,
      accessTokenExpiresIn: accessJwtExpiresIn,
      roles: userRoles,
    });
  } catch (error) {
    console.error("Failed to refresh token", error);
    if (res.headersSent) {
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    res.status(500).json({ message: "Internal server error" });
  }
};
