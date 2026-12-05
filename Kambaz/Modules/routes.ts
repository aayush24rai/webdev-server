// FILE: Kambaz/Modules/routes.ts
// PURPOSE: HTTP layer for modules. Nested under a course in the UI, flat on the server:
//          GET/POST /api/courses/:courseId/modules, PUT/DELETE /api/modules/:moduleId
// WHO CALLS IT: index.ts registers these routes with ModuleRoutes(app).
// DATA FLOW: React -> courses/client.ts -> THESE ROUTES -> Modules/dao.ts -> model.ts -> MongoDB
import ModulesDao from "./dao";

export default function ModuleRoutes(app) {
  const dao = ModulesDao();

  // GET /api/courses/:courseId/modules. Only this course's modules.
  const findModulesForCourse = async (req, res) => {
    const { courseId } = req.params;
    res.json(await dao.findModulesForCourse(courseId));
  };

  // POST /api/courses/:courseId/modules. Body: { name, description? }.
  // The course id comes from the URL, so the client can't attach a module to the wrong course.
  const createModuleForCourse = async (req, res) => {
    const { courseId } = req.params;
    const module = { ...req.body, course: courseId };
    res.json(await dao.createModule(module));
  };

  // DELETE /api/modules/:moduleId. Responds with { deletedCount }.
  const deleteModule = async (req, res) => {
    const status = await dao.deleteModule(req.params.moduleId);
    res.json(status);
  };

  // PUT /api/modules/:moduleId. Body: fields to change.
  // Responds with the updated module read back from MongoDB.
  const updateModule = async (req, res) => {
    const { moduleId } = req.params;
    const { _id, ...updates } = req.body ?? {};
    await dao.updateModule(moduleId, updates);
    const updated = await dao.findModuleById(moduleId);
    if (!updated) {
      res.status(404).json({ message: `Module ${moduleId} not found` });
      return;
    }
    res.json(updated);
  };

  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  app.put("/api/modules/:moduleId", updateModule);
  app.delete("/api/modules/:moduleId", deleteModule);
}
