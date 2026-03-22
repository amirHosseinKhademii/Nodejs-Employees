import { Request, Response } from "express";
import { users, type User } from "../model/users";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import {
  type AccessTokenPayload,
  getJwtMetadata,
  parseJwtExpiresInSeconds,
  type RefreshTokenPayload,
} from "../utils/jwt";
import { type Role } from "../config/roles";

type RegisterUserBody = {
  name?: string;
  email?: string;
  password?: string;
};

type LoginUserBody = Pick<RegisterUserBody, "email" | "password">;

export const registerUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const requestBody: RegisterUserBody =
      typeof req.body === "object" && req.body !== null
        ? (req.body as RegisterUserBody)
        : {};
    const { name, email, password } = requestBody;
    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!normalizedName || !normalizedEmail || !rawPassword) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    if (rawPassword.length < 8) {
      res
        .status(400)
        .json({ message: "Password must be at least 8 characters long" });
      return;
    }

    if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
      res.status(409).json({ message: "Email already exists" });
      return;
    }

    if (
      users.some(
        (user) => user.name.toLowerCase() === normalizedName.toLowerCase(),
      )
    ) {
      res.status(409).json({ message: "Name already exists" });
      return;
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const newUser: User = {
      id: uuidv4(),
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
      roles: ["USER"],
    };

    users.push(newUser);

    const { password: _omittedPassword, ...userResponse } = newUser;
    res.status(201).json(userResponse);
  } catch (error) {
    console.error("Failed to register user", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const requestBody: LoginUserBody =
      typeof req.body === "object" && req.body !== null
        ? (req.body as LoginUserBody)
        : {};
    const { email, password } = requestBody;
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!normalizedEmail || !rawPassword) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }

    const accessJwtSecret = process.env.ACCESS_JWT_SECRET;
    const refreshJwtSecret = process.env.REFRESH_JWT_SECRET;
    const accessJwtExpiresIn = process.env.ACCESS_JWT_EXPIRES_IN;
    const refreshJwtExpiresIn = process.env.REFRESH_JWT_EXPIRES_IN;
    const { issuer: jwtIssuer, audience: jwtAudience } = getJwtMetadata();

    if (
      !accessJwtSecret ||
      !refreshJwtSecret ||
      !accessJwtExpiresIn ||
      !refreshJwtExpiresIn
    ) {
      console.error("JWT access/refresh configuration is not set");
      res.status(500).json({ message: "Internal server error" });
      return;
    }

    const parsedAccessExpiresIn = parseJwtExpiresInSeconds(accessJwtExpiresIn);
    const parsedRefreshExpiresIn =
      parseJwtExpiresInSeconds(refreshJwtExpiresIn);

    if (!parsedAccessExpiresIn || !parsedRefreshExpiresIn) {
      console.error("JWT expiration configuration is invalid");
      res.status(500).json({ message: "Internal server error" });
      return;
    }

    const user = users.find(
      (storedUser) => storedUser.email.toLowerCase() === normalizedEmail,
    );
    if (!user) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const validPassword = await bcrypt.compare(rawPassword, user.password);
    if (!validPassword) {
      res.status(401).json({ message: "Invalid email or password" });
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
    const refreshTokenPayload: RefreshTokenPayload = {
      sub: user.id,
      tokenType: "refresh",
    };

    const refreshToken = jwt.sign(refreshTokenPayload, refreshJwtSecret, {
      algorithm: "HS256",
      issuer: jwtIssuer,
      audience: jwtAudience,
      expiresIn: parsedRefreshExpiresIn,
      jwtid: randomUUID(),
    });

    user.refreshToken = refreshToken;

    const accessToken = jwt.sign(accessTokenPayload, accessJwtSecret, {
      algorithm: "HS256",
      issuer: jwtIssuer,
      audience: jwtAudience,
      expiresIn: parsedAccessExpiresIn,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "none",
      maxAge: parsedRefreshExpiresIn * 1000,
    });

    res.status(200).json({
      tokenType: "Bearer",
      accessToken,
      accessTokenExpiresIn: accessJwtExpiresIn,
      roles: userRoles,
    });
  } catch (error) {
    console.error("Failed to login user", error);
    if (res.headersSent) {
      return;
    }
    res.status(500).json({ message: "Internal server error" });
  }
};

export const logoutUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const cookieRefreshToken =
      typeof req.cookies?.refreshToken === "string"
        ? req.cookies.refreshToken
        : "";

    if (cookieRefreshToken) {
      const user = users.find(
        (storedUser) => storedUser.refreshToken === cookieRefreshToken,
      );

      if (user) {
        user.refreshToken = undefined;
      }
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "none",
    });

    res.status(204).send();
  } catch (error) {
    console.error("Failed to logout user", error);
    if (res.headersSent) {
      return;
    }
    res.status(500).json({ message: "Internal server error" });
  }
};
