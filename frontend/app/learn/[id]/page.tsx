"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import LessonViewer from "@/components/LessonViewer";

const mockLessons: Record<number, { title: string; content: string }> = {
  1: {
    title: "Python Basics",
    content: `## Variables and Data Types

Python supports several basic data types: integers, floats, strings, and booleans.

### Integers
\`\`\`python
x = 5
y = -10
\`\`\`

### Strings
\`\`\`python
name = "Alice"
greeting = 'Hello, World!'
\`\`\`

### Practice Exercise
Write a Python program that creates variables for your name and age, then prints them.
`,
  },
  2: {
    title: "Data Structures",
    content: `## Lists and Dictionaries

Python provides built-in data structures for organizing collections of data.

### Lists
\`\`\`python
fruits = ["apple", "banana", "cherry"]
fruits.append("date")
print(fruits[0])  # apple
\`\`\`

### Dictionaries
\`\`\`python
person = {"name": "Bob", "age": 30}
print(person["name"])
\`\`\`

### Practice Exercise
Create a list of your top 5 favorite books and print each one.
`,
  },
  3: {
    title: "Machine Learning Fundamentals",
    content: `## What is Machine Learning?

Machine learning is a subset of artificial intelligence that enables systems to learn and improve from experience without being explicitly programmed.

### Key Concepts
- **Supervised Learning**: Training on labeled data
- **Unsupervised Learning**: Finding patterns in unlabeled data
- **Features**: Input variables used for prediction

### Example
A spam classifier learns to identify spam emails by training on thousands of labeled examples.
`,
  },
  4: {
    title: "Neural Networks",
    content: `## Introduction to Neural Networks

Neural networks are computing systems inspired by biological neural networks in the brain.

### Architecture
- **Input Layer**: Receives raw data
- **Hidden Layers**: Process and transform data
- **Output Layer**: Produces the result

### Activation Functions
Common activation functions include ReLU, sigmoid, and tanh.
`,
  },
};

export default function LessonPage() {
  const params = useParams();
  const id = Number(params.id);
  const [lesson, setLesson] = useState<{ title: string; content: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const found = mockLessons[id];
    if (found) {
      setLesson(found);
    }
    setLoading(false);
  }, [id]);

  if (loading) {
    return <div className="flex justify-center items-center h-full">Loading lesson...</div>;
  }

  if (!lesson) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-gray-500">Lesson not found. Select a topic from the Learn page.</p>
      </div>
    );
  }

  return <LessonViewer content={lesson.content} conceptName={lesson.title} />;
}
