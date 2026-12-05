# A6 code walk: from a React screen to MongoDB and back

Two repos work together:

- **webdev-client** (Next.js on Vercel) draws the screens.
- **webdev-server** (Express on Render) owns the data, which lives in MongoDB Atlas (database `kambaz`).

## One request, end to end: renaming a module

1. **Screen.** In `webdev-client/app/(kambaz)/courses/[cid]/modules/Module.tsx`, you type a new name and press Enter. That calls `saveModule(module)`, which the Modules page passed in as a prop.
2. **Page.** `webdev-client/app/(kambaz)/courses/[cid]/modules/page.tsx`, function `saveModule`:
   - drops the UI-only `editing` flag
   - calls `client.updateModule(module)`
3. **HTTP client.** `webdev-client/app/(kambaz)/courses/client.ts`, function `updateModule`. It sends `PUT {NEXT_PUBLIC_HTTP_SERVER}/api/modules/:moduleId` with the module as a JSON body.
4. **Express app.** `webdev-server/index.ts`:
   - CORS checks that the browser's origin is allowed (`CLIENT_URL`).
   - `express-session` reads the cookie.
   - `express.json()` turns the body into `req.body`.
   - `ModuleRoutes(app)` registered the route.
5. **Route.** `webdev-server/Kambaz/Modules/routes.ts`, function `updateModule`:
   - reads `req.params.moduleId` and `req.body`
   - awaits `dao.updateModule(...)`
   - reads the module back with `dao.findModuleById(...)`
   - sends that document back as JSON
6. **DAO.** `webdev-server/Kambaz/Modules/dao.ts`, function `updateModule`. It runs `model.updateOne({ _id }, { $set: updates })`.
7. **Model and schema.** `Kambaz/Modules/model.ts` is `ModuleModel`, built from `Kambaz/Modules/schema.ts`. The schema defines the fields and the collection name `modules`. Mongoose sends the update to MongoDB Atlas.
8. **Back up the chain.** MongoDB replies → the DAO's promise resolves → the route sends the updated module as JSON → `client.ts` returns `response.data` → the page calls `updateModule(saved)` on the Zustand store (`store/modulesStore.ts`) → React redraws with the saved name.

Every other feature follows the same chain:

```
React screen -> client.ts -> route -> DAO -> model -> MongoDB
```

## What each layer does (one sentence each)

| Layer | File pattern | Job |
|---|---|---|
| Schema | `Kambaz/<X>/schema.ts` | Describes one document's fields, types, and rules (`enum`, `required`, `select:false`), plus its collection name. |
| Model | `Kambaz/<X>/model.ts` | Turns a schema into an object (`UserModel`, `CourseModel`, …) with `find`, `create`, `updateOne`, `deleteOne`. |
| DAO | `Kambaz/<X>/dao.ts` | The only code that calls the model. Small named functions like `findModulesForCourse` that hide the query details. |
| Route | `Kambaz/<X>/routes.ts` | Maps an HTTP method and path to a handler: reads `req`, awaits the DAO, sends `res`. No database code. |
| Client | `webdev-client/.../client.ts` | The browser side: one function per API call, using axios. |
| Store | `webdev-client/app/(kambaz)/store/*.ts` | A Zustand cache of what the server last sent, shared between components. MongoDB stays the source of truth. |

Other pieces:

- **Session.** `webdev-client/app/(kambaz)/account/Session.tsx` calls `GET /api/users/profile` once on page load. A refresh keeps you signed in.
- **Seed.** `npm run seed` (`seed.ts`) empties the five collections and reloads `Kambaz/Database/*.json`.
- **Lab 6.**
  - `Lab6/index.ts` holds `/lab6/status` (is Mongo connected?) and the `/lab6/todos` CRUD routes on `TodoModel`.
  - The page is `webdev-client/app/labs/lab6/`.
- **Enrollments.** `Kambaz/Enrollments/dao.ts` uses `populate("course")` and `populate("user")`. This works because `Enrollments/schema.ts` has `ref: "CourseModel"` and `ref: "UserModel"`.

## "If the TA asks X, change Y in file Z"

Search for `DEMO NOTE` in both repos. Each one marks a likely live change.

1. **"Add a new field to courses, e.g. `room`."**
   - Add `room: String` to `webdev-server/Kambaz/Courses/schema.ts`. Mongoose silently drops fields that aren't in the schema.
   - Add an `<input>` for it in `webdev-client/app/(kambaz)/dashboard/page.tsx`, and add `room?: string` to the `Course` type in `store/coursesStore.ts`.
2. **"Add a new user role."**
   - Add it to the `role.enum` array in `webdev-server/Kambaz/Users/schema.ts`.
   - Add an `<option>` to the role selects in `account/profile/page.tsx`, `account/users/page.tsx`, and `courses/[cid]/people/PeopleDetails.tsx`.
3. **"Make the name search also match usernames."** Add `{ username: { $regex: regex } }` to the `$or` array in `findUsersByPartialName`, in `webdev-server/Kambaz/Users/dao.ts`.
4. **"Add a filter such as `GET /api/users?section=S101`."**
   - Add `findUsersBySection = (section) => model.find({ section })` in `Users/dao.ts`.
   - In `findAllUsers` in `Users/routes.ts`, add an `if (section)` branch next to `role` and `name`.
5. **"Show the Users screen to FACULTY too."** Change `currentUser.role === "ADMIN"` in two places:
   - `webdev-client/app/(kambaz)/account/Navigation.tsx` (the menu link)
   - `account/users/page.tsx` (the page guard)
6. **"Change the default name of a new module."** Edit `"New Module"` in `createModule`, in `webdev-client/app/(kambaz)/courses/[cid]/modules/page.tsx`.
7. **"New todos should start completed."**
   - Server default: `completed: { type: Boolean, default: false }` in `webdev-server/Lab6/schema.ts`.
   - What the button sends: `completed: false` in `createTodo` in `webdev-client/app/labs/lab6/Todos.tsx`.
8. **"Deleting a course should also delete its modules and assignments."** In `deleteCourse` in `webdev-server/Kambaz/Courses/routes.ts`, before `dao.deleteCourse`:
   - add `await ModuleModel.deleteMany({ course: courseId })`
   - add the same for `AssignmentModel`
   - better still, add `deleteModulesForCourse` to each DAO and call those
9. **"Show every course on the dashboard, enrolled or not."** In `webdev-client/app/(kambaz)/dashboard/page.tsx`, replace the `visibleCourses` expression with `courses`.
10. **"Where is the database connection, and what if it fails?"**
    - The connection is at the top of `webdev-server/index.ts` (`mongoose.connect(CONNECTION_STRING)`). It uses `DATABASE_CONNECTION_STRING`, or falls back to `mongodb://127.0.0.1:27017/kambaz` when that isn't set.
    - Check it live at `GET /lab6/status`, which reports `mongo: true` and `readyState: 1`.
    - If writes go to a `test` database, the Atlas URL is missing `/kambaz` before the `?`.

## Quick answers

- **Why string `_id`s?** The seed JSON already has ids like `"RS101"`. New records get `uuidv4()` in the DAO's `create*` function.
- **Why does PUT return the document?** The route calls `updateOne`, then `findById`, so the client store gets exactly what MongoDB saved.
- **Why does `/api/users/current/...` return 401?**
  - `current` means "the user in this browser's session".
  - With no session cookie, there's no such user. A 401 is the honest answer, and it's better than crashing on `undefined._id`.
- **Why isn't the password in any response?** `select: false` in `Users/schema.ts`. Sign-in still matches on it, because `select` only hides the field from results, not from filters.
- **Why the `typeof` check in signin?** A JSON body could send `{ "$ne": "" }` as the password, and MongoDB would read that as an operator ("not empty"). Requiring plain strings blocks that injection.
