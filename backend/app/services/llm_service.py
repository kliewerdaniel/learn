import requests
import os
from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
MODEL_NAME = os.getenv("LLM_MODEL", "mistral")

class LLMService:
    def __init__(self, base_url=OLLAMA_BASE_URL, model=MODEL_NAME):
        self.base_url = base_url
        self.model = model
        self.generate_url = f"{self.base_url}/api/generate"

    def generate_text(self, prompt, max_tokens=2000, temperature=0.7):
        payload = {
            "model": self.model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": temperature,
                "max_tokens": max_tokens
            }
        }

        try:
            response = requests.post(self.generate_url, json=payload)
            response.raise_for_status()
            result = response.json()
            return result.get("response", "")
        except requests.exceptions.RequestException as e:
            print(f"Error calling Ollama API: {e}")
            return f"Error: {str(e)}"

    def generate_lesson(self, concept_name, concept_description, user_level="beginner",
                        previous_knowledge=None, related_content=None):
        context = ""
        if related_content:
            context = "Related information:\n" + "\n".join(related_content)

        previous = ""
        if previous_knowledge:
            previous = "The user has previously learned:\n" + "\n".join(previous_knowledge)

        prompt = f"""
You are an expert tutor creating a lesson about "{concept_name}".

Basic description of the concept: {concept_description}

User knowledge level: {user_level}

{previous}

{context}

Create a comprehensive lesson that includes:
1. A clear explanation of {concept_name}
2. Key points to understand
3. 2-3 concrete examples that demonstrate the concept
4. 3 practice exercises with answer explanations
5. A summary of what was covered

Format the lesson using markdown with proper headings, lists, and code blocks if needed.
Tailor the difficulty to {user_level} level while ensuring the content is engaging and not repetitive.
"""

        return self.generate_text(prompt)

    def generate_exercise_feedback(self, exercise, user_answer, correct_answer):
        prompt = f"""
Exercise: {exercise}

User's answer: {user_answer}

Correct answer: {correct_answer}

Provide helpful feedback on the user's answer. Include:
1. Whether the answer is correct, partially correct, or incorrect
2. Explanation of any mistakes or misconceptions
3. Guidance on how to improve their understanding
4. Positive reinforcement for what they did correctly

Keep your tone encouraging and constructive.
"""

        return self.generate_text(prompt, max_tokens=800, temperature=0.5)

llm_service = LLMService()
