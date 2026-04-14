import { runAI } from "./aiService.js";

export const executeWorkflow = async (nodes, edges, input) => {
  const nodeMap = {};
  nodes.forEach((n) => (nodeMap[n.id] = n));

  const startNode = nodes.find((n) => n.data?.nodeType === "input");
  const outputs = [];
  const steps = [];
  const incomingEdgesByTarget = edges.reduce((acc, edge) => {
    if (!acc[edge.target]) acc[edge.target] = [];
    acc[edge.target].push(edge);
    return acc;
  }, {});
  const outgoingEdgesBySource = edges.reduce((acc, edge) => {
    if (!acc[edge.source]) acc[edge.source] = [];
    acc[edge.source].push(edge);
    return acc;
  }, {});

  const mergePrompts = (...parts) =>
    parts
      .map((p) => (typeof p === "string" ? p.trim() : ""))
      .filter((p) => p.length > 0)
      .join("\n\n");

  const getPromptForAiNode = (nodeId, fallbackPrompt) => {
    const incoming = incomingEdgesByTarget[nodeId] || [];
    const outgoing = outgoingEdgesBySource[nodeId] || [];
    const promptNodes = [...incoming, ...outgoing]
      .map((edge) => nodeMap[edge.source])
      .concat(
        [...incoming, ...outgoing].map((edge) => nodeMap[edge.target])
      )
      .filter((n) => n && n.data?.nodeType === "prompt");

    if (promptNodes.length === 0) return fallbackPrompt;

    const directPrompts = promptNodes.map((n) => n.data?.prompt || "");
    return mergePrompts(fallbackPrompt, ...directPrompts);
  };

  const traverse = async (
    node,
    currentPrompt,
    currentOutput,
    path,
    level,
    promptStage
  ) => {
    if (!node) return;
    if (path.has(node.id)) return;

    const nextPath = new Set(path);
    nextPath.add(node.id);

    const type = node.data?.nodeType;
    console.log("[LEVEL]", level, "NODE", node.id, "TYPE", type);
    console.log("[LEVEL]", level, "PROMPT_LEN", currentPrompt.length);
    console.log("[LEVEL]", level, "OUTPUT_PREVIEW", String(currentOutput).slice(0, 120));

    if (type === "prompt") {
      const nextPrompt = node.data?.prompt || "";
      currentPrompt = mergePrompts(currentPrompt, nextPrompt);
      console.log("[LEVEL]", level, "PROMPT_NODE_VALUE", nextPrompt);
    }

    if (type === "ai") {
      const ownPrompt = typeof node.data?.prompt === "string" ? node.data.prompt : "";
      const aiPrompt = mergePrompts(ownPrompt, getPromptForAiNode(node.id, currentPrompt));
      const nextPromptStage = promptStage + 1;
      const inputBeforeAi = currentOutput;
      const finalPrompt = `${aiPrompt}\n\nInput:\n${inputBeforeAi}`;
      currentOutput = await runAI(finalPrompt);
      steps.push({
        level,
        promptStage: nextPromptStage,
        nodeId: node.id,
        prompt: aiPrompt,
        input: inputBeforeAi,
        output: currentOutput,
      });
      promptStage = nextPromptStage;
      console.log("[LEVEL]", level, "AI_OUTPUT_PREVIEW", String(currentOutput).slice(0, 120));
      console.log("[LEVEL]", level, "PROMPT_STAGE", promptStage);
    }

    if (type === "output") {
      console.log("[LEVEL]", level, "OUTPUT_NODE_REACHED");
      outputs.push(currentOutput);
      return;
    }

    const forwardEdges = outgoingEdgesBySource[node.id] || [];
    const reverseEdges = incomingEdgesByTarget[node.id] || [];
    let nextNodes = forwardEdges
      .map((edge) => nodeMap[edge.target])
      .filter(Boolean);

    if (nextNodes.length === 0) {
      nextNodes = reverseEdges
        .map((edge) => nodeMap[edge.source])
        .filter(Boolean);
      if (nextNodes.length > 0) {
        console.log("[LEVEL]", level, "USING_REVERSE_LINKS", nextNodes.length);
      }
    }

    console.log("[LEVEL]", level, "NEXT_NODES", nextNodes.length);
    if (nextNodes.length === 0) {
      console.log("[LEVEL]", level, "NO_NEXT_EDGES_OUTPUT_PUSHED");
      outputs.push(currentOutput);
      return;
    }

    for (const nextNode of nextNodes) {
      await traverse(
        nextNode,
        currentPrompt,
        currentOutput,
        nextPath,
        level + 1,
        promptStage
      );
    }
  };

  await traverse(startNode, "", input, new Set(), 0, 0);

  let result = "";

  if (outputs.length === 1) {
    result = outputs[0];
  } else if (outputs.length > 1) {
    result = outputs.join("\n\n---\n\n");
  }

  return {
    result,
    steps,
    outputs,
    structured: {
      finalOutput: result,
      stages: steps.map((step, index) => ({
        stage: index + 1,
        promptStage: step.promptStage || index + 1,
        nodeId: step.nodeId,
        prompt: step.prompt,
        input: step.input,
        output: step.output,
      })),
    },
  };
};