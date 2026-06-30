import networkx as nx
from app.db.database import get_db
from app.models.database import Concept, ConceptRelationship, UserProgress

class KnowledgeGraph:
    def __init__(self):
        self.graph = nx.DiGraph()
        self.load_from_database()

    def load_from_database(self):
        db = next(get_db())

        concepts = db.query(Concept).all()
        for concept in concepts:
            self.graph.add_node(
                concept.id,
                name=concept.name,
                description=concept.description,
                difficulty=concept.difficulty
            )

        relationships = db.query(ConceptRelationship).all()
        for rel in relationships:
            self.graph.add_edge(
                rel.source_id,
                rel.target_id,
                type=rel.relationship_type,
                strength=rel.strength
            )

    def get_prerequisites(self, concept_id):
        if not self.graph.has_node(concept_id):
            return []

        prerequisites = []
        for pred in self.graph.predecessors(concept_id):
            if self.graph[pred][concept_id].get('type') == 'prerequisite':
                prerequisites.append(pred)

        return prerequisites

    def get_next_concepts(self, concept_id):
        if not self.graph.has_node(concept_id):
            return []

        next_concepts = []
        for succ in self.graph.successors(concept_id):
            next_concepts.append(succ)

        return next_concepts

    def get_learning_path(self, start_concept, target_concept):
        if not (self.graph.has_node(start_concept) and self.graph.has_node(target_concept)):
            return []

        try:
            path = nx.shortest_path(self.graph, start_concept, target_concept)
            return path
        except nx.NetworkXNoPath:
            return []

    def recommend_next_concept(self, user_id):
        db = next(get_db())

        progress_records = db.query(UserProgress).filter(
            UserProgress.user_id == user_id
        ).all()

        mastery = {p.concept_id: p.mastery_level for p in progress_records}

        in_progress = [cid for cid, level in mastery.items() if level < 0.8]

        if in_progress:
            return min(in_progress, key=lambda x: mastery.get(x, 0))

        mastered = [cid for cid, level in mastery.items() if level >= 0.8]

        candidate_concepts = []
        for concept_id in self.graph.nodes:
            if concept_id in mastery:
                continue

            prereqs = self.get_prerequisites(concept_id)
            if not prereqs or all(p in mastered for p in prereqs):
                candidate_concepts.append(concept_id)

        if not candidate_concepts:
            starter_concepts = [n for n in self.graph.nodes if not list(self.graph.predecessors(n))]
            return starter_concepts[0] if starter_concepts else list(self.graph.nodes)[0]

        return min(candidate_concepts, key=lambda x: self.graph.nodes[x].get('difficulty', 5))

knowledge_graph = KnowledgeGraph()

def refresh_knowledge_graph():
    knowledge_graph.load_from_database()
