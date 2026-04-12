import pytest
from core.dialogue_manager import DialogueManager

def test_dialogue_manager_creation():
    dm = DialogueManager()
    assert dm is not None

def test_context_persistance():
    dm = DialogueManager()
    session_id = "test-session-001"
    
    # First turn
    resp1 = dm.process_turn(session_id, "hello", "greeting", {})
    context1 = dm.get_or_create_context(session_id)
    assert len(context1.history) == 1
    
    # Second turn
    resp2 = dm.process_turn(session_id, "VAT return", "tax_compliance", {"tax_type": "VAT"})
    context2 = dm.get_or_create_context(session_id)
    
    assert len(context2.history) == 2
    assert "tax_type" in context2.active_entities

def test_linguistic_mirroring():
    dm = DialogueManager()
    session_id = "test-session-002"
    
    # Short
    resp_short = dm.process_turn(session_id, "hi", "greeting", {})
    assert "Short & Direct" in resp_short
    
    # Polite
    resp_polite = dm.process_turn(session_id, "Could you please help me?", "help", {})
    assert "Formal/Polite formulation" in resp_polite
