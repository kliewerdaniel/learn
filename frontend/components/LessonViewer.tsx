"use client";

import ReactMarkdown from "react-markdown";

interface LessonViewerProps {
  content: string;
  conceptName: string;
}

export default function LessonViewer({ content, conceptName }: LessonViewerProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">{conceptName}</h1>
      <div className="prose max-w-none">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
