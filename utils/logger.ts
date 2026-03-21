import { format } from "date-fns";
import { v4 as uuid } from "uuid";
import fsPromises from "fs/promises";
import path from "path";

export type LogType = "log" | "error" | "info";

const logDir = (type: LogType) => {
  switch (type) {
    case "log":
      return "event.log";
    case "error":
      return "error.log";
    case "info":
      return "info.log";
  }
};

export const logEvents = async (
  type: LogType,
  message: string,
): Promise<void> => {
  const dateTime = format(new Date(), "yyyy-MM-dd\tHH:mm:ss");
  const logItem = `${dateTime}\t${uuid()}\t${message}\n`;
  const __dirname = path.resolve();

  console.log(logItem);
  try {
    const logsDir = path.join(__dirname, "logs");
    await fsPromises.mkdir(logsDir, { recursive: true });
    await fsPromises.appendFile(path.join(logsDir, logDir(type)), logItem);
  } catch (err) {
    console.log(err);
  }
};
