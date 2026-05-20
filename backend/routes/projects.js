import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  addMember,
  removeMember
} from "../controllers/projectController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getProjects).post(createProject);
router.route("/:id").get(getProjectById);
router.route("/:id/members").post(addMember);
router.route("/:id/members/:userId").delete(removeMember);

export default router;
