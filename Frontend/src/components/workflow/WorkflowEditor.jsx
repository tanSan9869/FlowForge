import ReactFlow, {
  addEdge,
  Controls,
  Background,
  Handle,
} from "reactflow";
import "reactflow/dist/style.css";
import { useCallback } from "react";
import { useWorkflowStore } from "../../store/useWorkflowStore";
import CustomNode from "./CustomNode";

const nodeTypes = {
  default: CustomNode, // 🔥 IMPORTANT
};

const WorkflowEditor = ()=> {
  const { nodes, edges, onNodesChange, onEdgesChange, setEdges } = useWorkflowStore();

  const onConnect = useCallback(
  (params) =>
    setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
  [setEdges]
);

  const onNodesDelete = useCallback(
    (deletedNodes) => {
      const deletedIds = new Set(deletedNodes.map((node) => node.id));
      setEdges((eds) =>
        eds.filter(
          (edge) => !deletedIds.has(edge.source) && !deletedIds.has(edge.target)
        )
      );
    },
    [setEdges]
  );


  return (
    <div style={{ height: "500px" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes} 
        onConnect={onConnect}
        onNodesDelete={onNodesDelete}
        deleteKeyCode={["Backspace", "Delete"]}
        nodesDraggable
        nodesConnectable
        fitView
      >
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}

export default WorkflowEditor;