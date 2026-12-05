// FILE: Kambaz/Users/routes.ts
// PURPOSE: HTTP layer for users and accounts: reads the request, calls the users DAO,
//          sends the JSON response. No database code lives here.
// WHO CALLS IT: index.ts registers these routes with UserRoutes(app).
// DATA FLOW: React -> account/client.ts -> THESE ROUTES -> Users/dao.ts -> model.ts -> MongoDB
// The signed-in user lives in req.session["currentUser"], so each browser has its own.
import UsersDao from "./dao";

export default function UserRoutes(app) {
  const dao = UsersDao();

  // POST /api/users/signup. Body: { username, password, ... }.
  // Creates the account and signs it in, unless the username is taken (400, nothing inserted).
  const signup = async (req, res) => {
    const body = req.body ?? {};
    // Same injection guard as signin: username and password must be plain strings.
    if (typeof body.username !== "string" || typeof body.password !== "string") {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }
    const user = await dao.findUserByUsername(body.username);
    if (user) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    const currentUser = await dao.createUser(body);
    // Re-read so the response (and session) never include the password,
    // which create() would otherwise echo back.
    const savedUser = await dao.findUserById(currentUser._id);
    req.session["currentUser"] = savedUser;
    res.json(savedUser);
  };

  // POST /api/users/signin. Body: { username, password }.
  // 200 + the user when they match, 401 otherwise.
  const signin = async (req, res) => {
    const { username, password } = req.body ?? {};
    // Only plain strings are allowed. Without this check, a body like
    // { "password": { "$ne": "" } } would be read by MongoDB as "password is not empty"
    // and sign anyone in without knowing the password (NoSQL injection).
    if (typeof username !== "string" || typeof password !== "string") {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    const currentUser = await dao.findUserByCredentials(username, password);
    if (currentUser) {
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } else {
      res.status(401).json({ message: "Unable to login. Try again later." });
    }
  };

  // POST /api/users/signout. Throws away this browser's session.
  const signout = (req, res) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };

  // GET /api/users/profile. The signed-in user, or 401 if nobody is signed in.
  // The client's Session component calls this once on page load.
  const profile = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };

  // PUT /api/users/:userId. Body: fields to change.
  // Responds with the UPDATED user read back from MongoDB (not the session copy),
  // so a caller with no session still gets the real result.
  const updateUser = async (req, res) => {
    const { userId } = req.params;
    // Never let a profile update change the _id.
    const { _id, ...updates } = req.body ?? {};
    await dao.updateUser(userId, updates);
    const updatedUser = await dao.findUserById(userId);
    if (!updatedUser) {
      res.status(404).json({ message: `User ${userId} not found` });
      return;
    }
    // Keep the session in sync when users edit their own profile.
    const currentUser = req.session["currentUser"];
    if (currentUser && currentUser._id === userId) {
      req.session["currentUser"] = updatedUser;
    }
    res.json(updatedUser);
  };

  // GET /api/users, GET /api/users?role=STUDENT, GET /api/users?name=ton
  // Query parameters narrow the list; with none we return everyone.
  // DEMO NOTE: to support another filter (e.g. ?section=), add another `if` here and a DAO function.
  const findAllUsers = async (req, res) => {
    const { role, name } = req.query;
    if (role) {
      res.json(await dao.findUsersByRole(role));
      return;
    }
    if (name) {
      res.json(await dao.findUsersByPartialName(name));
      return;
    }
    res.json(await dao.findAllUsers());
  };

  // GET /api/users/:userId. One user, or 404.
  const findUserById = async (req, res) => {
    const user = await dao.findUserById(req.params.userId);
    if (!user) {
      res.sendStatus(404);
      return;
    }
    res.json(user);
  };

  // POST /api/users. Body: user fields. Used by the ADMIN Users screen and Lab 6.
  const createUser = async (req, res) => {
    const body = req.body ?? {};
    const existing = await dao.findUserByUsername(body.username);
    if (existing) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    const user = await dao.createUser(body);
    res.json(await dao.findUserById(user._id));
  };

  // DELETE /api/users/:userId. Responds with Mongo's { deletedCount } status.
  const deleteUser = async (req, res) => {
    const status = await dao.deleteUser(req.params.userId);
    res.json(status);
  };

  // Order matters: "/api/users/profile" must be registered before "/api/users/:userId",
  // otherwise Express would treat "profile" as a userId.
  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  app.get("/api/users", findAllUsers);
  app.post("/api/users", createUser);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
}
