import { Request, Response } from "express";
import { employees } from "../model/employees";
import { v4 as uuidv4 } from "uuid";

interface EmployeeBody {
  id?: string;
  name?: string;
  email?: string;
}

const isValidEmail = (email: string): boolean => /\S+@\S+\.\S+/.test(email);

const getEmployeeId = (req: Request, body: EmployeeBody): string =>
  typeof req.params.id === "string" && req.params.id.trim()
    ? req.params.id.trim()
    : typeof body.id === "string"
      ? body.id.trim()
      : "";

export const getEmployees = (_req: Request, res: Response): void => {
  res.status(200).json(employees);
};

export const createEmployee = (req: Request, res: Response): void => {
  try {
    const { name, email } = req.body as EmployeeBody;
    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedName || !normalizedEmail) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      res.status(400).json({ message: "Invalid email format" });
      return;
    }

    if (
      employees.some(
        (employee) => employee.email.toLowerCase() === normalizedEmail,
      )
    ) {
      res.status(409).json({ message: "Email already exists" });
      return;
    }

    const newEmployee = {
      id: uuidv4(),
      name: normalizedName,
      email: normalizedEmail,
    };
    employees.push(newEmployee);
    res.status(201).json(newEmployee);
  } catch (error) {
    console.error("Failed to create employee", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateEmployee = (req: Request, res: Response): void => {
  try {
    const body = req.body as EmployeeBody;
    const id = getEmployeeId(req, body);
    const normalizedName = typeof body.name === "string" ? body.name.trim() : "";
    const normalizedEmail =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!id || !normalizedName || !normalizedEmail) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      res.status(400).json({ message: "Invalid email format" });
      return;
    }

    const employee = employees.find((item) => item.id === id);
    if (!employee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    const duplicateEmail = employees.find(
      (item) => item.id !== id && item.email.toLowerCase() === normalizedEmail,
    );
    if (duplicateEmail) {
      res.status(409).json({ message: "Email already exists" });
      return;
    }

    employee.name = normalizedName;
    employee.email = normalizedEmail;
    res.status(200).json(employee);
  } catch (error) {
    console.error("Failed to update employee", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteEmployee = (req: Request, res: Response): void => {
  try {
    const body = req.body as EmployeeBody;
    const id = getEmployeeId(req, body);
    if (!id) {
      res.status(400).json({ message: "Missing employee id" });
      return;
    }

    const index = employees.findIndex((item) => item.id === id);
    if (index === -1) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    const [deletedEmployee] = employees.splice(index, 1);
    res.status(200).json(deletedEmployee);
  } catch (error) {
    console.error("Failed to delete employee", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getEmployeeById = (req: Request, res: Response): void => {
  const { id } = req.params;
  const normalizedId = typeof id === "string" ? id.trim() : "";
  if (!normalizedId) {
    res.status(400).json({ message: "Missing employee id" });
    return;
  }

  const employee = employees.find((item) => item.id === normalizedId);
  if (!employee) {
    res.status(404).json({ message: "Employee not found" });
    return;
  }

  res.status(200).json(employee);
};
