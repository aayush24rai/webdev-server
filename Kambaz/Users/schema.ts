// FILE: Kambaz/Users/schema.ts
// PURPOSE: Describes the SHAPE of one user document in MongoDB (field names, types, rules).
// WHO USES IT: Kambaz/Users/model.ts turns this schema into a model.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> model.ts (uses this schema) -> MongoDB
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // We pick our own string ids (like "123") instead of Mongo's ObjectId,
    // so ids in the seed JSON keep working and URLs stay readable.
    _id: String,
    // unique: MongoDB builds an index that rejects a second user with the same username.
    username: { type: String, required: true, unique: true },
    // select: false hides the password from every query by default,
    // so it never leaks into JSON responses. Sign-in asks for it explicitly.
    // DEMO NOTE: passwords are stored in plain text only because the course book does; real apps hash them.
    password: { type: String, required: true, select: false },
    firstName: String,
    lastName: String,
    email: String,
    dob: Date,
    // enum: Mongoose refuses any role that is not in this list.
    // DEMO NOTE: to add a new role, add it to this array (and to the client's role dropdowns).
    role: {
      type: String,
      enum: ["STUDENT", "FACULTY", "ADMIN", "USER", "TA"],
      default: "USER",
    },
    loginId: String,
    section: String,
    lastActivity: Date,
    totalActivity: String,
  },
  // collection: the exact MongoDB collection name (otherwise Mongoose would guess "usermodels").
  { collection: "users" },
);

export default userSchema;
