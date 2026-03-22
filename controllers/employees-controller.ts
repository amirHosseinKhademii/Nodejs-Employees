import { Request, Response } from "express";
import { EmployeeModel } from "../model/Employee";
import { isValidObjectId } from "mongoose";

interface EmployeeBody {
  id?: string;
  name?: string;
  email?: string;
}

const isValidEmail = (email: string): boolean => /\S+@\S+\.\S+/.test(email);

const parseEmployeeBody = (req: Request): EmployeeBody =>
  typeof req.body === "object" && req.body !== null
    ? (req.body as EmployeeBody)
    : {};

const getEmployeeId = (req: Request, body: EmployeeBody): string =>
  typeof req.params.id === "string" && req.params.id.trim()
    ? req.params.id.trim()
    : typeof body.id === "string"
      ? body.id.trim()
      : "";

export const getEmployees = async (_req: Request, res: Response): Promise<void> => {
  try {
    const employees = await EmployeeModel.find().lean();
    res.status(200).json(employees);
  } catch (error) {
    console.error("Failed to get employees", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const createEmployee = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, email } = parseEmployeeBody(req);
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

    if (await EmployeeModel.findOne({ email: normalizedEmail })) {
      res.status(409).json({ message: "Email already exists" });
      return;
    }

    const newEmployee = await EmployeeModel.create({
      name: normalizedName,
      email: normalizedEmail,
    });

    res.status(201).json(newEmployee);
  } catch (error) {
    console.error("Failed to create employee", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const updateEmployee = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const body = parseEmployeeBody(req);
    const id = getEmployeeId(req, body);
    const normalizedName =
      typeof body.name === "string" ? body.name.trim() : "";
    const normalizedEmail =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!id || !normalizedName || !normalizedEmail) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: "Invalid employee id" });
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      res.status(400).json({ message: "Invalid email format" });
      return;
    }

    const employee = await EmployeeModel.findById(id);
    if (!employee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    const duplicateEmail = await EmployeeModel.findOne({
      _id: { $ne: id },
      email: normalizedEmail,
    });
    if (duplicateEmail) {
      res.status(409).json({ message: "Email already exists" });
      return;
    }

    const updatedEmployee = await EmployeeModel.findByIdAndUpdate(
      id,
      { name: normalizedName, email: normalizedEmail },
      { new: true, runValidators: true },
    );

    if (!updatedEmployee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    res.status(200).json(updatedEmployee);
  } catch (error) {
    console.error("Failed to update employee", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteEmployee = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const body = parseEmployeeBody(req);
    const id = getEmployeeId(req, body);
    if (!id) {
      res.status(400).json({ message: "Missing employee id" });
      return;
    }

    if (!isValidObjectId(id)) {
      res.status(400).json({ message: "Invalid employee id" });
      return;
    }

    const deletedEmployee = await EmployeeModel.findByIdAndDelete(id);
    if (!deletedEmployee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    res.status(200).json(deletedEmployee);
  } catch (error) {
    console.error("Failed to delete employee", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getEmployeeById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const normalizedId = typeof id === "string" ? id.trim() : "";
    if (!normalizedId) {
      res.status(400).json({ message: "Missing employee id" });
      return;
    }

    if (!isValidObjectId(normalizedId)) {
      res.status(400).json({ message: "Invalid employee id" });
      return;
    }

    const employee = await EmployeeModel.findById(normalizedId).lean();
    if (!employee) {
      res.status(404).json({ message: "Employee not found" });
      return;
    }

    res.status(200).json(employee);
  } catch (error) {
    console.error("Failed to get employee by id", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
