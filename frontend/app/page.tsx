"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const [recentLessons, setRecentLessons] = useState<
    { id: number; title: string; date: string }[]
  >([]);
  const [recommendations, setRecommendations] = useState<
    { id: number; title: string; difficulty: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setRecentLessons([
      { id: 1, title: "Introduction to Neural Networks", date: "2025-03-28" },
      { id: 2, title: "Python Basics", date: "2025-03-25" },
    ]);

    setRecommendations([
      { id: 3, title: "Reinforcement Learning", difficulty: "Intermediate" },
      { id: 4, title: "Data Preprocessing", difficulty: "Beginner" },
    ]);

    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        Loading...
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Learning Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Recent Lessons</h2>
          {recentLessons.length > 0 ? (
            <ul className="space-y-2">
              {recentLessons.map((lesson) => (
                <li key={lesson.id} className="border-b pb-2">
                  <Link
                    href={`/learn/${lesson.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    {lesson.title}
                  </Link>
                  <p className="text-sm text-gray-500">{lesson.date}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No recent lessons found.</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Recommended For You</h2>
          {recommendations.length > 0 ? (
            <ul className="space-y-2">
              {recommendations.map((rec) => (
                <li key={rec.id} className="border-b pb-2">
                  <Link
                    href={`/learn/start?concept=${rec.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    {rec.title}
                  </Link>
                  <p className="text-sm text-gray-500">
                    Difficulty: {rec.difficulty}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p>No recommendations available.</p>
          )}
        </div>
      </div>

      <div className="mt-6 bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Your Learning Progress</h2>
        <div className="h-64 flex items-center justify-center border border-gray-200 rounded">
          <p className="text-gray-500">
            Progress visualization will appear here
          </p>
        </div>
      </div>
    </div>
  );
}
