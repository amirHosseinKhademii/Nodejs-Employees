import express from "express";
import {
  aboutPageHandler,
  notFoundHandler,
  oldPageHandler,
} from "../handlers/get";

const subdirRouter = express.Router();

subdirRouter.get("/about", [aboutPageHandler]);

subdirRouter.get("/old-page", [oldPageHandler]);

subdirRouter.use([notFoundHandler]);

export { subdirRouter };
