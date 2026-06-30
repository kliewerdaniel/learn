"use client";

import { useCallback } from "react";
import ReactFlow, {
  Node,
  Edge,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from "reactflow";
import "reactflow/dist/style.css";

interface GraphNode {
  id: number;
  name: string;
  description: string;
  difficulty: number;
}

interface GraphEdge {
  source_id: number;
  target_id: number;
  relationship_type: string;
  strength: number;
}

interface KnowledgeGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export default function KnowledgeGraph({ nodes: dataNodes, edges: dataEdges }: KnowledgeGraphProps) {
  const initialNodes: Node[] = dataNodes.map((n) => ({
    id: String(n.id),
    type: "default",
    position: { x: Math.random() * 400, y: Math.random() * 400 },
    data: { label: n.name },
  }));

  const initialEdges: Edge[] = dataEdges.map((e) => ({
    id: `${e.source_id}-${e.target_id}`,
    source: String(e.source_id),
    target: String(e.target_id),
    label: e.relationship_type,
  }));

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="h-96 border border-gray-200 rounded">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
      >
        <MiniMap />
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}
