"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";

export default function UploadPage() {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("user_id", "1");

      const res = await fetch("/api/upload/", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setMessage(`Success: ${data.message}`);
    } catch (error) {
      setMessage("Error uploading file. Make sure the backend server is running.");
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/markdown": [".md"] },
    maxFiles: 1,
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Upload Content</h1>

      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-xl font-semibold mb-4">Upload Markdown</h2>
        <p className="text-gray-600 mb-4">
          Upload a markdown file with ## headings. Each heading will be parsed
          as a concept and added to the knowledge graph.
        </p>

        <div
          {...getRootProps()}
          className={`border-2 border-dashed p-8 text-center rounded cursor-pointer ${
            isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
          }`}
        >
          <input {...getInputProps()} />
          {isDragActive ? (
            <p>Drop the markdown file here...</p>
          ) : (
            <p>Drag and drop a .md file here, or click to select</p>
          )}
        </div>

        {uploading && <p className="mt-4 text-blue-600">Uploading...</p>}
        {message && (
          <p
            className={`mt-4 ${
              message.startsWith("Success") ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Format Guide</h2>
        <p className="text-gray-600 mb-2">
          Your markdown should use ## for concept headings:
        </p>
        <pre className="bg-gray-100 p-4 rounded text-sm">
{`## Python Variables
Variables store data in memory. Python is dynamically typed.

## Control Flow
Conditionals and loops control program execution.

## Functions
Functions are reusable blocks of code.`}
        </pre>
      </div>
    </div>
  );
}
