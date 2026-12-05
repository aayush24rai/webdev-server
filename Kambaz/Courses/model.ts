// FILE: Kambaz/Courses/model.ts
// PURPOSE: Creates CourseModel, used to read and write the "courses" collection.
// WHO USES IT: Kambaz/Courses/dao.ts and seed.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> THIS MODEL -> MongoDB "courses" collection
import mongoose from "mongoose";
import schema from "./schema";

// "CourseModel" is referenced by Enrollments/schema.ts so populate("course") can find courses.
const model = mongoose.model("CourseModel", schema);
export default model;
