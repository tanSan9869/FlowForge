import { Handle, Position } from "reactflow";
import { useWorkflowStore } from "../../store/useWorkflowStore";

function CustomNode({ id, data }) {
  const { setNodes } = useWorkflowStore();

  const updatePrompt = (value) => {
    setNodes((nodes) =>
      nodes.map((node) =>
        node.id === id
          ? {
              ...node,
              data: {
                ...node.data,
                prompt: value,
              },
            }
          : node
      )
    );
  };

  return (
    <div className={`p-3 rounded-lg ${
  data.nodeType === "ai" ? "bg-blue-50" :
  data.nodeType === "input" ? "bg-green-50" :
  "bg-purple-50"
}`}>
    <div className="bg-white border rounded-lg shadow-sm p-3 w-40 text-center">

      {/* 🔥 Node Title */}
      <div className="font-semibold mb-2">
        {data.label}
      </div>

      {/* 🔥 Prompt Input (ONLY for AI node) */}
      {data.nodeType === "prompt" && (
        <textarea
          value={data.prompt || ""}
          onChange={(e) => updatePrompt(e.target.value)}

          // 🔥 IMPORTANT FIX (allow typing)
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          
          className="nodrag nopan w-full text-xs border rounded p-1"
          placeholder="Enter prompt..."
          type="text"
          />
      )}

      {/* 🔥 Handles */}
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
          </div>
  );
}

export default CustomNode;