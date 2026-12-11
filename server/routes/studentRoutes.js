import { Router } from "express";
const router = Router();
import {
  createStudent,
  getStudentById,
  getAllStudents
} from "../controllers/studentController.js";

router.post("/save-info", createStudent);
router.get("/:studentId/info", getStudentById);
router.get("/all-students", getAllStudents);

export default router;
