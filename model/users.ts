import { type Role } from "../config/roles";

export const users: User[] = [];

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
  refreshToken?: string;
  roles?: Role[];
}
