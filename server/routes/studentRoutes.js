import { Router } from "express";
const router = Router();
import {
  createStudent,
  getStudentById,
  getAllStudents,
  updateStudentById,
  deleteStudentById,
  deleteAllStudents,
  getMyDetails,
} from "../controllers/studentController.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { isAdmin } from "../middlewares/verifyRole.js";

router.get("/my-info", verifyToken, getMyDetails);

router.use(verifyToken, isAdmin); // before access any api, token and role is being verify
router.post("/save-info", createStudent);
router.get("/:studentId/info", getStudentById);
router.get("/all-students", getAllStudents);
router.patch("/:studentId/update", updateStudentById);
router.delete("/:studentId/delete", deleteStudentById);
router.delete("/all-students/delete", deleteAllStudents);

export default router;
