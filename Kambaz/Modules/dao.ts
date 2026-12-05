// FILE: Kambaz/Modules/dao.ts
// PURPOSE: Data Access Object for modules: the only file that talks to ModuleModel.
// WHO CALLS IT: Kambaz/Modules/routes.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> THIS DAO -> model.ts -> MongoDB "modules"
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function ModulesDao() {
  // Only the modules whose `course` field equals courseId (the foreign-key lookup).
  const findModulesForCourse = (courseId) => model.find({ course: courseId });

  // One module by id, or null. Used to read a module back after updating it.
  const findModuleById = (moduleId) => model.findById(moduleId);

  // Inserts a module (the route has already set module.course). Output: the saved module.
  const createModule = (module) => {
    const newModule = { ...module, _id: uuidv4() };
    return model.create(newModule);
  };

  // Removes one module. Output: { deletedCount }.
  const deleteModule = (moduleId) => model.deleteOne({ _id: moduleId });

  // Changes the given fields of one module. Output: Mongo's update status.
  const updateModule = (moduleId, moduleUpdates) =>
    model.updateOne({ _id: moduleId }, { $set: moduleUpdates });

  return { findModulesForCourse, findModuleById, createModule, deleteModule, updateModule };
}
