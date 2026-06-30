from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    progress = relationship("UserProgress", back_populates="user")

class Concept(Base):
    __tablename__ = "concepts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    description = Column(Text)
    difficulty = Column(Integer)

    prerequisites = relationship(
        "ConceptRelationship",
        primaryjoin="Concept.id==ConceptRelationship.target_id",
        back_populates="target"
    )
    followups = relationship(
        "ConceptRelationship",
        primaryjoin="Concept.id==ConceptRelationship.source_id",
        back_populates="source"
    )

class ConceptRelationship(Base):
    __tablename__ = "concept_relationships"

    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, ForeignKey("concepts.id"))
    target_id = Column(Integer, ForeignKey("concepts.id"))
    relationship_type = Column(String)
    strength = Column(Float)

    source = relationship("Concept", foreign_keys=[source_id], back_populates="followups")
    target = relationship("Concept", foreign_keys=[target_id], back_populates="prerequisites")

class UserProgress(Base):
    __tablename__ = "user_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    concept_id = Column(Integer, ForeignKey("concepts.id"))
    mastery_level = Column(Float)
    last_studied = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="progress")
    concept = relationship("Concept")

class Lesson(Base):
    __tablename__ = "lessons"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    concept_id = Column(Integer, ForeignKey("concepts.id"))
    content = Column(Text)
    generated_at = Column(DateTime, default=datetime.datetime.utcnow)

    exercises = relationship("Exercise", back_populates="lesson")

class Exercise(Base):
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"))
    question = Column(Text)
    answer = Column(Text)

    lesson = relationship("Lesson", back_populates="exercises")
