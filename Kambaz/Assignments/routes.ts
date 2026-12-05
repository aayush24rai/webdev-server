// FILE: Kambaz/Assignments/routes.ts
// PURPOSE: HTTP layer for assignments: list a course's assignments, create, read, update, delete.
// WHO CALLS IT: index.ts registers these routes with AssignmentRoutes(app).
// DATA FLOW: React -> courses/client.ts -> THESE ROUTES -> Assignments/dao.ts -> model.ts -> MongoDB
import AssignmentsDao from "./dao";

export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();

  // GET /api/courses/:courseId/assignments. Always an array (empty if none).
  const findAssignmentsForCourse = async (req, res) => {
    res.json(await dao.findAssignmentsForCourse(req.params.courseId));
  };

  // GET /api/assignments/:assignmentId. One assignment, or 404.
  const findAssignmentById = async (req, res) => {
    const assignment = await dao.findAssignmentById(req.params.assignmentId);
    if (!assignment) {
      res.status(404).json({ message: `Assignment ${req.params.assignmentId} not found` });
      return;
    }
    res.json(assignment);
  };

  // POST /api/courses/:courseId/assignments. Body: assignment fields. Course id comes from the URL.
  const createAssignmentForCourse = async (req, res) => {
    const created = await dao.createAssignment({ ...req.body, course: req.params.courseId });
    res.json(created);
  };

  // PUT /api/assignments/:assignmentId. Responds with the updated assignment read back from MongoDB.
  const updateAssignment = async (req, res) => {
    const { assignmentId } = req.params;
    const { _id, ...updates } = req.body ?? {};
    await dao.updateAssignment(assignmentId, updates);
    const updated = await dao.findAssignmentById(assignmentId);
    if (!updated) {
      res.status(404).json({ message: `Assignment ${assignmentId} not found` });
      return;
    }
    res.json(updated);
  };

  // DELETE /api/assignments/:assignmentId. Responds with { deletedCount }.
  const deleteAssignment = async (req, res) => {
    const status = await dao.deleteAssignment(req.params.assignmentId);
    res.json(status);
  };

  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.get("/api/assignments/:assignmentId", findAssignmentById);
  app.put("/api/assignments/:assignmentId", updateAssignment);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
}
