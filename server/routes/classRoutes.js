import { Router } from "express";
const router = Router();
import {
  createClass,
  getClassById,
  getAllClasses,
} from "../controllers/classController.js";

router.post("/create", createClass);
router.get("/:classId/info", getClassById);
router.get("/all-classes", getAllClasses);

export default router;
