
from pydantic import BaseModel, Field


class AnalysisRequest(BaseModel):
    description: str = Field(min_length=20, max_length=12000)


class RequirementItem(BaseModel):
    text: str
    evidence: str


class Requirements(BaseModel):
    confirmed: list[RequirementItem]
    unclear: list[RequirementItem]


class ClarificationQuestion(BaseModel):
    question: str
    priority: str
    reason: str


class Deliverable(BaseModel):
    name: str
    description: str


class ProjectBrief(BaseModel):
    project_title: str
    objective: str
    target_users: str
    scope: list[str]
    assumptions: list[str]
    constraints: list[str]
    success_criteria: list[str]


class AnalysisResponse(BaseModel):
    project_summary: str
    requirements: Requirements
    missing_information: list[str]
    clarification_questions: list[ClarificationQuestion]
    project_brief: ProjectBrief
    deliverables: list[Deliverable]
