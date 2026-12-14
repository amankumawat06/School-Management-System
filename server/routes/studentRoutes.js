import { Router } from "express";
const router = Router();
import {
  createStudent,
  getStudentById,
  getAllStudents,
  updateStudentById,
  deleteStudentById,
  deleteAllStudents
} from "../controllers/studentController.js";

router.post("/save-info", createStudent);
router.get("/:studentId/info", getStudentById);
router.get("/all-students", getAllStudents);
router.patch("/:studentId/update", updateStudentById);
router.delete("/:studentId/delete", deleteStudentById);
router.delete("/all-students/delete", deleteAllStudents);

export default router;
