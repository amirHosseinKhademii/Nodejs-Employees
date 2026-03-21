import "dotenv/config";
import express, { NextFunction, type Request, type Response } from "express";
import { resolve, join } from "path";
import { loggerMiddleware } from "./middleware";
import cors from "cors";
import { errorHandler } from "./middleware/error";

const rawPort = process.env.PORT ?? "3000";
const parsed = Number.parseInt(rawPort, 10);
const PORT: number = Number.isNaN(parsed) ? 3000 : parsed;

const whitelist = process.env.ALLOWED_ORIGINS?.split(",");

const corsOptions = {
  origin: (
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) => {
    if (whitelist?.includes(origin ?? "") || !origin) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  optionsSuccessStatus: 200,
};

const app: express.Application = express();

const __dirname = resolve();

const htmlHomePath = join(__dirname, "html", "index.html");

// middlewares
app.use([loggerMiddleware]);

app.use(cors(corsOptions));

app.use(express.urlencoded({ extended: false }));

app.use(express.json());

app.use(express.static(join(__dirname, "html")));

// handlers
const oldPageHandler = (_req: Request, res: Response): void => {
  res.redirect(301, "/");
};

const homePageHandler = (_req: Request, res: Response): void => {
  res.sendFile(htmlHomePath);
};

const aboutPageHandler = (_req: Request, res: Response): void => {
  res.send("About page");
};

const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).send("404 Not Found");
};

app.get("/", [homePageHandler]);

app.get("/about", [aboutPageHandler]);

app.get("/old-page", [oldPageHandler]);

app.use([notFoundHandler]);

app.use(errorHandler);

app.listen(PORT, (): void => {
  console.log(`Server is running on port ${PORT}`);
});
