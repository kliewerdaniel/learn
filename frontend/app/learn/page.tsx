"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const topics = [
  { id: 1, name: "Python Basics", difficulty: "Beginner" },
  { id: 2, name: "Data Structures", difficulty: "Intermediate" },
  { id: 3, name: "Machine Learning Fundamentals", difficulty: "Intermediate" },
  { id: 4, name: "Neural Networks", difficulty: "Advanced" },
];

export default function LearnPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const startLesson = async (topicId: number) => {
    setLoading(true);
    try {
      router.push(`/learn/${topicId}`);
    } catch (error) {
      console.error("Error starting lesson:", error);
    } finally {
      setLoading(false);
    }
  };

  const getRecommendedLesson = async () => {
    setLoading(true);
    try {
      const randomTopic = topics[Math.floor(Math.random() * topics.length)];
      router.push(`/learn/${randomTopic.id}`);
    } catch (error) {
      console.error("Error getting recommendation:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Start Learning</h1>

      <div className="mb-6">
        <button
          onClick={getRecommendedLesson}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Generate Recommended Lesson"}
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Available Topics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topics.map((topic) => (
            <div
              key={topic.id}
              className="border p-4 rounded hover:shadow-md cursor-pointer"
              onClick={() => startLesson(topic.id)}
            >
              <h3 className="font-semibold">{topic.name}</h3>
              <p className="text-sm text-gray-500">
                Difficulty: {topic.difficulty}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
