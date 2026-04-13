import express from "express";
import { executeWorkflow } from "../services/workflowEngine.js";

const router = express.Router();

router.post("/run", async (req, res) => {
  const { nodes, edges, input, prompt } = req.body;

  try {
    const execution = await executeWorkflow(nodes, edges, input, prompt);
    if (typeof execution === "string") {
      res.json({ result: execution, steps: [], outputs: [execution] });
      return;
    }

    res.json(execution);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;