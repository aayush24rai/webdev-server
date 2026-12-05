// FILE: Kambaz/Assignments/model.ts
// PURPOSE: Creates AssignmentModel, used to read and write the "assignments" collection.
// WHO USES IT: Kambaz/Assignments/dao.ts and seed.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> THIS MODEL -> MongoDB "assignments" collection
import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("AssignmentModel", schema);
export default model;
