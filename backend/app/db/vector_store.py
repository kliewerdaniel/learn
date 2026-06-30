import chromadb
from chromadb.config import Settings

class VectorStore:
    def __init__(self, persist_directory="./chroma_data"):
        self.client = chromadb.Client(Settings(
            chroma_db_impl="duckdb+parquet",
            persist_directory=persist_directory
        ))

        self.lesson_collection = self.client.get_or_create_collection("lessons")
        self.concept_collection = self.client.get_or_create_collection("concepts")

    def add_concept(self, concept_id, concept_name, concept_description, embedding):
        self.concept_collection.add(
            ids=[str(concept_id)],
            embeddings=[embedding],
            metadatas=[{"name": concept_name}],
            documents=[concept_description]
        )

    def add_lesson_chunk(self, chunk_id, lesson_id, concept_id, content, embedding):
        self.lesson_collection.add(
            ids=[str(chunk_id)],
            embeddings=[embedding],
            metadatas=[{"lesson_id": str(lesson_id), "concept_id": str(concept_id)}],
            documents=[content]
        )

    def search_similar_concepts(self, query_embedding, n_results=5):
        results = self.concept_collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results
        )
        return results

    def search_relevant_content(self, query_embedding, n_results=10):
        results = self.lesson_collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results
        )
        return results

vector_store = VectorStore()
