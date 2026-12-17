import { Router } from "express";
const router = Router();
import {
  createSubject,
  getSubjectById,
  getAllSubjects,
  updateSubjectById,
  deleteSubjectById,
  deleteAllSubjects,
} from "../controllers/subjectController.js";

import { verifyToken } from "../middlewares/verifyToken.js";
import { isAdmin } from "../middlewares/verifyRole.js";

router.use(verifyToken, isAdmin);
router.post("/create", createSubject);
router.get("/:subjectId/info", getSubjectById);
router.get("/all", getAllSubjects);
router.patch("/:subjectId/update", updateSubjectById);
router.delete("/:subjectId/delete", deleteSubjectById);
router.delete("/delete-all", deleteAllSubjects);

export default router;
