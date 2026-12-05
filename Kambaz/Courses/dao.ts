// FILE: Kambaz/Courses/dao.ts
// PURPOSE: Data Access Object for courses: the only file that talks to CourseModel.
// WHO CALLS IT: Kambaz/Courses/routes.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> THIS DAO -> model.ts -> MongoDB "courses"
// "Which courses is a user in?" moved to Enrollments/dao.ts (findCoursesForUser).
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function CoursesDao() {
  // Every course. Output: array of course documents.
  const findAllCourses = () => model.find();

  // One course by id, or null.
  const findCourseById = (courseId) => model.findById(courseId);

  // Inserts a course with a new random id. Output: the saved course (with its _id),
  // which the client appends to its store.
  const createCourse = (course) => {
    const newCourse = { ...course, _id: uuidv4() };
    return model.create(newCourse);
  };

  // Removes one course. The route unenrolls everyone first so no enrollment points at nothing.
  const deleteCourse = (courseId) => model.deleteOne({ _id: courseId });

  // Changes the given fields of one course. Output: Mongo's update status.
  const updateCourse = (courseId, courseUpdates) =>
    model.updateOne({ _id: courseId }, { $set: courseUpdates });

  return { findAllCourses, findCourseById, createCourse, deleteCourse, updateCourse };
}
