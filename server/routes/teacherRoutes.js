import { Router } from "express";
const router = Router();
import {
  createTeacher,
  getTeacherById,
  getAllTeachers,
  updateTeacherById,
  deleteTeacherById,
  deleteAllTeachers,
  getMyDetails,
} from "../controllers/teacherController.js";

import { verifyToken } from "../middlewares/verifyToken.js";
import { isAdmin } from "../middlewares/verifyRole.js";

router.get("/my-info", verifyToken, getMyDetails);

router.use(verifyToken, isAdmin);
router.post("/create", createTeacher);
router.get("/:teacherId/info", getTeacherById);
router.get("/all", getAllTeachers);
router.patch("/:teacherId/update", updateTeacherById);
router.delete("/:teacherId/delete", deleteTeacherById);
router.delete("/all-teachers/delete", deleteAllTeachers);
export default router;
