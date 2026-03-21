import "dotenv/config";
import { type Request, type Response } from "express";
import { htmlHomePath } from "../utils/file";
import { join } from "path";
import fs from "fs";
import { __dirname } from "../utils/file";

const employeesJsonFilePath = join(__dirname, "data", "employes.json");

const employees = JSON.parse(fs.readFileSync(employeesJsonFilePath, "utf8"));

const homePageHandler = (_req: Request, res: Response): void => {
  res.sendFile(htmlHomePath);
};

const oldPageHandler = (_req: Request, res: Response): void => {
  res.redirect(301, "/");
};

const aboutPageHandler = (_req: Request, res: Response): void => {
  res.send("About page");
};

const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).send("404 Not Found");
};

const employeesPageHandler = (_req: Request, res: Response): void => {
  res.json(employees);
};

export {
  oldPageHandler,
  homePageHandler,
  aboutPageHandler,
  notFoundHandler,
  employeesPageHandler,
};
