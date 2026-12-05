// FILE: Kambaz/Modules/schema.ts
// PURPOSE: Describes one module document. Modules live in their OWN collection and point
//          to their course with the `course` field (a "foreign key"), instead of being
//          embedded inside the course document.
// WHO USES IT: Kambaz/Modules/model.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> model.ts (uses this schema) -> MongoDB
import mongoose from "mongoose";

// Lessons are small and only ever shown inside their module, so they ARE embedded.
// _id: String keeps the seed ids like "LM0011" instead of generating ObjectIds.
const lessonSchema = new mongoose.Schema({
  _id: String,
  name: String,
  description: String,
  module: String,
});

const moduleSchema = new mongoose.Schema(
  {
    _id: String,
    name: String,
    description: String,
    // The foreign key: the _id of the course this module belongs to.
    // GET /api/courses/:courseId/modules filters on this field.
    course: { type: String, ref: "CourseModel" },
    lessons: [lessonSchema],
  },
  { collection: "modules" },
);

export default moduleSchema;
