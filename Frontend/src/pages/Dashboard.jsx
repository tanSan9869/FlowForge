import CreateWorkflow from "../components/workflow/CreateWorkflow";
import WorkflowList from "../components/workflow/WorkflowList";
import { useAuthStore } from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const result = await logout();
    if (!result?.error) {
      navigate("/login");
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>

      <p className="mb-4">Welcome: {user?.email}</p>

      <CreateWorkflow />
      <WorkflowList />

      <div className="mt-4">
        <button
          onClick={() => navigate("/workflow")}
          className="bg-gray-700 text-white px-4 py-2 rounded"
        >
          Open Builder (Unsaved)
        </button>
      </div>
    </div>
  );
}

export default Dashboard;