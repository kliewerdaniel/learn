const API_BASE = "/api";

export async function fetchConcepts() {
  const res = await fetch(`${API_BASE}/concepts/`);
  if (!res.ok) throw new Error("Failed to fetch concepts");
  return res.json();
}

export async function generateLesson(conceptId: number | null, userId: number) {
  const res = await fetch(`${API_BASE}/lessons/generate/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ concept_id: conceptId, user_id: userId }),
  });
  if (!res.ok) throw new Error("Failed to generate lesson");
  return res.json();
}

export async function uploadMarkdown(file: File, userId: number) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("user_id", String(userId));
  const res = await fetch(`${API_BASE}/upload/`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to upload file");
  return res.json();
}

export async function updateProgress(
  userId: number,
  conceptId: number,
  masteryLevel: number
) {
  const res = await fetch(`${API_BASE}/progress/update/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      concept_id: conceptId,
      mastery_level: masteryLevel,
    }),
  });
  if (!res.ok) throw new Error("Failed to update progress");
  return res.json();
}
