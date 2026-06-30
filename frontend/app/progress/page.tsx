"use client";

import { useEffect, useState } from "react";
import KnowledgeGraph from "@/components/KnowledgeGraph";

const mockNodes = [
  { id: 1, name: "Python Basics", description: "Variables, data types, control flow", difficulty: 2 },
  { id: 2, name: "Data Structures", description: "Lists, dicts, sets, tuples", difficulty: 4 },
  { id: 3, name: "Functions", description: "Defining and calling functions", difficulty: 3 },
  { id: 4, name: "OOP", description: "Classes, inheritance, polymorphism", difficulty: 6 },
];

const mockEdges = [
  { source_id: 1, target_id: 2, relationship_type: "prerequisite", strength: 0.9 },
  { source_id: 1, target_id: 3, relationship_type: "prerequisite", strength: 0.8 },
  { source_id: 2, target_id: 4, relationship_type: "prerequisite", strength: 0.7 },
  { source_id: 3, target_id: 4, relationship_type: "related", strength: 0.5 },
];

export default function ProgressPage() {
  const [nodes, setNodes] = useState(mockNodes);
  const [edges, setEdges] = useState(mockEdges);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Learning Progress</h1>

      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-4">Knowledge Graph</h2>
        <KnowledgeGraph nodes={nodes} edges={edges} />
        <p className="text-sm text-gray-500 mt-2">
          This graph shows how concepts relate to each other. Prerequisites flow
          from left to right.
        </p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Mastery Overview</h2>
        <div className="space-y-4">
          {nodes.map((node) => (
            <div key={node.id} className="flex items-center">
              <span className="w-40 font-medium">{node.name}</span>
              <div className="flex-1 bg-gray-200 rounded-full h-4">
                <div
                  className="bg-blue-600 h-4 rounded-full"
                  style={{ width: `${Math.min(100, node.id * 20)}%` }}
                />
              </div>
              <span className="ml-2 text-sm text-gray-500">
                {Math.min(100, node.id * 20)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
