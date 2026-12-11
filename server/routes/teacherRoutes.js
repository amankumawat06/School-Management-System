import { Router } from "express";
const router = Router();
import {
  createTeacher,
  getTeacherById,
  getAllTeachers
} from "../controllers/teacherController.js";

router.post("/create", createTeacher);
router.get("/:teacherId/info", getTeacherById);
router.get("/all", getAllTeachers);
export default router;
