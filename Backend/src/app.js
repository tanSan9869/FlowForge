import express, { json } from "express";
import cors from "cors";
import workflowRoutes from "./routes/workflowRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
// 🔥 ADD THIS
app.use("/api/workflows", workflowRoutes);

app.get("/", (req, res) => {
  res.send("API Running");
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

export default app;
