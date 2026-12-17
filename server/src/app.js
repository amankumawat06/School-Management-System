import express from "express";
const app = express();
import cookieParser from "cookie-parser";

app.use(express.json());
app.use(cookieParser());

import userRoutes from "../routes/userRoutes.js";
import studentRoutes from "../routes/studentRoutes.js";
import classRoutes from "../routes/classRoutes.js";
import subjectRoutes from "../routes/subjectRoutes.js";
import teacherRoutes from "../routes/teacherRoutes.js";

app.use("/api/user", userRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/class", classRoutes);
app.use("/api/subject", subjectRoutes);
app.use("/api/teacher", teacherRoutes);

export default app;
