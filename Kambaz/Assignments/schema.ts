// FILE: Kambaz/Assignments/schema.ts
// PURPOSE: Describes one assignment document. Like modules, assignments have their own
//          collection and point to their course with the `course` foreign key.
// WHO USES IT: Kambaz/Assignments/model.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> model.ts (uses this schema) -> MongoDB
import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    _id: String,
    title: String,
    course: { type: String, ref: "CourseModel" }, // foreign key to courses._id
    description: String,
    points: Number,
    // Dates are kept as "YYYY-MM-DD" strings because that is exactly what an
    // <input type="date"> on the client reads and writes.
    // DEMO NOTE: to add a field like "submissionType", add it here and in AssignmentEditor.tsx.
    availableDate: String,
    dueDate: String,
    untilDate: String,
  },
  { collection: "assignments" },
);

export default assignmentSchema;
