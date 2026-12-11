import { Router } from "express";
const router = Router();
import {
  createSubject,
  getSubjectById,
  getAllSubjects,
} from "../controllers/subjectController.js";

router.post("/create", createSubject);
router.get("/:subjectId/info", getSubjectById);
router.get("/all", getAllSubjects);

export default router;
