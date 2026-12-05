// FILE: index.ts
// PURPOSE: Entry point. Connects to MongoDB, creates the one Express app, adds
//          middleware (CORS -> session -> JSON body parsing), then registers every route.
// WHO RUNS IT: `npm run dev` (nodemon + tsx) locally, `npm start` on Render.
// DATA FLOW: React -> client.ts -> route (registered here) -> DAO -> model -> MongoDB
import "dotenv/config"; // loads .env into process.env before anything reads it
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";
import Hello from "./Hello";
import Lab5 from "./Lab5/index";
import UserRoutes from "./Kambaz/Users/routes";
import CourseRoutes from "./Kambaz/Courses/routes";
import ModuleRoutes from "./Kambaz/Modules/routes";
import AssignmentRoutes from "./Kambaz/Assignments/routes";
import EnrollmentRoutes from "./Kambaz/Enrollments/routes";
import Lab6 from "./Lab6/index";

// Connect to MongoDB BEFORE any route can run a query.
// On Render, DATABASE_CONNECTION_STRING holds the Atlas URL; locally we fall back to a
// MongoDB running on this computer. The "/kambaz" at the end is the database name.
// DEMO NOTE: if writes land in a "test" database, the Atlas string is missing "/kambaz" before the "?".
const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/kambaz";
try {
  await mongoose.connect(CONNECTION_STRING);
  console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);
} catch (error) {
  // Keep the server up so /lab6/status can report mongo: false instead of the site going dark.
  console.error("MongoDB connection failed:", error.message);
}

const app = express();

// CLIENT_URL may hold one origin or several, separated by commas
// (for example the a5 preview URL and the production URL).
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    credentials: true,
    origin: (origin, callback) => {
      // Requests with no Origin header (browser address bar, curl, graders) are fine.
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    },
  }),
);

const sessionOptions: any = {
  secret: process.env.SESSION_SECRET || "kambaz",
  resave: false,
  saveUninitialized: false,
};
if (process.env.SERVER_ENV !== "development") {
  app.set("trust proxy", 1);
  sessionOptions.proxy = true;
  sessionOptions.cookie = {
    sameSite: "none",
    secure: true,
  };
}
app.use(session(sessionOptions));
app.use(express.json());

// Routes no longer receive a `db` argument: each DAO imports its own Mongoose model.
UserRoutes(app);
CourseRoutes(app);
ModuleRoutes(app);
AssignmentRoutes(app);
EnrollmentRoutes(app);
Lab5(app);
Lab6(app);
Hello(app);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
