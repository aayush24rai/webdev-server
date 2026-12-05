// FILE: Lab6/model.ts
// PURPOSE: Creates TodoModel, used by the /lab6/todos routes.
// WHO USES IT: Lab6/index.ts.
// DATA FLOW: Lab6/index.ts routes -> THIS MODEL -> MongoDB "todos" collection
import mongoose from "mongoose";
import schema from "./schema";

const model = mongoose.model("TodoModel", schema);
export default model;
