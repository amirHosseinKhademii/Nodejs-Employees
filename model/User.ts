import { Schema, model } from "mongoose";
import { ROLES_LIST, type Role } from "../config/roles";

interface User {
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
  refreshToken?: string;
  roles?: Role[];
}

const userSchema = new Schema<User>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  refreshToken: { type: String, required: false },
  roles: {
    type: [String],
    enum: Object.keys(ROLES_LIST),
    required: false,
    default: ["USER"],
  },
});

const UserModel = model<User>("User", userSchema);

export { UserModel };
