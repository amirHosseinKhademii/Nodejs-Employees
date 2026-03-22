import "dotenv/config";
import express from "express";
import type { Server } from "node:http";
import { loggerMiddleware } from "./middleware";
import cors from "cors";
import { errorHandler } from "./middleware/error";
import { corsOptions } from "./config/cors";
import { PORT, __dirname } from "./utils/file";
import { employeesRouter } from "./routes/api/employees";
import { usersRouter } from "./routes/api/users";
import { verifyJwt } from "./middleware/verify-jwt";
import cookieParser from "cookie-parser";
import { credentials } from "./middleware/credentials";
import { connectDB } from "./config/mongodb";

const app: express.Application = express();

app.use([loggerMiddleware]);

app.use(credentials);

app.use(cors(corsOptions));

app.use(express.urlencoded({ extended: false }));

app.use(express.json());

app.use(cookieParser());

app.use("/api/users", usersRouter);

app.use(errorHandler);

app.use(verifyJwt);

app.use("/api/employees", employeesRouter);

let httpServer: Server | undefined;

const shutdown = (signal: NodeJS.Signals): void => {
  console.log(`Received ${signal}. Shutting down gracefully...`);

  if (!httpServer) {
    process.exit(0);
    return;
  }

  httpServer.close((error) => {
    if (error) {
      console.error("Failed to close HTTP server cleanly", error);
      process.exit(1);
      return;
    }

    process.exit(0);
  });
};

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    console.log("MongoDB connected");

    httpServer = app.listen(PORT, (): void => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

void startServer();
