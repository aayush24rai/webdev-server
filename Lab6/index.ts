// FILE: Lab6/index.ts
// PURPOSE: Lab 6 routes: a connection-status check and a Todo CRUD demo backed by MongoDB.
// WHO CALLS IT: index.ts registers these routes with Lab6(app).
// DATA FLOW: React (app/labs/lab6) -> lab6 client.ts -> THESE ROUTES -> Lab6/model.ts -> MongoDB "todos"
import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function Lab6(app) {
  // GET /lab6/status. Tells the Lab 6 page (and the grader) whether MongoDB is reachable.
  // mongoose.connection.readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting.
  // We report only whether the variable is set, NEVER its value (it contains the password).
  const status = (req, res) => {
    const readyState = mongoose.connection.readyState;
    const databaseConnectionStringSet = !!process.env.DATABASE_CONNECTION_STRING;
    const result: any = {
      mongo: readyState === 1,
      readyState,
      databaseConnectionStringSet,
      database: mongoose.connection.name, // e.g. "kambaz"
    };
    if (!databaseConnectionStringSet) {
      result.note =
        "DATABASE_CONNECTION_STRING is not set, so the server uses the local MongoDB fallback.";
    }
    res.json(result);
  };

  // GET /lab6/todos, GET /lab6/todos?completed=true, GET /lab6/todos?completed=false
  // Query strings are always text, so we compare with the string "true".
  // DEMO NOTE: to filter by title too, add `if (req.query.title) filter.title = req.query.title;`.
  const findTodos = async (req, res) => {
    const filter: any = {};
    if (req.query.completed !== undefined) {
      filter.completed = req.query.completed === "true";
    }
    res.json(await model.find(filter));
  };

  // GET /lab6/todos/:id. One todo, or 404.
  const findTodoById = async (req, res) => {
    const todo = await model.findById(req.params.id);
    if (!todo) {
      res.status(404).json({ message: `Todo ${req.params.id} not found` });
      return;
    }
    res.json(todo);
  };

  // POST /lab6/todos. Body: { title, description?, completed? }. Responds with the saved todo.
  const createTodo = async (req, res) => {
    const todo = await model.create({ ...req.body, _id: uuidv4() });
    res.json(todo);
  };

  // PUT /lab6/todos/:id. Body: fields to change. Responds with the updated todo read back.
  const updateTodo = async (req, res) => {
    const { _id, ...updates } = req.body ?? {};
    await model.updateOne({ _id: req.params.id }, { $set: updates });
    const todo = await model.findById(req.params.id);
    if (!todo) {
      res.status(404).json({ message: `Todo ${req.params.id} not found` });
      return;
    }
    res.json(todo);
  };

  // DELETE /lab6/todos/:id. Responds with { deletedCount }.
  const deleteTodo = async (req, res) => {
    res.json(await model.deleteOne({ _id: req.params.id }));
  };

  app.get("/lab6/status", status);
  app.get("/lab6/todos", findTodos);
  app.get("/lab6/todos/:id", findTodoById);
  app.post("/lab6/todos", createTodo);
  app.put("/lab6/todos/:id", updateTodo);
  app.delete("/lab6/todos/:id", deleteTodo);
}
