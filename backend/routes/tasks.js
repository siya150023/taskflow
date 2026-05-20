import express from "express";
import { createTask, getTasksByProject, updateTask, deleteTask } from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.route("/").post(createTask);
router.route("/project/:projectId").get(getTasksByProject);
router.route("/:id").put(updateTask).delete(deleteTask);

export default router;
