import { useEffect } from "react";
import { useWorkflowStore } from "../../store/useWorkflowStore";
import { useNavigate } from "react-router-dom";

function WorkflowList() {
  const { workflows, fetchWorkflows, deleteWorkflow } = useWorkflowStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchWorkflows();
  }, [fetchWorkflows]);

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">Your Workflows</h2>

      {workflows.map((wf) => (
        <div
          key={wf.id}
          className="bg-gray-100 p-3 rounded mb-2 flex justify-between"
        >
          <div>
            <h3 className="font-bold">{wf.name}</h3>
            <p className="text-sm">{wf.description}</p>
          </div>

          <div className="flex gap-3 items-center">
            <button
              onClick={() => navigate(`/workflow/${wf.id}`)}
              className="text-blue-600"
            >
              Open
            </button>
            <button
              onClick={() => deleteWorkflow(wf.id)}
              className="text-red-500"
            >
              Delete
            </button>
          </div>
        </div>
      ))}

      {workflows.length === 0 && (
        <p className="text-sm text-gray-500">No workflows yet. Create one above.</p>
      )}
    </div>
  );
}

export default WorkflowList;