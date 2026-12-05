// FILE: Kambaz/Enrollments/schema.ts
// PURPOSE: Describes one enrollment: "user X is enrolled in course Y". This is the
//          many-to-many link between users and courses.
// WHO USES IT: Kambaz/Enrollments/model.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> model.ts (uses this schema) -> MongoDB
import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
  {
    // We build the id as `${userId}-${courseId}`, so the same pair can never be stored twice.
    _id: String,
    // ref tells populate() which model to load: populate("course") swaps this id for the full course.
    course: { type: String, ref: "CourseModel" },
    user: { type: String, ref: "UserModel" },
    grade: Number,
    letterGrade: String,
    enrollmentDate: Date,
    status: {
      type: String,
      enum: ["ENROLLED", "DROPPED", "COMPLETED"],
      default: "ENROLLED",
    },
  },
  { collection: "enrollments" },
);

export default enrollmentSchema;
