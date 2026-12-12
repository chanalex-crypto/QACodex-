import json
from typing import Annotated, Literal

from pydantic import BaseModel, Field, StringConstraints, model_validator

Text = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
]
Kind = Literal["Positive", "Negative", "Boundary", "Edge", "API"]
Suite = Literal["Smoke", "Sanity", "Regression"]


class Story(BaseModel):
    story: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=5, max_length=3000)
    ]
    criteria: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=3, max_length=6000)
    ]


class Case(BaseModel):
    title: Text
    kind: Kind
    suite: Suite
    steps: list[Text] = Field(min_length=1, max_length=12)
    expected: Text


class Plan(BaseModel):
    cases: list[Case] = Field(min_length=5, max_length=40)

    @model_validator(mode="after")
    def complete(self):
        if (
            len({c.kind for c in self.cases}) != 5
            or len({c.suite for c in self.cases}) != 3
        ):
            raise ValueError("Incomplete coverage")
        return self


class Snapshot(Story, Plan):
    id: str
    created: str
    source: str
    script: str


def scaffold(plan: Plan):
    lines = ["import { test } from '@playwright/test';", ""]
    for i, c in enumerate(plan.cases, 1):
        title = json.dumps(f"TC-{i:03} [{c.suite}] {c.title}")
        fixture = "request" if c.kind == "API" else "page"
        lines.append(f"test.fixme({title}, async ({{ {fixture} }}) => {{")
        for step in [*c.steps, "Assert: " + c.expected]:
            lines.append("  // TODO " + json.dumps(step))
        lines.extend(["});", ""])
    return "\n".join(lines)
