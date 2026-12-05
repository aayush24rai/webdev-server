// FILE: Kambaz/Courses/schema.ts
// PURPOSE: Describes the SHAPE of one course document in MongoDB.
// WHO USES IT: Kambaz/Courses/model.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> model.ts (uses this schema) -> MongoDB
import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    _id: String, // our own string id, e.g. "RS101"
    name: String,
    number: String,
    credits: Number,
    description: String,
    // DEMO NOTE: to add a new course field (e.g. "room"), add it here; Mongoose drops fields not in the schema.
    image: String,
    term: String,
    department: String,
    startDate: Date,
    endDate: Date,
  },
  { collection: "courses" },
);

export default courseSchema;
