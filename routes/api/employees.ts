import { Router } from "express";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeById,
} from "../../controllers/employees-controller";
import { verifyRoles } from "../../middleware/verify-roles";
const employeesRouter = Router();

employeesRouter
  .route("/")
  .get(verifyRoles("USER"), getEmployees)
  .post(verifyRoles("USER"), createEmployee)
  .put(verifyRoles("USER"), updateEmployee)
  .delete(verifyRoles("USER"), deleteEmployee);

employeesRouter.route("/:id").get(getEmployeeById);

export { employeesRouter };
