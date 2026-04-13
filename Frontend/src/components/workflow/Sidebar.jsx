import { useWorkflowStore } from "../../store/useWorkflowStore";

function Sidebar() {
  const { addNode } = useWorkflowStore();

  const createNode = (type) => {
    const newNode = {
      id: Date.now().toString(),
      type: "default",
      position: {
        x: Math.random() * 250,
        y: Math.random() * 250,
      },
      data: {
        label: type,
        nodeType: type.toLowerCase(),
        prompt: type === "Prompt" ? "" : "",
      },
    };

    addNode(newNode);
  };

  return (
    <div className="p-4 bg-gray-200 w-40">
      <button onClick={() => createNode("Input")} className="block mb-2">
        Input Node
      </button>
      <button onClick={() => createNode("AI")} className="block mb-2">
        AI Node
      </button>
      <button onClick={() => createNode("Output")} className="block mb-2">
        Output Node
      </button>
      <button onClick={() => createNode("Prompt")}>Prompt Node</button>
    </div>
  );
}

export default Sidebar;
