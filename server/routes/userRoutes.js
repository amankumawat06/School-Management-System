import { Router } from "express";
const router = Router();
import {
  createUser,
  getUserById,
  getAllUsers,
  deleteUserById,
} from "../controllers/userController.js";

router.post("/create", createUser);
router.get("/:userId/info", getUserById);
router.get("/all-users", getAllUsers);
router.delete("/:userId/delete", deleteUserById);
export default router;
