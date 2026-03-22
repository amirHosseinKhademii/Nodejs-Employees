import { Request, Response } from "express";
import { UserModel } from "../model/User";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import {
  type AccessTokenPayload,
  type RefreshTokenPayload,
} from "../utils/jwt";
import {
  getJwtAuthConfig,
  getRefreshCookieOptions,
  isValidEmail,
  sanitizeUserResponse,
} from "../utils/auth";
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

    if (!isValidEmail(normalizedEmail)) {
      res.status(400).json({ message: "Invalid email format" });
      return;
    }

    if (rawPassword.length < 8) {
      res
        .status(400)
        .json({ message: "Password must be at least 8 characters long" });
      return;
    }

    const [existingUserByEmail, existingUserByName] = await Promise.all([
      UserModel.findOne({ email: normalizedEmail }).lean(),
      UserModel.findOne({ name: normalizedName }).lean(),
    ]);
    if (existingUserByEmail) {
      res.status(409).json({ message: "Email already exists" });
      return;
    }

    if (existingUserByName) {
      res.status(409).json({ message: "Name already exists" });
      return;
    }
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const newUser = await UserModel.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
      roles: ["USER"],
    });

    res.status(201).json(sanitizeUserResponse(newUser));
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

    const jwtConfig = getJwtAuthConfig();
    if (!jwtConfig) {
      console.error("JWT access/refresh configuration is not set");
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

    const user = await UserModel.findOne({ email: normalizedEmail });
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
    user.updatedAt = new Date();
    await user.save();

    const accessToken = jwt.sign(accessTokenPayload, accessJwtSecret, {
      algorithm: "HS256",
      issuer: jwtIssuer,
      audience: jwtAudience,
      expiresIn: parsedAccessExpiresIn,
    });

    res.cookie(
      "refreshToken",
      refreshToken,
      getRefreshCookieOptions(parsedRefreshExpiresIn * 1000),
    );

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
        ? req.cookies.refreshToken.trim()
        : "";

    if (cookieRefreshToken) {
      const user = await UserModel.findOne({
        refreshToken: cookieRefreshToken,
      });
      if (user) {
        user.refreshToken = undefined;
        await user.save();
      }
    }

    res.clearCookie("refreshToken", {
      ...getRefreshCookieOptions(),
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
