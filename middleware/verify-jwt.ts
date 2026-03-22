import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { type Role } from "../config/roles";
import { getJwtMetadata, isAccessTokenClaims } from "../utils/jwt";

type AuthenticatedRequest = Request & {
  user?: {
    id: string;
    email: string;
    roles: Role[];
  };
};

export const verifyJwt = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const rawAuthorizationHeader = req.headers.authorization;
  const authorizationHeader = Array.isArray(rawAuthorizationHeader)
    ? rawAuthorizationHeader[0]
    : rawAuthorizationHeader;
  if (!authorizationHeader) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const accessJwtSecret = process.env.ACCESS_JWT_SECRET;
  const { issuer: jwtIssuer, audience: jwtAudience } = getJwtMetadata();

  if (!accessJwtSecret) {
    console.error("ACCESS_JWT_SECRET is not configured");
    res.status(500).json({ message: "Internal server error" });
    return;
  }

  try {
    const decoded = jwt.verify(token, accessJwtSecret, {
      algorithms: ["HS256"],
      issuer: jwtIssuer,
      audience: jwtAudience,
    });

    if (!isAccessTokenClaims(decoded)) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const authenticatedRequest = req as AuthenticatedRequest;
    authenticatedRequest.user = {
      id: decoded.sub,
      email: decoded.email,
      roles: decoded.roles,
    };

    next();
  } catch {
    res.status(401).json({ message: "Unauthorized" });
  }
};
