// FILE: Kambaz/Enrollments/dao.ts
// PURPOSE: Data Access Object for enrollments (who is in which course).
// WHO CALLS IT: Kambaz/Enrollments/routes.ts and Kambaz/Courses/routes.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> THIS DAO -> model.ts -> MongoDB "enrollments"
import model from "./model";

export default function EnrollmentsDao() {
  // Every enrollment document (ids only, not populated).
  const findAllEnrollments = () => model.find();

  // The full course documents a user is enrolled in.
  // populate("course") replaces each enrollment's course id with the whole course document
  // (it works because the schema says ref: "CourseModel"). Then we keep just the courses.
  // filter(Boolean) drops enrollments whose course was deleted (populate gives null).
  const findCoursesForUser = async (userId) => {
    const enrollments = await model.find({ user: userId }).populate("course");
    return enrollments.map((enrollment) => enrollment.course).filter(Boolean);
  };

  // The full user documents enrolled in a course: the mirror image of findCoursesForUser.
  const findUsersForCourse = async (courseId) => {
    const enrollments = await model.find({ course: courseId }).populate("user");
    return enrollments.map((enrollment) => enrollment.user).filter(Boolean);
  };

  // Enrolls a user. If the pair is already enrolled we return the existing enrollment
  // instead of inserting a second one (which would crash on the duplicate _id).
  const enrollUserInCourse = async (userId, courseId) => {
    const existing = await model.findOne({ user: userId, course: courseId });
    if (existing) return existing;
    return model.create({ _id: `${userId}-${courseId}`, user: userId, course: courseId });
  };

  // Removes one user's enrollment in one course. Output: { deletedCount }.
  const unenrollUserFromCourse = (userId, courseId) =>
    model.deleteOne({ user: userId, course: courseId });

  // Removes every enrollment for a course. Called right before the course itself is deleted.
  const unenrollAllUsersFromCourse = (courseId) => model.deleteMany({ course: courseId });

  return {
    findAllEnrollments,
    findCoursesForUser,
    findUsersForCourse,
    enrollUserInCourse,
    unenrollUserFromCourse,
    unenrollAllUsersFromCourse,
  };
}
