import { Schema, model } from "mongoose";

interface Employee {
  name: string;
  email: string;
}

const employeeSchema = new Schema<Employee>({
  name: { type: String, required: true },
  email: { type: String, required: true },
});

const EmployeeModel = model<Employee>("Employee", employeeSchema);

export { EmployeeModel };
