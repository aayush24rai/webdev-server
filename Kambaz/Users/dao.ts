// FILE: Kambaz/Users/dao.ts
// PURPOSE: Data Access Object for users: the ONLY file that talks to UserModel.
//          Routes call these functions; they never touch MongoDB directly.
// WHO CALLS IT: Kambaz/Users/routes.ts.
// DATA FLOW: React -> client.ts -> routes.ts -> THIS DAO -> model.ts -> MongoDB "users"
// Every function returns a Promise (Mongoose queries are async), so callers must `await`.
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function UsersDao() {
  // All users. Input: none. Output: array of users (passwords hidden by select:false).
  const findAllUsers = () => model.find();

  // One user by id, or null if none. Used by GET /api/users/:userId.
  const findUserById = (userId) => model.findById(userId);

  // One user by username, or null. Signup uses it to block duplicate usernames.
  const findUserByUsername = (username) => model.findOne({ username });

  // The user whose username AND password match, or null. Used by sign-in.
  // The password field is not part of the result (select:false), which is what we want:
  // the session and the JSON response never contain it.
  const findUserByCredentials = (username, password) =>
    model.findOne({ username, password });

  // Users with exactly this role, e.g. "STUDENT". Used by GET /api/users?role=...
  const findUsersByRole = (role) => model.find({ role });

  // Users whose first OR last name contains the text, ignoring case.
  // "i" in RegExp means case-insensitive; $or matches if either condition is true.
  // DEMO NOTE: to also search by username, add { username: { $regex: regex } } to the $or list.
  const findUsersByPartialName = (partialName) => {
    // Escape characters like ( * + so they match literally: "(" would otherwise be an
    // invalid pattern (500 error) and nested "+" could make the search very slow.
    const escaped = String(partialName).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    return model.find({
      $or: [{ firstName: { $regex: regex } }, { lastName: { $regex: regex } }],
    });
  };

  // Inserts a new user with a fresh random id. Input: user fields. Output: the saved document.
  // We overwrite any _id the client sent so ids are always unique.
  const createUser = (user) => {
    const newUser = { ...user, _id: uuidv4() };
    return model.create(newUser);
  };

  // Changes some fields of one user. $set only touches the fields in `user`.
  // Output: Mongo's status ({ matchedCount, modifiedCount, ... }), NOT the user;
  // the route reads the user back afterwards.
  // runValidators: true makes updates obey the schema too (e.g. role must be in the enum);
  // by default Mongoose only validates on create.
  const updateUser = (userId, user) =>
    model.updateOne({ _id: userId }, { $set: user }, { runValidators: true });

  // Removes one user. Output: { deletedCount }.
  const deleteUser = (userId) => model.deleteOne({ _id: userId });

  return {
    findAllUsers,
    findUserById,
    findUserByUsername,
    findUserByCredentials,
    findUsersByRole,
    findUsersByPartialName,
    createUser,
    updateUser,
    deleteUser,
  };
}
