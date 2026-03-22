import express from "express";
import "dotenv/config";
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

app.listen(PORT, (): void => {
  console.log(`Server is running on port ${PORT}`);
});
