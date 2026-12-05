// FILE: Kambaz/Enrollments/model.ts
// PURPOSE: Creates EnrollmentModel, used to read and write the "enrollments" collection.
// WHO USES IT: Kambaz/Enrollments/dao.ts and seed.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> THIS MODEL -> MongoDB "enrollments" collection
import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("EnrollmentModel", schema);
export default model;
