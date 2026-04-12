"""
Response models for the TaxEase Response Engine.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Optional


@dataclass
class CalculationStep:
    """One step in a deterministic tax calculation."""

    description: str
    amount: float
    formula: Optional[str] = None


@dataclass
class CalculationResult:
    """Full output of a SARS-compliant tax calculation."""

    type: str
    inputs: dict[str, Any] = field(default_factory=dict)
    steps: list[CalculationStep] = field(default_factory=list)
    final_amounts: dict[str, float] = field(default_factory=dict)
    assumptions: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    sources: list[str] = field(default_factory=list)
    summary: str = ""


@dataclass
class EngineResponse:
    """The final output of the ResponseCoordinator pipeline."""

    text: str
    sources: list[str] = field(default_factory=list)
    data: Optional[CalculationResult] = None
    chips: list[str] = field(default_factory=list)
    error: Optional[str] = None

    def to_dict(self) -> dict[str, Any]:
        result: dict[str, Any] = {
            "text": self.text,
            "sources": self.sources,
            "chips": self.chips,
        }
        if self.data:
            result["data"] = {
                "type": self.data.type,
                "inputs_used": self.data.inputs,
                "calculation_steps": [
                    {"description": s.description, "amount": s.amount, "formula": s.formula}
                    for s in self.data.steps
                ],
                "final_amounts": self.data.final_amounts,
                "assumptions": self.data.assumptions,
                "next_action": "",
            }
        if self.error:
            result["error"] = self.error
        return result
