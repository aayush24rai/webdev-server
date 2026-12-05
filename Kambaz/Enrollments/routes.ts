// FILE: Kambaz/Enrollments/routes.ts
// PURPOSE: HTTP layer for enrolling and unenrolling, and for listing a course's people.
// WHO CALLS IT: index.ts registers these routes with EnrollmentRoutes(app).
// DATA FLOW: React -> courses/client.ts -> THESE ROUTES -> Enrollments/dao.ts -> model.ts -> MongoDB
import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();

  // Helper: turns the :userId URL segment into a real id.
  // "current" means the signed-in user. If nobody is signed in we answer 401
  // and return null so the caller stops (instead of crashing on undefined._id).
  const resolveUserId = (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return null;
      }
      userId = currentUser._id;
    }
    return userId;
  };

  // GET /api/enrollments. Every enrollment (handy for debugging).
  const findAllEnrollments = async (req, res) => {
    res.json(await dao.findAllEnrollments());
  };

  // POST /api/users/:userId/courses/:courseId. Enrolls; enrolling twice is harmless
  // because the DAO returns the existing enrollment instead of inserting again.
  const enrollUserInCourse = async (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    const enrollment = await dao.enrollUserInCourse(userId, req.params.courseId);
    res.json(enrollment);
  };

  // DELETE /api/users/:userId/courses/:courseId. Responds with { deletedCount }.
  const unenrollUserFromCourse = async (req, res) => {
    const userId = resolveUserId(req, res);
    if (!userId) return;
    const status = await dao.unenrollUserFromCourse(userId, req.params.courseId);
    res.json(status);
  };

  // GET /api/courses/:courseId/users. The people enrolled in a course (for the People page).
  const findUsersForCourse = async (req, res) => {
    res.json(await dao.findUsersForCourse(req.params.courseId));
  };

  app.get("/api/enrollments", findAllEnrollments);
  app.post("/api/users/:userId/courses/:courseId", enrollUserInCourse);
  app.delete("/api/users/:userId/courses/:courseId", unenrollUserFromCourse);
  app.get("/api/courses/:courseId/users", findUsersForCourse);
}
