import { useState } from "react";
import { useWorkflowStore } from "../../store/useWorkflowStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useNavigate } from "react-router-dom";

function CreateWorkflow() {
  const { createWorkflow, resetWorkflow } = useWorkflowStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isCreating) return;

    setIsCreating(true);
    setCreateError("");

    if (!user?.id) {
      setCreateError("You must be logged in.");
      setIsCreating(false);
      return;
    }

    if (!name.trim()) {
      setCreateError("Workflow name is required.");
      setIsCreating(false);
      return;
    }

    const { data, error } = await createWorkflow(name, description, user.id);

    if (error || !data?.id) {
      setCreateError(error?.message || "Could not create workflow.");
      setIsCreating(false);
      return;
    }

    resetWorkflow();
    navigate(`/workflow/${data.id}`);

    setName("");
    setDescription("");
    setIsCreating(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-4">
      <h2 className="text-lg font-semibold mb-2">Create Workflow</h2>

      <input
        type="text"
        placeholder="Workflow Name"
        className="w-full p-2 border mb-2 rounded"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <textarea
        placeholder="Description"
        className="w-full p-2 border mb-2 rounded"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button
        className="bg-blue-500 text-white px-4 py-2 rounded"
        disabled={!user?.id || isCreating}
      >
        {isCreating ? "Creating..." : "Create"}
      </button>

      {createError && (
        <p className="mt-2 text-sm text-red-600">{createError}</p>
      )}
    </form>
  );
}

export default CreateWorkflow;