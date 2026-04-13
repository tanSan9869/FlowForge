import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import WorkflowPage from "./pages/WorkflowPage";
import ProtectedRoute from "./components/ProtectedRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Routes 🔐 */}
        <Route
          path="/dashboard"
          element={
            // <ProtectedRoute>
              <Dashboard />
            // </ProtectedRoute>
          }
        />

        <Route
          path="/workflow"
          element={
            // <ProtectedRoute>
              <WorkflowPage />
            // </ProtectedRoute>
          }
        />

        <Route
          path="/workflow/:id"
          element={
            // <ProtectedRoute>
              <WorkflowPage />
            // </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
    
  );
}

export default AppRoutes;