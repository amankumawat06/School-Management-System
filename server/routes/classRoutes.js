import { Router } from "express";
const router = Router();
import {
  createClass,
  getClassById,
  getAllClasses,
  updateClassById,
  deleteclassById,
  deleteAllClasses,
} from "../controllers/classController.js";

router.post("/create", createClass);
router.get("/:classId/info", getClassById);
router.get("/all-classes", getAllClasses);
router.patch("/:classId/update", updateClassById);
router.delete("/:classId/delete", deleteclassById);
router.delete("/delete-all", deleteAllClasses);

export default router;
