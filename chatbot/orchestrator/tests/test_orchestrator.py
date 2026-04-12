import pytest
from core.orchestrator import Orchestrator

def test_orchestrator_initialization():
    orch = Orchestrator()
    assert orch.dialogue_manager is not None
    assert orch.satisfaction_guard is not None

def test_rtd_decomposition():
    orch = Orchestrator()
    analysis = {
        "intent": "tax_compliance",
        "entities": {"tax_type": "CIT"}
    }
    
    mission_plan = orch.recursive_task_decomposition(analysis)
    assert mission_plan is not None
    assert len(mission_plan.tasks) == 3
    assert mission_plan.tasks[0].name == "Validate Entities"
    assert mission_plan.tasks[1].name == "Calculate Liability"

def test_full_process_prompt_success():
    orch = Orchestrator()
    res = orch.process_prompt("session_xyz", "Please calculate my corporate income tax liability for SARS.")
    assert "Mission Plan Compiled & Verified" in res

def test_process_interruption():
    orch = Orchestrator()
    orch.process_prompt("session_xyz", "Please calculate my CIT.")
    res = orch.process_prompt("session_xyz", "Hold on, I need to check something.")
    assert "Interrupt Handled" in res
