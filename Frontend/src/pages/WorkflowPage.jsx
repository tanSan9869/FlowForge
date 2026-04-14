import axios from "axios";
import { useWorkflowStore } from "../store/useWorkflowStore";
import { useEffect, useState } from "react";
import WorkflowEditor from "../components/workflow/WorkflowEditor";
import Sidebar from "../components/workflow/Sidebar";
import { useNavigate, useParams } from "react-router-dom";

function WorkflowPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { nodes, edges, loadWorkflow, saveWorkflow } = useWorkflowStore();

  // 🔥 ADD THIS
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [steps, setSteps] = useState([]);
  const [structured, setStructured] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      await loadWorkflow(id);
    };

    load();
  }, [id, loadWorkflow]);

  const runWorkflow = async () => {
    const res = await axios.post("http://localhost:5000/api/workflows/run", {
      nodes,
      edges,
      input,
    });

    console.log("API RESPONSE:", res.data); // 🔥 DEBUG

    setResult(res.data.result); // 🔥 IMPORTANT
    setSteps(Array.isArray(res.data.steps) ? res.data.steps : []);
    setStructured(res.data.structured || null);
  };

  const onSave = async () => {
    if (!id) {
      setSaveMessage("Create workflow from dashboard first.");
      return;
    }

    const { error } = await saveWorkflow(id);
    if (error) {
      setSaveMessage(`Save failed: ${error.message || "Unknown error"}`);
      return;
    }

    setSaveMessage("Workflow saved.");
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Area */}
      <div className="flex-1 p-4">
        {/* 🔥 INPUT FIELD */}
        <div className="mb-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter input for workflow..."
            className="border p-2 w-full rounded"
          />
        </div>

        {/* Buttons */}
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-gray-500 text-white px-4 py-2 rounded"
          >
            Back to Dashboard
          </button>

          <button
            onClick={onSave}
            className="bg-blue-500 text-white px-4 py-2 rounded"
          >
            Save Workflow
          </button>

          <button
            onClick={runWorkflow}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            Run Workflow
          </button>
        </div>

        {saveMessage && (
          <div
            className={`mb-4 text-sm ${
              saveMessage.startsWith("Save failed") ? "text-red-600" : "text-green-700"
            }`}
          >
            {saveMessage}
          </div>
        )}

        {/* Workflow Editor */}
        <WorkflowEditor />

        {/* Output */}
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h2 className="font-bold">Output:</h2>

          {result ? (
            <pre className="whitespace-pre-wrap break-words text-sm">{result}</pre>
          ) : (
            <p className="text-gray-400">No output yet</p>
          )}
        </div>

        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h2 className="font-bold">Structured Output:</h2>
          {structured?.stages?.length ? (
            <div className="space-y-3">
              {structured.stages.map((stage) => (
                <div key={`stage-${stage.stage}-${stage.nodeId}`} className="border rounded p-2 bg-white">
                  <div className="text-sm font-semibold">Stage {stage.stage} | Prompt {stage.promptStage}</div>
                  <div className="text-xs mt-1"><strong>Prompt:</strong> {stage.prompt || "(empty)"}</div>
                  <div className="text-xs mt-1"><strong>Input:</strong> {stage.input}</div>
                  <div className="text-xs mt-1"><strong>Output:</strong> {stage.output}</div>
                </div>
              ))}

              <div className="border rounded p-2 bg-white">
                <div className="text-sm font-semibold">Final Output</div>
                <pre className="whitespace-pre-wrap break-words text-xs mt-1">{structured.finalOutput}</pre>
              </div>
            </div>
          ) : (
            <p className="text-gray-400">No structured output yet</p>
          )}
        </div>

        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h2 className="font-bold">AI Steps:</h2>
          {steps.length === 0 ? (
            <p className="text-gray-400">No AI steps yet</p>
          ) : (
            <div className="space-y-3">
              {steps.map((step, index) => (
                <div key={`${step.nodeId}-${index}`} className="border rounded p-2 bg-white">
                  <div className="text-sm font-semibold">
                    Prompt {step.promptStage || 0} | Node {step.nodeId}
                  </div>
                  <div className="text-xs mt-1"><strong>Prompt:</strong> {step.prompt || "(empty)"}</div>
                  <div className="text-xs mt-1"><strong>Input:</strong> {step.input}</div>
                  <div className="text-xs mt-1"><strong>Output:</strong> {step.output}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Debug */}
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h2 className="font-bold">Debug:</h2>
          <pre>{JSON.stringify({ nodes, edges }, null, 2)}</pre>
        </div>

        {/* Debug */}
        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h2 className="font-bold">Debug:</h2>
          <pre>{JSON.stringify({ input, result, steps, structured }, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}

export default WorkflowPage;
