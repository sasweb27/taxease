"""
Core Orchestrator Module
========================

The central controller of the TaxEase Task Orchestration Framework.
Implements Recursive Task Decomposition (RTD) to convert raw user prompts into
atomic, verifiable sub-tasks formatted into a strict 'Mission Plan' (JSON-mapped).

Classes:
    TaskPrompt: Represents a raw external user input.
    SubTask: An atomic unit of work output from the RTD process.
    MissionPlan: The compiled tree of SubTasks forming an execution pipeline.
    Orchestrator: The brain that runs intent analysis, decomposition, and execution routing.
"""

import json
import uuid
import logging
from typing import Dict, Any, List

from .dialogue_manager import DialogueManager
from .satisfaction_guard import SatisfactionGuard, Constraint, MissionOutput

logger = logging.getLogger(__name__)

class SubTask:
    """An atomic unit of work resulting from Recursive Task Decomposition."""
    def __init__(self, name: str, action: str, parameters: Dict[str, Any]):
        self.task_id = str(uuid.uuid4())
        self.name = name
        self.action = action
        self.parameters = parameters
        self.status = "PENDING"
        
    def to_dict(self) -> Dict[str, Any]:
        return {
            "task_id": self.task_id,
            "name": self.name,
            "action": self.action,
            "parameters": self.parameters,
            "status": self.status
        }

class MissionPlan:
    """A highly structured JSON-mapped representation of tasks required to fulfill a prompt."""
    def __init__(self, plan_id: str):
        self.plan_id = plan_id
        self.tasks: List[SubTask] = []
        
    def add_task(self, task: SubTask):
        self.tasks.append(task)
        
    def to_json(self) -> str:
        return json.dumps({
            "plan_id": self.plan_id,
            "tasks": [task.to_dict() for task in self.tasks]
        }, indent=4)

class Orchestrator:
    """
    Central Controller for the framework.
    Handles the ingestion of prompts, the RTD pipeline, constraint extraction
    for the Satisfaction Guard, and delegates interaction logic to the Dialogue Manager.
    """
    def __init__(self):
        self.dialogue_manager = DialogueManager()
        self.satisfaction_guard = SatisfactionGuard()
        logger.info("Core Orchestrator initialized. RTD systems online.")

    def _extract_intent_and_entities(self, prompt: str) -> Dict[str, Any]:
        """
        Simulates an advanced NLP pattern matcher identifying user intents.
        In a massive codebase, this would interface with a locally hosted LLM or comprehensive regex tree.
        """
        intent = "unknown"
        entities = {}
        prompt_lower = prompt.lower()
        
        if "vat" in prompt_lower or "corporate income tax" in prompt_lower or "tender" in prompt_lower:
            intent = "tax_compliance"
            if "vat" in prompt_lower: entities["tax_type"] = "VAT"
            if "corporate" in prompt_lower: entities["tax_type"] = "CIT"
            if "tender" in prompt_lower: entities["context"] = "procurement"
            
        elif "interrupt" in prompt_lower or "hold on" in prompt_lower:
            intent = "interruption"
            
        return {"intent": intent, "entities": entities}

    def _extract_constraints(self, prompt: str) -> List[Constraint]:
        """
        Extracts rigorous execution constraints from the prompt to feed the Satisfaction Guard.
        """
        constraints = []
        if "must be zero" in prompt.lower():
            constraints.append(Constraint(key="liability_amount", expected_value=0, urgency=5))
        if "south african" in prompt.lower() or "sars" in prompt.lower():
            constraints.append(Constraint(key="jurisdiction", expected_value="ZAR", urgency=5))
        return constraints

    def recursive_task_decomposition(self, intent_data: Dict[str, Any]) -> MissionPlan:
        """
        The RTD Engine.
        Breaks down the identified intent into atomic, verifiable sub-tasks.
        """
        plan = MissionPlan(plan_id=str(uuid.uuid4()))
        intent = intent_data.get("intent")
        
        if intent == "tax_compliance":
            # Decompose into atomic verification, calculation, and formatting steps
            plan.add_task(SubTask(
                name="Validate Entities", 
                action="verify_sars_compliance", 
                parameters=intent_data.get("entities", {})
            ))
            plan.add_task(SubTask(
                name="Calculate Liability", 
                action="run_tax_engine", 
                parameters={"strict_mode": True}
            ))
            plan.add_task(SubTask(
                name="Format Output", 
                action="generate_sars_report", 
                parameters={"format": "JSON"}
            ))
        else:
            plan.add_task(SubTask(
                name="General Inquiry", 
                action="process_query", 
                parameters={}
            ))
            
        return plan

    def process_prompt(self, session_id: str, prompt: str) -> str:
        """
        The main public entrypoint for processing user prompts.
        Coordinates intent extraction, dialogue tracking, constraint registration,
        and RTD execution.
        """
        logger.info(f"Processing new prompt for session {session_id}")
        
        # 1. NLP Processing
        analysis = self._extract_intent_and_entities(prompt)
        
        # 2. Conversational Intelligence & Mirroring
        dialogue_resp = self.dialogue_manager.process_turn(
            session_id, prompt, analysis["intent"], analysis["entities"]
        )
        
        if analysis["intent"] == "interruption":
            # Early return for interruptions handling
            return f"Interrupt Handled. Context preserved. Response: {dialogue_resp}"

        # 3. Constraint Registration (Validation Layer Setup)
        constraints = self._extract_constraints(prompt)
        self.satisfaction_guard.register_constraints(session_id, constraints)

        # 4. Recursive Task Decomposition
        mission_plan = self.recursive_task_decomposition(analysis)
        
        # 5. Simulated Execution & Verification Loop
        # In reality, this loops over `mission_plan.tasks` firing off to Executors
        simulated_output = MissionOutput(mission_plan.plan_id, {
            "jurisdiction": "ZAR",
            "status": "calculated"
        })
        
        verified_output = self.satisfaction_guard.verify_mission_output(session_id, simulated_output)
        
        if verified_output.is_verified:
            final_resp = f"Mission Plan Compiled & Verified.\nTarget: {dialogue_resp}\n\nMission Plan (JSON-Mapped):\n{mission_plan.to_json()}"
        else:
            final_resp = f"Mission Plan Verification FAILED. Constraint errors: {verified_output.verification_errors}"
            
        return final_resp
