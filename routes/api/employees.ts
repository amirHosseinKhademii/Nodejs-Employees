import express, { Request, Response } from "express";

import { __dirname } from "../../utils/file";
import { employeesPageHandler } from "../../handlers/get";

const employeesRouter = express.Router();

employeesRouter
  .route("/")
  .get(employeesPageHandler)
  .post((req: Request, res: Response) => {
    console.log({ req: req.body });
    res.json(req.body);
  })
  .put((req: Request, res: Response) => {
    console.log(req.body);
    res.status(200).json(req.body);
  })
  .delete((req: Request, res: Response) => {
    console.log(req.body);
    res.status(200).json(req.body);
  });

employeesRouter.route("/:id").get((req: Request, res: Response) => {
  console.log(req.params);
  res.status(200).json(req.params);
});

export { employeesRouter };
