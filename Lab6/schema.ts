// FILE: Lab6/schema.ts
// PURPOSE: Describes one todo document for the Lab 6 Mongoose CRUD demo.
// WHO USES IT: Lab6/model.ts.
// DATA FLOW: React (app/labs/lab6/Todos.tsx) -> lab6 client.ts -> Lab6/index.ts routes -> model.ts -> MongoDB
import mongoose from "mongoose";

const todoSchema = new mongoose.Schema(
  {
    _id: String,
    title: { type: String, default: "New Todo" },
    description: String,
    // DEMO NOTE: default: false means a todo created without "completed" starts unfinished.
    completed: { type: Boolean, default: false },
  },
  { collection: "todos" },
);

export default todoSchema;
