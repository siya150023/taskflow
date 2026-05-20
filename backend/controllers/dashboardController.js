import Task from "../models/Task.js";
import Project from "../models/Project.js";

export const getDashboardStats = async (req, res) => {
  try {
    // Get all projects the user belongs to
    const projects = await Project.find({ members: req.user._id }).select("_id");
    const projectIds = projects.map((p) => p._id);

    const allTasks = await Task.find({ project: { $in: projectIds } });

    const now = new Date();

    const stats = {
      totalTasks: allTasks.length,
      byStatus: {
        "To Do": 0,
        "In Progress": 0,
        "Done": 0
      },
      overdueTasks: 0,
      myTasks: 0
    };

    allTasks.forEach((task) => {
      stats.byStatus[task.status] = (stats.byStatus[task.status] || 0) + 1;

      if (task.dueDate && task.status !== "Done" && new Date(task.dueDate) < now) {
        stats.overdueTasks++;
      }

      if (task.assignedTo?.toString() === req.user._id.toString()) {
        stats.myTasks++;
      }
    });

    // Tasks per user (aggregation)
    const tasksByUser = await Task.aggregate([
      { $match: { project: { $in: projectIds }, assignedTo: { $exists: true } } },
      { $group: { _id: "$assignedTo", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      { $project: { count: 1, "user.name": 1, "user.email": 1 } }
    ]);

    res.json({ success: true, stats, tasksByUser });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
