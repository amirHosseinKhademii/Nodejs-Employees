import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
} from "../../controllers/users-controller";
import { refreshToken } from "../../controllers/refresh-token-controller";
const usersRouter = Router();

usersRouter.post("/register", registerUser);
usersRouter.post("/login", loginUser);
usersRouter.get("/token", refreshToken);
usersRouter.post("/logout", logoutUser);

export { usersRouter };
