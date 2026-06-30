from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel

from app.db.database import get_db
from app.models.database import User, Concept, UserProgress, Lesson, Exercise
from app.db.vector_store import vector_store
from app.services.embedding_service import embedding_service
from app.services.knowledge_graph import knowledge_graph, refresh_knowledge_graph
from app.services.llm_service import llm_service

router = APIRouter()

class ConceptCreate(BaseModel):
    name: str
    description: str
    difficulty: int

class LessonRequest(BaseModel):
    concept_id: Optional[int] = None
    user_id: int

@router.get("/")
def read_root():
    return {"message": "AI Learning System API"}

@router.post("/concepts/")
def create_concept(concept: ConceptCreate, db: Session = Depends(get_db)):
    db_concept = Concept(
        name=concept.name,
        description=concept.description,
        difficulty=concept.difficulty
    )
    db.add(db_concept)
    db.commit()
    db.refresh(db_concept)

    embedding = embedding_service.get_embedding(f"{concept.name} {concept.description}")
    vector_store.add_concept(
        db_concept.id,
        db_concept.name,
        db_concept.description,
        embedding
    )

    refresh_knowledge_graph()

    return db_concept

@router.get("/concepts/")
def get_concepts(db: Session = Depends(get_db)):
    concepts = db.query(Concept).all()
    return concepts

@router.post("/lessons/generate/")
def generate_lesson(request: LessonRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == request.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    concept_id = request.concept_id
    if not concept_id:
        concept_id = knowledge_graph.recommend_next_concept(request.user_id)

    concept = db.query(Concept).filter(Concept.id == concept_id).first()
    if not concept:
        raise HTTPException(status_code=404, detail="Concept not found")

    progress = db.query(UserProgress).filter(
        UserProgress.user_id == request.user_id,
        UserProgress.concept_id == concept_id
    ).first()

    user_level = "beginner"
    if progress:
        if progress.mastery_level > 0.8:
            user_level = "advanced"
        elif progress.mastery_level > 0.4:
            user_level = "intermediate"

    mastered_concepts = db.query(Concept).join(UserProgress).filter(
        UserProgress.user_id == request.user_id,
        UserProgress.mastery_level >= 0.8
    ).all()

    previous_knowledge = [f"{c.name}: {c.description}" for c in mastered_concepts]

    concept_embedding = embedding_service.get_embedding(
        f"{concept.name} {concept.description}"
    )

    related_results = vector_store.search_relevant_content(concept_embedding)
    related_content = related_results.get("documents", [])

    lesson_content = llm_service.generate_lesson(
        concept.name,
        concept.description,
        user_level,
        previous_knowledge,
        related_content
    )

    exercises = []

    db_lesson = Lesson(
        user_id=request.user_id,
        concept_id=concept_id,
        content=lesson_content
    )
    db.add(db_lesson)
    db.commit()
    db.refresh(db_lesson)

    if not progress:
        progress = UserProgress(
            user_id=request.user_id,
            concept_id=concept_id,
            mastery_level=0.1
        )
        db.add(progress)
    else:
        progress.mastery_level = min(progress.mastery_level + 0.05, 1.0)

    db.commit()

    return {
        "id": db_lesson.id,
        "content": lesson_content,
        "concept": {
            "id": concept.id,
            "name": concept.name,
            "description": concept.description,
            "difficulty": concept.difficulty
        },
        "exercises": exercises
    }

@router.post("/upload/")
async def upload_markdown(
    file: UploadFile = File(...),
    user_id: int = Form(...)
):
    contents = await file.read()
    text = contents.decode("utf-8")

    import re

    headings = re.findall(r'## (.*?)\n', text)

    for heading in headings:
        description_match = re.search(f'## {re.escape(heading)}\n\n(.*?)\n\n', text, re.DOTALL)
        description = description_match.group(1) if description_match else "No description available"

        db = next(get_db())
        concept = Concept(
            name=heading,
            description=description,
            difficulty=5
        )
        db.add(concept)
        db.commit()
        db.refresh(concept)

        embedding = embedding_service.get_embedding(f"{heading} {description}")
        vector_store.add_concept(
            concept.id,
            concept.name,
            concept.description,
            embedding
        )

    refresh_knowledge_graph()

    return {"message": f"Processed {len(headings)} concepts from {file.filename}"}

@router.post("/progress/update/")
def update_progress(
    user_id: int,
    concept_id: int,
    mastery_level: float,
    db: Session = Depends(get_db)
):
    progress = db.query(UserProgress).filter(
        UserProgress.user_id == user_id,
        UserProgress.concept_id == concept_id
    ).first()

    if not progress:
        progress = UserProgress(
            user_id=user_id,
            concept_id=concept_id,
            mastery_level=mastery_level
        )
        db.add(progress)
    else:
        progress.mastery_level = mastery_level

    db.commit()
    return {"status": "success"}
