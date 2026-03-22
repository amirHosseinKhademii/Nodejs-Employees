import { Router } from "express";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeById,
} from "../../controllers/employees-controller";
import { verifyJwt } from "../../middleware/verify-jwt";

const employeesRouter = Router();

employeesRouter
  .route("/")
  .get(getEmployees)
  .post(createEmployee)
  .put(updateEmployee)
  .delete(deleteEmployee);

employeesRouter.route("/:id").get(getEmployeeById);

export { employeesRouter };
