import "dotenv/config";
import express from "express";
import { loggerMiddleware } from "./middleware";
import cors from "cors";
import { errorHandler } from "./middleware/error";
import { corsOptions } from "./utils/cors";
import { PORT, __dirname } from "./utils/file";
import { subdirRouter } from "./routes/subdir";
import { rootRouter } from "./routes/root";
import { employeesRouter } from "./routes/api/employees";

const app: express.Application = express();

app.use([loggerMiddleware]);

app.use(cors(corsOptions));

app.use(express.urlencoded({ extended: false }));

app.use(express.json());

app.use("/subdir", subdirRouter);

app.use("/", rootRouter);

app.use("/api/employees", employeesRouter);

app.use(errorHandler);

app.listen(PORT, (): void => {
  console.log(`Server is running on port ${PORT}`);
});
