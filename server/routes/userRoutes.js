import { Router } from "express";
const router = Router();
import {
  createUser,
  getUserById,
  getAllUsers,
} from "../controllers/userController.js";

router.post("/create", createUser);
router.get("/:userId/info", getUserById);
router.get("/all-users", getAllUsers);
export default router;
