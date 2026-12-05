# webdev-server

Express HTTP server for Kambaz (CS5610). Branch `ch6` stores everything in MongoDB through Mongoose (branch `a5` is the in-memory version).

## Run locally

```bash
npm install
cp .env.example .env   # then fill in the values (never commit .env)
npm run seed     # ERASES and reloads users, courses, modules, enrollments, assignments
npm run dev      # nodemon + tsx on http://localhost:4000
```

`DATABASE_CONNECTION_STRING` is the Atlas URL with `/kambaz` before the `?`. Without it the
server uses `mongodb://127.0.0.1:27017/kambaz`. Check the connection at `GET /lab6/status`.

## Seeded logins

| Username | Password | Role |
|---|---|---|
| iron_man | stark123 | FACULTY |
| dark_knight | wayne123 | STUDENT |
| thor | thor123 | STUDENT |
| black_widow | romanoff123 | TA |
| nick_fury | fury123 | ADMIN |

## Layout

- `index.ts` creates the one Express app, then CORS, session, JSON body parsing, then routes
- `Hello.ts` `/` and `/hello`
- `Lab5/` path params, query params, remote object, remote array exercises
- `Lab6/` `/lab6/status` connection check and `/lab6/todos` Mongoose CRUD demo
- `seed.ts` loads `Kambaz/Database/*.json` into MongoDB (`npm run seed`)
- `Kambaz/<Collection>/schema.ts` shape of one document; `model.ts` the Mongoose model
- `Kambaz/<Collection>/dao.ts` data access (only file that touches the model)
- `Kambaz/<Collection>/routes.ts` HTTP layer (parses req, awaits DAO, sends res)
- `docs/CODEWALK-A6.md` request walkthrough and demo cheat sheet

## Kambaz API

| Method | Path | Purpose |
|---|---|---|
| POST | /api/users/signin, /signup, /signout | account actions, session cookie |
| GET | /api/users/profile | current session user or 401 |
| GET | /api/users?role=&name= | all users, or filtered by role / partial name |
| POST | /api/users | create user |
| GET / PUT / DELETE | /api/users/:userId | read / update (returns updated user) / delete |
| GET / POST | /api/courses | all courses / create course |
| GET | /api/courses/:courseId/users | people enrolled in a course |
| GET | /api/users/:userId/courses | enrolled courses (`current` = session user) |
| POST | /api/users/current/courses | create course + enroll creator |
| PUT / DELETE | /api/courses/:courseId | update / delete course |
| GET / POST | /api/courses/:courseId/modules | list / create modules |
| PUT / DELETE | /api/modules/:moduleId | update / delete module |
| GET / POST | /api/courses/:courseId/assignments | list / create assignments |
| GET / PUT / DELETE | /api/assignments/:assignmentId | read / update / delete assignment |
| POST / DELETE | /api/users/:userId/courses/:courseId | enroll / unenroll (`current` needs a session, else 401) |

## Lab 6 API

| Method | Path | Purpose |
|---|---|---|
| GET | /lab6/status | `{ mongo, readyState, databaseConnectionStringSet, database, note? }` |
| GET | /lab6/todos?completed=true\|false | all todos, optionally filtered |
| GET / PUT / DELETE | /lab6/todos/:id | read / update / delete one todo |
| POST | /lab6/todos | create todo |
