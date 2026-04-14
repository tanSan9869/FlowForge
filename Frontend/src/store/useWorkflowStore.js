import { create } from "zustand";
import { persist } from "zustand/middleware";
import { applyEdgeChanges, applyNodeChanges } from "reactflow";
import supabase from "../lib/supabaseClient";
import { useAuthStore } from "./useAuthStore";

export const useWorkflowStore = create(
  persist(
    (set) => ({
  workflows: [],
  loading: false,
  error: null,

  nodes: [],
  edges: [],

  setNodes: (nodes) =>
    set((state) => {
      const nextNodes = typeof nodes === "function" ? nodes(state.nodes) : nodes;
      return { nodes: Array.isArray(nextNodes) ? nextNodes : [] };
    }),
  setEdges: (edges) =>
    set((state) => {
      const nextEdges = typeof edges === "function" ? edges(state.edges) : edges;
      return { edges: Array.isArray(nextEdges) ? nextEdges : [] };
    }),

  onNodesChange: (changes) =>
    set((state) => ({ nodes: applyNodeChanges(changes, state.nodes) })),
  onEdgesChange: (changes) =>
    set((state) => ({ edges: applyEdgeChanges(changes, state.edges) })),

  addNode: (node) =>
    set((state) => ({ nodes: [...state.nodes, node] })),

  addEdge: (edge) =>
    set((state) => ({ edges: [...state.edges, edge] })),

  resetWorkflow: () => set({ nodes: [], edges: [] }),

  // FETCH WORKFLOWS
  fetchWorkflows: async () => {
    set({ loading: true });

    const { data, error } = await supabase
      .from("workflows")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      set({ error: error.message, loading: false });
      return;
    }

    set({ workflows: data, loading: false });
  },

  // CREATE WORKFLOW
  createWorkflow: async (name, description, user_id) => {
    set({ loading: true, error: null });

    const payload = {
      name: String(name || "").trim(),
      description: String(description || "").trim(),
      user_id,
    };

    let response = await supabase
      .from("workflows")
      .insert([payload])
      .select()
      .single();

    // Fallback for schemas without user_id column
    if (response.error?.message?.toLowerCase().includes("user_id")) {
      const { user_id: _, ...payloadWithoutUserId } = payload;
      response = await supabase
        .from("workflows")
        .insert([payloadWithoutUserId])
        .select()
        .single();
    }

    const { data, error } = response;

    if (error) {
      set({ error: error.message, loading: false });
      return { data: null, error };
    }

    set((state) => ({
      workflows: data ? [data, ...state.workflows] : state.workflows,
      loading: false,
    }));

    return { data, error: null };
  },

  // DELETE WORKFLOW
  deleteWorkflow: async (id) => {
    const { error } = await supabase.from("workflows").delete().eq("id", id);

    if (error) {
      set({ error: error.message });
      return { error };
    }

    set((state) => ({
      workflows: state.workflows.filter((wf) => wf.id !== id),
    }));

    return { error: null };
  },

  saveWorkflow: async (id) => {
    const { nodes, edges } = useWorkflowStore.getState();
    if (!id) {
      return { error: { message: "Missing workflow id" } };
    }

    set({ loading: true, error: null });

    const { user } = useAuthStore.getState();
    const sessionUser = user?.id
      ? user
      : (await supabase.auth.getUser()).data?.user || null;

    let response = await supabase
      .from("workflows")
      .update({ nodes, edges })
      .eq("id", id)
      .select("id")
      .single();

    // If table has user_id and we know user, retry with ownership filter.
    if (
      response.error?.message?.toLowerCase().includes("user_id") &&
      sessionUser?.id
    ) {
      response = await supabase
        .from("workflows")
        .update({ nodes, edges })
        .eq("id", id)
        .eq("user_id", sessionUser.id)
        .select("id")
        .single();
    }

    const { error } = response;

    if (error) {
      set({ error: error.message, loading: false });
      return { error };
    }

    set((state) => ({
      workflows: state.workflows.map((wf) =>
        wf.id === id ? { ...wf, nodes, edges } : wf
      ),
      loading: false,
    }));

    return { error: null };
  },

  loadWorkflow: async (id) => {
    const { data, error } = await supabase
      .from("workflows")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      set({ error: error.message });
      return { data: null, error };
    }

    const safeNodes = Array.isArray(data.nodes)
      ? data.nodes.map((node, index) => ({
          ...node,
          position: node?.position || { x: 0, y: index * 80 },
        }))
      : [];
    const safeEdges = Array.isArray(data.edges) ? data.edges : [];

    useWorkflowStore.getState().setNodes(safeNodes);
    useWorkflowStore.getState().setEdges(safeEdges);

    return { data, error: null };
  },
    }),
    {
      name: "flowforge-workflow-canvas",
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
      }),
    }
  )
);