import Task from "../models/Task.js";
import Project from "../models/Project.js";

const isProjectMember = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return false;
  return project.members.some((m) => m.toString() === userId.toString());
};

export const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, projectId, assignedTo } = req.body;

    const allowed = await isProjectMember(projectId, req.user._id);
    if (!allowed) return res.status(403).json({ success: false, message: "Not a project member" });

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      project: projectId,
      assignedTo,
      createdBy: req.user._id
    });

    await task.populate("assignedTo createdBy", "name email avatar");
    res.status(201).json({ success: true, task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getTasksByProject = async (req, res) => {
  try {
    const allowed = await isProjectMember(req.params.projectId, req.user._id);
    if (!allowed) return res.status(403).json({ success: false, message: "Access denied" });

    const tasks = await Task.find({ project: req.params.projectId })
      .populate("assignedTo createdBy", "name email avatar")
      .sort({ createdAt: -1 });

    res.json({ success: true, tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    const project = await Project.findById(task.project);
    const isAdmin = project.admin.toString() === req.user._id.toString();
    const isAssignee = task.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignee) {
      return res.status(403).json({ success: false, message: "Not authorized to update this task" });
    }

    // Members can only update status; admins can update everything
    const updates = isAdmin
      ? req.body
      : { status: req.body.status };

    const updated = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate("assignedTo createdBy", "name email avatar");

    res.json({ success: true, task: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    const project = await Project.findById(task.project);
    if (project.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Only Admin can delete tasks" });
    }

    await task.deleteOne();
    res.json({ success: true, message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
