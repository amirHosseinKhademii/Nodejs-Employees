import { join, resolve } from "path";

const rawPort = process.env.PORT ?? "3000";
const parsed = Number.parseInt(rawPort, 10);
const PORT: number = Number.isNaN(parsed) ? 3000 : parsed;

const __dirname = resolve();

const htmlHomePath = join(__dirname, "html", "index.html");

export { PORT, htmlHomePath, __dirname };
