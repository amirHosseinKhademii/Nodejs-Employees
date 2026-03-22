import { Request, Response, NextFunction } from "express";
import { type Role } from "../config/roles";

type AuthenticatedRequest = Request & {
  user?: {
    id: string;
    email: string;
    roles: Role[];
  };
};

export const verifyRoles = (...allowedRoles: Role[]) => {
  const allowedRoleSet = new Set<Role>(allowedRoles);

  return (req: Request, res: Response, next: NextFunction): void => {
    if (allowedRoleSet.size === 0) {
      console.error("verifyRoles middleware requires at least one role");
      res.status(500).json({ message: "Internal server error" });
      return;
    }

    const authenticatedRequest = req as AuthenticatedRequest;
    const user = authenticatedRequest.user;
    if (!user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!Array.isArray(user.roles) || user.roles.length === 0) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const hasAllowedRole = user.roles.some((role) => allowedRoleSet.has(role));
    if (!hasAllowedRole) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    next();
  };
};
