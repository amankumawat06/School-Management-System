import { Router } from "express";
const router = Router();
import {
  createTeacher,
  getTeacherById,
  getAllTeachers,
  updateTeacherById,
  deleteTeacherById,
  deleteAllTeachers,
} from "../controllers/teacherController.js";

router.post("/create", createTeacher);
router.get("/:teacherId/info", getTeacherById);
router.get("/all", getAllTeachers);
router.patch("/:teacherId/update", updateTeacherById);
router.delete("/:teacherId/delete", deleteTeacherById);
router.delete("/all-teachers/delete", deleteAllTeachers);
export default router;
