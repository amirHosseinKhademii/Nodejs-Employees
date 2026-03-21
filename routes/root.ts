import express from "express";
import { homePageHandler } from "../handlers/get";

const rootRouter = express.Router();

rootRouter.get("/", [homePageHandler]);

export { rootRouter };
