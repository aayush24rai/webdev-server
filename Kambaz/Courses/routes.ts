// FILE: Kambaz/Courses/routes.ts
// PURPOSE: HTTP layer for courses: create, read, update, delete, and "my courses".
// WHO CALLS IT: index.ts registers these routes with CourseRoutes(app).
// DATA FLOW: React -> courses/client.ts -> THESE ROUTES -> Courses/dao.ts -> model.ts -> MongoDB
import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function CourseRoutes(app) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  // GET /api/courses. Every course.
  const findAllCourses = async (req, res) => {
    res.json(await dao.findAllCourses());
  };

  // GET /api/courses/:courseId. One course, or 404.
  const findCourseById = async (req, res) => {
    const course = await dao.findCourseById(req.params.courseId);
    if (!course) {
      res.status(404).json({ message: `Course ${req.params.courseId} not found` });
      return;
    }
    res.json(course);
  };

  // GET /api/users/:userId/courses. Courses that user is enrolled in.
  // "current" means the user signed in on this browser; 401 if nobody is.
  const findCoursesForEnrolledUser = async (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    res.json(await enrollmentsDao.findCoursesForUser(userId));
  };

  // POST /api/courses and POST /api/users/current/courses. Body: course fields.
  // Creates the course, and enrolls the creator ONLY if someone is signed in.
  // (The book's version reads currentUser._id unconditionally and crashes for
  // a request with no session cookie, like the automated checker.)
  const createCourse = async (req, res) => {
    const currentUser = req.session["currentUser"];
    const newCourse = await dao.createCourse(req.body ?? {});
    if (currentUser) {
      await enrollmentsDao.enrollUserInCourse(currentUser._id, newCourse._id);
    }
    res.json(newCourse);
  };

  // DELETE /api/courses/:courseId. Unenroll everyone first, then delete the course.
  const deleteCourse = async (req, res) => {
    const { courseId } = req.params;
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    const status = await dao.deleteCourse(courseId);
    res.json(status);
  };

  // PUT /api/courses/:courseId. Body: fields to change.
  // Responds with the updated course read back from MongoDB, so the client store
  // (and any "read the change back" check) sees exactly what was saved.
  const updateCourse = async (req, res) => {
    const { courseId } = req.params;
    const { _id, ...updates } = req.body ?? {};
    await dao.updateCourse(courseId, updates);
    const updated = await dao.findCourseById(courseId);
    if (!updated) {
      res.status(404).json({ message: `Course ${courseId} not found` });
      return;
    }
    res.json(updated);
  };

  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", createCourse);
  app.get("/api/courses/:courseId", findCourseById);
  app.put("/api/courses/:courseId", updateCourse);
  app.delete("/api/courses/:courseId", deleteCourse);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post("/api/users/current/courses", createCourse);
}
