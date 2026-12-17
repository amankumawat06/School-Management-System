import { Router } from "express";
const router = Router();
import {
  createUser,
  getUserById,
  getAllUsers,
  deleteUserById,
  deleteAllUsers,
  loginUser,
  logoutUser,
  getMe,
} from "../controllers/userController.js";

import { verifyToken } from "../middlewares/verifyToken.js";
import { isAdmin } from "../middlewares/verifyRole.js";

router.post("/login", loginUser);
router.post("/logout", verifyToken, logoutUser);
router.get("/get-me", verifyToken, getMe);

router.use(verifyToken, isAdmin); // before access any api, token and role is being verify for below routes
router.post("/create", createUser);
router.get("/all-users", getAllUsers);
router.get("/:userId/info", getUserById);
router.delete("/all-users/delete", deleteAllUsers);
router.delete("/:userId/delete", deleteUserById);

export default router;
