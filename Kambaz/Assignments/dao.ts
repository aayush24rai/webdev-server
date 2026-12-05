// FILE: Kambaz/Assignments/dao.ts
// PURPOSE: Data Access Object for assignments: the only file that talks to AssignmentModel.
// WHO CALLS IT: Kambaz/Assignments/routes.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> THIS DAO -> model.ts -> MongoDB "assignments"
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function AssignmentsDao() {
  // Assignments for one course, using the `course` foreign key.
  const findAssignmentsForCourse = (courseId) => model.find({ course: courseId });

  // One assignment by id, or null.
  const findAssignmentById = (assignmentId) => model.findById(assignmentId);

  // Inserts an assignment with a new random id. Output: the saved assignment.
  const createAssignment = (assignment) => {
    const created = { ...assignment, _id: uuidv4() };
    return model.create(created);
  };

  // Changes the given fields of one assignment. Output: Mongo's update status.
  const updateAssignment = (assignmentId, updates) =>
    model.updateOne({ _id: assignmentId }, { $set: updates });

  // Removes one assignment. Output: { deletedCount }.
  const deleteAssignment = (assignmentId) => model.deleteOne({ _id: assignmentId });

  return {
    findAssignmentsForCourse,
    findAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
}
