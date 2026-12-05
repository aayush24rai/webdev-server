// FILE: Kambaz/Users/model.ts
// PURPOSE: Creates the UserModel, the object we call to find/create/update/delete users in MongoDB.
// WHO USES IT: Kambaz/Users/dao.ts (and seed.ts).
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> THIS MODEL -> MongoDB "users" collection
import mongoose from "mongoose";
import schema from "./schema";

// "UserModel" is the name other schemas use in `ref:` (see Enrollments/schema.ts) for populate().
const model = mongoose.model("UserModel", schema);
export default model;
