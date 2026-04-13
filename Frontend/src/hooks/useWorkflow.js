import { useState } from "react";

export function useWorkflow() {
  const [workflows, setWorkflows] = useState([]);

  return {
    workflows,
    setWorkflows,
  };
}
