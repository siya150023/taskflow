import Project from "../models/Project.js";

export const createProject = async (req, res) => {
  try {
    const { name, description, color } = req.body;
    const project = await Project.create({
      name,
      description,
      color,
      admin: req.user._id,
      members: [req.user._id]
    });
    await project.populate("admin members", "name email avatar");
    res.status(201).json({ success: true, project });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    // Users see only projects they are members of
    const projects = await Project.find({ members: req.user._id })
      .populate("admin", "name email")
      .populate("members", "name email avatar")
      .sort({ createdAt: -1 });
    res.json({ success: true, projects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("admin", "name email")
      .populate("members", "name email avatar");

    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    const isMember = project.members.some((m) => m._id.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ success: false, message: "Access denied" });

    res.json({ success: true, project });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const addMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    if (project.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Only Admin can add members" });
    }

    const { userId } = req.body;
    if (project.members.includes(userId)) {
      return res.status(400).json({ success: false, message: "User already a member" });
    }

    project.members.push(userId);
    await project.save();
    await project.populate("members", "name email avatar");
    res.json({ success: true, project });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    if (project.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Only Admin can remove members" });
    }

    project.members = project.members.filter(
      (m) => m.toString() !== req.params.userId
    );
    await project.save();
    res.json({ success: true, message: "Member removed" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
