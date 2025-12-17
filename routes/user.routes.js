import express from "express";
import {
  logoutAllUser,
  logoutUser,
  protectedRoute,
  publicRoute,
  refreshToken,
  userLogin,
  userRegister,
} from "../controller/user.controller.js";
const userRouter = express.Router();

userRouter.route("/register").post(userRegister);
userRouter.route("/login").post(userLogin);
userRouter.route("/refresh").post(refreshToken);
userRouter.route("/logout").post(logoutUser);
userRouter.route("/logout-all").post(logoutAllUser);
userRouter.route("/public").get(publicRoute);
userRouter.route("/protectedRoute").get(protectedRoute);

export { userRouter };
