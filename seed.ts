// FILE: seed.ts
// PURPOSE: Fills MongoDB with the starter data in Kambaz/Database/*.json.
//          It ERASES the five Kambaz collections first, so every run starts clean.
// WHO RUNS IT: you, with `npm run seed` (reads DATABASE_CONNECTION_STRING from .env).
// DATA FLOW: JSON files -> models -> MongoDB (no Express involved)
import "dotenv/config";
import mongoose from "mongoose";
import UserModel from "./Kambaz/Users/model";
import CourseModel from "./Kambaz/Courses/model";
import ModuleModel from "./Kambaz/Modules/model";
import EnrollmentModel from "./Kambaz/Enrollments/model";
import AssignmentModel from "./Kambaz/Assignments/model";
import users from "./Kambaz/Database/users.json";
import courses from "./Kambaz/Database/courses.json";
import modules from "./Kambaz/Database/modules.json";
import enrollments from "./Kambaz/Database/enrollments.json";
import assignments from "./Kambaz/Database/assignments.json";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";

// Each pair is [model, data]. deleteMany({}) empties the collection, insertMany adds the JSON.
// DEMO NOTE: to seed a new collection, import its model and JSON file and add a pair here.
const collections: [any, any[]][] = [
  [UserModel, users],
  [CourseModel, courses],
  [ModuleModel, modules],
  [EnrollmentModel, enrollments],
  [AssignmentModel, assignments],
];

await mongoose.connect(CONNECTION_STRING);
console.log(`Seeding database "${mongoose.connection.name}"`);
for (const [model, data] of collections) {
  await model.deleteMany({});
  await model.insertMany(data);
  // Count what is really stored, not what we tried to insert.
  console.log(`${model.collection.name}: ${await model.countDocuments()} documents`);
}
// Build the unique index on username so duplicate signups are rejected by MongoDB too.
await UserModel.syncIndexes();
await mongoose.disconnect();
