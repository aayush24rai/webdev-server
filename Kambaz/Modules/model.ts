// FILE: Kambaz/Modules/model.ts
// PURPOSE: Creates ModuleModel, used to read and write the "modules" collection.
// WHO USES IT: Kambaz/Modules/dao.ts and seed.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> dao.ts -> THIS MODEL -> MongoDB "modules" collection
import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("ModuleModel", schema);
export default model;
